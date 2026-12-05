/**
 * SQL (SQLite compiled to WebAssembly) and SPARQL / Turtle (Oxigraph compiled
 * to WebAssembly). Both are loaded on demand and run only in the browser:
 * every run starts from a fresh copy of the practice data, nothing is sent anywhere.
 */
import type { SqlJsStatic, Database } from 'sql.js';
import { setup_sql, turtle_data, prefixes, type Value } from './data';
import { QueryError, type ResultSet } from './relational';

/* ------------------------------------------------------------- SQL --- */

let sql_engine: Promise<SqlJsStatic> | null = null;

function load_sql(): Promise<SqlJsStatic> {
	sql_engine ??= Promise.all([import('sql.js'), import('sql.js/dist/sql-wasm-browser.wasm?url')]).then(
		([m, wasm]) => m.default({ locateFile: () => wasm.default })
	);
	return sql_engine;
}

export interface SqlRun {
	/** result of the last statement that returned rows, if any */
	result: ResultSet | null;
	/** rows changed by the last insert, update or delete */
	changes: number;
	statements: number;
}

async function fresh_db(): Promise<Database> {
	const SQL = await load_sql();
	const db = new SQL.Database();
	db.run('PRAGMA foreign_keys = ON;');
	db.run(setup_sql);
	return db;
}

function sql_error(e: unknown): QueryError {
	return new QueryError(e instanceof Error ? e.message.replace(/^Error: /, '') : String(e));
}

/** Runs one or more SQL statements on a fresh database. `after` is run afterwards, e.g. to inspect a table that was modified. */
export async function run_sql(src: string, after?: string): Promise<SqlRun & { after?: ResultSet }> {
	const db = await fresh_db();
	try {
		let result: ResultSet | null = null;
		let changes = 0;
		let statements = 0;
		for (const stmt of db.iterateStatements(src)) {
			statements++;
			const columns = stmt.getColumnNames();
			const rows: Value[][] = [];
			while (stmt.step()) rows.push(stmt.get() as Value[]);
			if (columns.length) result = { columns, rows };
			else changes = db.getRowsModified();
		}
		if (statements === 0) throw new QueryError('Write an SQL statement, e.g. select * from emne;');
		let after_result: ResultSet | undefined;
		if (after) {
			const [r] = db.exec(after);
			after_result = r ? { columns: r.columns, rows: r.values as Value[][] } : { columns: [], rows: [] };
		}
		return { result, changes, statements, after: after_result };
	} catch (e) {
		throw e instanceof QueryError ? e : sql_error(e);
	} finally {
		db.close();
	}
}

/* ---------------------------------------------------------- SPARQL --- */

type Oxigraph = typeof import('oxigraph/web.js');
let ox_engine: Promise<Oxigraph> | null = null;

function load_oxigraph(): Promise<Oxigraph> {
	ox_engine ??= Promise.all([import('oxigraph/web.js'), import('oxigraph/web_bg.wasm?url')]).then(async ([m, wasm]) => {
		await m.default({ module_or_path: wasm.default });
		return m;
	});
	return ox_engine;
}

// prefixes are prepended on the first line so line numbers in error messages still match the user's text
const SPARQL_PREFIXES = Object.entries(prefixes).map(([p, iri]) => `PREFIX ${p}: <${iri}>`).join(' ') + ' ';
const TURTLE_PREFIXES = Object.entries(prefixes).map(([p, iri]) => `@prefix ${p}: <${iri}> .`).join(' ') + ' ';

interface JsonTerm { type: string; value: string; 'xml:lang'?: string; datatype?: string }
interface RdfTerm { termType: string; value: string; language?: string; datatype?: { value: string } }

const XSD = prefixes.xsd;

function short_iri(iri: string): string {
	for (const [p, base] of Object.entries(prefixes)) {
		if (iri.startsWith(base) && /^[\p{L}\p{N}_-]*$/u.test(iri.slice(base.length))) return `${p}:${iri.slice(base.length)}`;
	}
	return `<${iri}>`;
}

function show_literal(value: string, lang?: string, datatype?: string): string {
	if (lang) return `"${value}"@${lang}`;
	if (!datatype || datatype === `${XSD}string`) return value;
	if ([`${XSD}integer`, `${XSD}decimal`, `${XSD}double`, `${XSD}boolean`].includes(datatype)) return value;
	return `"${value}"^^${short_iri(datatype)}`;
}

function show_json_term(t: JsonTerm | undefined): Value {
	if (!t) return null;
	if (t.type === 'uri') return short_iri(t.value);
	if (t.type === 'bnode') return '_:blank';
	if (t.type === 'literal' || t.type === 'typed-literal') return show_literal(t.value, t['xml:lang'], t.datatype);
	return t.value;
}

function show_rdf_term(t: RdfTerm): string {
	if (t.termType === 'NamedNode') return short_iri(t.value);
	if (t.termType === 'BlankNode') return '_:blank';
	if (t.termType === 'Literal') return show_literal(t.value, t.language, t.datatype?.value);
	return t.value;
}

/** the hidden prefixes shift columns on line 1, so shift them back in error messages */
function ox_error(e: unknown, offset: number): QueryError {
	const msg = e instanceof Error ? e.message : String(e);
	return new QueryError(
		msg
			.replace(/\bat 1:(\d+)/, (_, c) => `at 1:${Math.max(1, Number(c) - offset)}`)
			.replace(/line 1 column (\d+)/, (_, c) => `line 1 column ${Math.max(1, Number(c) - offset)}`)
	);
}

export type SparqlRun =
	| { kind: 'select'; result: ResultSet }
	| { kind: 'ask'; value: boolean; result: ResultSet }
	| { kind: 'graph'; result: ResultSet; triples: string[] }
	| { kind: 'update'; before: number; after: number; result: ResultSet | null };

async function base_store(ox: Oxigraph) {
	const store = new ox.Store();
	store.load(turtle_data, { format: 'text/turtle' });
	return store;
}

function triples_result(quads: { subject: RdfTerm; predicate: RdfTerm; object: RdfTerm }[]): { result: ResultSet; triples: string[] } {
	const rows = quads.map((q) => [show_rdf_term(q.subject), show_rdf_term(q.predicate), show_rdf_term(q.object)]);
	rows.sort((a, b) => a.join(' ').localeCompare(b.join(' ')));
	return { result: { columns: ['subject', 'predicate', 'object'], rows }, triples: rows.map((r) => r.join(' ')) };
}

/**
 * Runs a SPARQL query or update against a fresh copy of the practice graph.
 * `checks` are ASK queries evaluated afterwards (used to verify updates).
 */
export async function run_sparql(src: string, checks: string[] = []): Promise<SparqlRun & { checks: boolean[] }> {
	const ox = await load_oxigraph();
	const store = await base_store(ox);
	const text = SPARQL_PREFIXES + src;
	let run: SparqlRun;
	let raw: unknown;
	try {
		raw = store.query(text);
	} catch (query_error) {
		// maybe it is an update (INSERT DATA, DELETE WHERE, ...)
		const before = store.size;
		try {
			store.update(text);
		} catch (update_error) {
			throw ox_error(/\b(insert|delete|clear|load|drop|create)\b/i.test(src) ? update_error : query_error, SPARQL_PREFIXES.length);
		}
		run = { kind: 'update', before, after: store.size, result: null };
		return { ...run, checks: checks.map((c) => ask(store, c)) };
	}
	if (typeof raw === 'boolean') {
		run = { kind: 'ask', value: raw, result: { columns: ['ASK'], rows: [[raw ? 'true' : 'false']] } };
	} else if (Array.isArray(raw) && raw.length && !(raw[0] instanceof Map)) {
		run = { kind: 'graph', ...triples_result(raw as never) };
	} else {
		let json: string;
		try {
			json = store.query(text, { results_format: 'application/sparql-results+json' }) as string;
		} catch {
			// an empty CONSTRUCT result cannot be serialized as a table
			run = { kind: 'graph', result: { columns: ['subject', 'predicate', 'object'], rows: [] }, triples: [] };
			return { ...run, checks: checks.map((c) => ask(store, c)) };
		}
		const parsed = JSON.parse(json) as { head: { vars?: string[] }; results?: { bindings: Record<string, JsonTerm>[] } };
		const vars = parsed.head.vars ?? [];
		const rows = (parsed.results?.bindings ?? []).map((b) => vars.map((v) => show_json_term(b[v])));
		run = { kind: 'select', result: { columns: vars, rows } };
	}
	return { ...run, checks: checks.map((c) => ask(store, c)) };
}

function ask(store: { query(q: string): unknown }, q: string): boolean {
	return store.query(SPARQL_PREFIXES + q) === true;
}

export interface TurtleRun {
	result: ResultSet;
	count: number;
	checks: boolean[];
}

/** Parses Turtle into an empty graph and evaluates ASK queries on it */
export async function run_turtle(src: string, checks: string[] = []): Promise<TurtleRun> {
	const ox = await load_oxigraph();
	const store = new ox.Store();
	try {
		store.load(TURTLE_PREFIXES + src, { format: 'text/turtle' });
	} catch (e) {
		throw ox_error(e, TURTLE_PREFIXES.length);
	}
	const { result } = triples_result(store.match(null, null, null, null) as never);
	return { result, count: store.size, checks: checks.map((c) => ask(store, c)) };
}
