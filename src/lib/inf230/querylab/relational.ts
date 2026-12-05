/**
 * A small interpreter for relational algebra and for tuple and domain
 * relational calculus. Everything runs in the browser on the tables in data.ts.
 * Set semantics throughout: results never contain duplicate rows.
 */
import { tables, table_by_name, type Value } from './data';

export interface ResultSet {
	columns: string[];
	rows: Value[][];
}

export class QueryError extends Error {}

/* ------------------------------------------------------------ lexer --- */

type TokKind = 'ident' | 'num' | 'str' | 'op' | 'eof';
interface Token {
	kind: TokKind;
	/** for ident: the original spelling, for op: the canonical symbol */
	value: string;
	pos: number;
}

/** ASCII keywords and the symbol they stand for */
const KEYWORDS: Record<string, string> = {
	select: 'σ', sigma: 'σ',
	project: 'π', pi: 'π',
	rename: 'ρ', rho: 'ρ',
	gamma: 'γ', group: 'γ',
	join: '⋈', natjoin: '⋈',
	leftjoin: '⟕', rightjoin: '⟖', fulljoin: '⟗',
	semijoin: '⋉',
	cross: '×', times: '×',
	union: '∪',
	intersect: '∩', intersection: '∩',
	minus: '−', except: '−', difference: '−',
	divide: '÷', division: '÷',
	exists: '∃', forall: '∀',
	and: '∧', or: '∨', not: '¬',
	in: '∈', implies: '⇒',
	is: 'is', null: 'null', true: 'true', false: 'false', as: 'as'
};

/** multi character operators and unicode alternatives, longest first */
const OPERATORS: [string, string][] = [
	[':=', '←'], ['<-', '←'], ['->', '→'], ['=>', '⇒'],
	['<=', '≤'], ['>=', '≥'], ['<>', '≠'], ['!=', '≠'],
	['&&', '∧'], ['||', '∨'],
	['←', '←'], ['→', '→'], ['⇒', '⇒'], ['⟹', '⇒'], ['⊃', '⇒'],
	['≤', '≤'], ['≥', '≥'], ['≠', '≠'],
	['σ', 'σ'], ['π', 'π'], ['Π', 'π'], ['ρ', 'ρ'], ['γ', 'γ'], ['Γ', 'γ'],
	['⋈', '⋈'], ['⨝', '⋈'], ['⟕', '⟕'], ['⟖', '⟖'], ['⟗', '⟗'], ['⋉', '⋉'],
	['×', '×'], ['∪', '∪'], ['∩', '∩'], ['−', '−'], ['-', '−'], ['\\', '−'], ['÷', '÷'], ['/', '/'],
	['∃', '∃'], ['∀', '∀'], ['∧', '∧'], ['∨', '∨'], ['¬', '¬'], ['~', '¬'], ['!', '¬'], ['&', '∧'],
	['∈', '∈'], ['=', '='], ['<', '<'], ['>', '>'],
	['(', '('], [')', ')'], ['[', '['], [']', ']'], ['{', '{'], ['}', '}'],
	[',', ','], ['.', '.'], ['|', '|'], [';', ';'], [':', ':'], ['*', '*'], ['_', '_']
];

const IDENT_START = /[\p{L}_]/u;
const IDENT_PART = /[\p{L}\p{N}_]/u;

function tokenize(src: string): Token[] {
	const out: Token[] = [];
	let i = 0;
	while (i < src.length) {
		const ch = src[i];
		if (/\s/.test(ch)) { i++; continue; }
		// comments: -- ... or // ... or # ... to end of line
		if (src.startsWith('--', i) || src.startsWith('//', i) || ch === '#') {
			while (i < src.length && src[i] !== '\n') i++;
			continue;
		}
		if (ch === "'" || ch === '"' || ch === '‘' || ch === '“') {
			const close = ch === '‘' ? '’' : ch === '“' ? '”' : ch;
			let j = i + 1;
			let s = '';
			for (;;) {
				if (j >= src.length) throw new QueryError(`Unterminated string starting at position ${i + 1}`);
				if (src[j] === close) {
					if (src[j + 1] === close && close === ch) { s += close; j += 2; continue; }
					break;
				}
				s += src[j++];
			}
			out.push({ kind: 'str', value: s, pos: i });
			i = j + 1;
			continue;
		}
		if (/[0-9]/.test(ch)) {
			let j = i;
			while (j < src.length && /[0-9.]/.test(src[j])) j++;
			out.push({ kind: 'num', value: src.slice(i, j), pos: i });
			i = j;
			continue;
		}
		// a lone underscore is the "don't care" wildcard, otherwise it starts an identifier
		// σ π ρ γ are operators even though they are letters
		if (IDENT_START.test(ch) && !'σπΠργΓ'.includes(ch) && !(ch === '_' && !IDENT_PART.test(src[i + 1] ?? ' '))) {
			let j = i;
			while (j < src.length && IDENT_PART.test(src[j])) j++;
			const word = src.slice(i, j);
			const kw = KEYWORDS[word.toLowerCase()];
			// greek letters typed as words are keywords, everything else stays an identifier
			out.push(kw ? { kind: 'op', value: kw, pos: i } : { kind: 'ident', value: word, pos: i });
			i = j;
			continue;
		}
		const op = OPERATORS.find(([s]) => src.startsWith(s, i));
		if (!op) throw new QueryError(`Unexpected character "${ch}" at position ${i + 1}`);
		out.push({ kind: 'op', value: op[1], pos: i });
		i += op[0].length;
	}
	out.push({ kind: 'eof', value: '', pos: src.length });
	return out;
}

class Parser {
	i = 0;
	constructor(public toks: Token[]) {}
	peek(k = 0) { return this.toks[Math.min(this.i + k, this.toks.length - 1)]; }
	next() { return this.toks[this.i++]; }
	is(v: string, k = 0) { const t = this.peek(k); return t.kind === 'op' && t.value === v; }
	eat(v: string) { if (this.is(v)) { this.i++; return true; } return false; }
	expect(v: string) {
		if (!this.eat(v)) this.fail(`Expected "${v}"`);
	}
	ident(what = 'a name'): string {
		const t = this.peek();
		if (t.kind !== 'ident') this.fail(`Expected ${what}`);
		this.i++;
		return t.value;
	}
	fail(msg: string): never {
		const t = this.peek();
		const found = t.kind === 'eof' ? 'end of input' : `"${t.value}"`;
		throw new QueryError(`${msg}, found ${found} at position ${t.pos + 1}`);
	}
}

/* ------------------------------------------------- values & conditions --- */

function as_number(v: Value): number | null {
	if (typeof v === 'number') return v;
	if (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
	return null;
}

/** three valued comparison: null means "unknown" */
function compare(op: string, a: Value, b: Value): boolean | null {
	if (a === null || b === null) return null;
	let x: number | string = a, y: number | string = b;
	const na = as_number(a), nb = as_number(b);
	const has_number = typeof a === 'number' || typeof b === 'number';
	if (na !== null && nb !== null && has_number) { x = na; y = nb; }
	else if (has_number) return op === '≠'; // a number and a text never compare as equal or ordered
	else { x = String(a); y = String(b); }
	switch (op) {
		case '=': return x === y;
		case '≠': return x !== y;
		case '<': return x < y;
		case '>': return x > y;
		case '≤': return x <= y;
		case '≥': return x >= y;
	}
	throw new QueryError(`Unknown comparison ${op}`);
}

function and3(a: boolean | null, b: () => boolean | null): boolean | null {
	if (a === false) return false;
	const r = b();
	if (r === false) return false;
	return a === null || r === null ? null : true;
}
function or3(a: boolean | null, b: () => boolean | null): boolean | null {
	if (a === true) return true;
	const r = b();
	if (r === true) return true;
	return a === null || r === null ? null : false;
}
function not3(a: boolean | null) { return a === null ? null : !a; }

/** a domain variable bound to a value from a row matches that row, also when the value is null */
function same_value(a: Value, b: Value) {
	return (a === null && b === null) || compare('=', a, b) === true;
}

const COMPARISONS = ['=', '≠', '<', '>', '≤', '≥'];

/* ================================================== relational algebra === */

interface Col { name: string; qual: string | null }
interface Relation { cols: Col[]; rows: Value[][] }

type Operand = { k: 'attr'; qual: string | null; name: string } | { k: 'lit'; value: Value };
type Cond =
	| { k: 'cmp'; op: string; l: Operand; r: Operand }
	| { k: 'isnull'; e: Operand; neg: boolean }
	| { k: 'and' | 'or'; a: Cond; b: Cond }
	| { k: 'not'; a: Cond }
	| { k: 'bool'; value: boolean };

interface AggItem { fn: string; arg: Operand | '*'; as: string }
type RenameSpec = { rel?: string; attrs?: string[]; pairs?: [string, string][] };

type RA =
	| { k: 'rel'; name: string }
	| { k: 'select'; cond: Cond; e: RA }
	| { k: 'project'; attrs: Operand[]; e: RA }
	| { k: 'rename'; spec: RenameSpec; e: RA }
	| { k: 'gamma'; group: Operand[]; aggs: AggItem[]; e: RA }
	| { k: 'bin'; op: string; cond: Cond | null; a: RA; b: RA };

const AGG_FUNCS = ['count', 'sum', 'avg', 'min', 'max'];

function parse_operand(p: Parser): Operand {
	const t = p.peek();
	if (t.kind === 'str') { p.next(); return { k: 'lit', value: t.value }; }
	if (t.kind === 'num') { p.next(); return { k: 'lit', value: Number(t.value) }; }
	if (p.is('−') && p.peek(1).kind === 'num') { p.next(); return { k: 'lit', value: -Number(p.next().value) }; }
	if (p.eat('null')) return { k: 'lit', value: null };
	const name = p.ident('an attribute, a number or a quoted string');
	if (p.eat('.')) return { k: 'attr', qual: name, name: p.ident('an attribute name') };
	return { k: 'attr', qual: null, name };
}

function parse_cond(p: Parser): Cond {
	let a = parse_cond_and(p);
	while (p.eat('∨')) a = { k: 'or', a, b: parse_cond_and(p) };
	return a;
}
function parse_cond_and(p: Parser): Cond {
	let a = parse_cond_not(p);
	while (p.eat('∧')) a = { k: 'and', a, b: parse_cond_not(p) };
	return a;
}
function parse_cond_not(p: Parser): Cond {
	if (p.eat('¬')) return { k: 'not', a: parse_cond_not(p) };
	if (p.eat('(')) { const c = parse_cond(p); p.expect(')'); return c; }
	if (p.eat('true')) return { k: 'bool', value: true };
	if (p.eat('false')) return { k: 'bool', value: false };
	const l = parse_operand(p);
	if (p.eat('is')) {
		const neg = p.eat('¬');
		p.expect('null');
		return { k: 'isnull', e: l, neg };
	}
	const t = p.peek();
	if (t.kind !== 'op' || !COMPARISONS.includes(t.value)) p.fail('Expected a comparison (=, ≠, <, >, ≤, ≥)');
	p.next();
	return { k: 'cmp', op: t.value, l, r: parse_operand(p) };
}

/** the part in brackets after σ, π, ρ, γ and θ-joins: [..], {..} or _{..} */
function open_sub(p: Parser): string | null {
	p.eat('_');
	if (p.eat('[')) return ']';
	if (p.eat('{')) return '}';
	return null;
}

function parse_ra_expr(p: Parser): RA {
	// lowest precedence: union and difference
	let a = parse_ra_intersect(p);
	for (;;) {
		if (p.eat('∪')) a = { k: 'bin', op: '∪', cond: null, a, b: parse_ra_intersect(p) };
		else if (p.eat('−')) a = { k: 'bin', op: '−', cond: null, a, b: parse_ra_intersect(p) };
		else return a;
	}
}
function parse_ra_intersect(p: Parser): RA {
	let a = parse_ra_join(p);
	while (p.eat('∩')) a = { k: 'bin', op: '∩', cond: null, a, b: parse_ra_join(p) };
	return a;
}
const JOIN_OPS = ['⋈', '⟕', '⟖', '⟗', '⋉', '×', '÷'];
function parse_ra_join(p: Parser): RA {
	let a = parse_ra_unary(p);
	for (;;) {
		const t = p.peek();
		if (t.kind !== 'op' || !JOIN_OPS.includes(t.value)) return a;
		p.next();
		let cond: Cond | null = null;
		if (t.value !== '×' && t.value !== '÷') {
			const close = open_sub(p);
			if (close) { cond = parse_cond(p); p.expect(close); }
		}
		a = { k: 'bin', op: t.value, cond, a, b: parse_ra_unary(p) };
	}
}

function parse_ra_unary(p: Parser): RA {
	if (p.eat('σ')) {
		const close = open_sub(p) ?? p.fail('Write the condition in brackets, e.g. σ[studiepoeng = 10](emne)');
		const cond = parse_cond(p);
		p.expect(close);
		return { k: 'select', cond, e: parse_ra_unary(p) };
	}
	if (p.eat('π')) {
		const close = open_sub(p) ?? p.fail('Write the attributes in brackets, e.g. π[emnekode](emne)');
		const attrs = [parse_operand(p)];
		while (p.eat(',')) attrs.push(parse_operand(p));
		p.expect(close);
		for (const a of attrs) if (a.k !== 'attr') p.fail('π takes attribute names');
		return { k: 'project', attrs, e: parse_ra_unary(p) };
	}
	if (p.eat('ρ')) {
		const close = open_sub(p) ?? p.fail('Write the new name in brackets, e.g. ρ[T(a, b)](tilsett)');
		const spec: RenameSpec = {};
		const first = p.ident('a new name');
		if (p.is('→') || p.is('←') || p.is('/')) {
			spec.pairs = [];
			let lhs = first;
			for (;;) {
				const arrow = p.next().value;
				const rhs = p.ident('an attribute name');
				// old → new, new ← old, new/old
				spec.pairs.push(arrow === '→' ? [lhs, rhs] : [rhs, lhs]);
				if (!p.eat(',')) break;
				lhs = p.ident('an attribute name');
			}
		} else {
			spec.rel = first;
			if (p.eat('(')) {
				spec.attrs = [p.ident('an attribute name')];
				while (p.eat(',')) spec.attrs.push(p.ident('an attribute name'));
				p.expect(')');
			}
		}
		p.expect(close);
		return { k: 'rename', spec, e: parse_ra_unary(p) };
	}
	if (p.eat('γ')) {
		const close = open_sub(p) ?? p.fail('Write grouping and aggregates in brackets, e.g. γ[emnekode, count(*) → n](vurdering)');
		const group: Operand[] = [];
		const aggs: AggItem[] = [];
		do {
			const t = p.peek();
			if (t.kind === 'ident' && AGG_FUNCS.includes(t.value.toLowerCase()) && p.is('(', 1)) {
				p.next(); p.next();
				const fn = t.value.toLowerCase();
				const arg: Operand | '*' = p.eat('*') ? '*' : parse_operand(p);
				p.expect(')');
				let as = `${fn}(${arg === '*' ? '*' : arg.k === 'attr' ? arg.name : String(arg.value)})`;
				if (p.eat('→') || p.eat('as')) as = p.ident('a name for the aggregate');
				aggs.push({ fn, arg, as });
			} else group.push(parse_operand(p));
			// a semicolon may separate grouping attributes from aggregates
		} while (p.eat(',') || p.eat(';'));
		p.expect(close);
		return { k: 'gamma', group, aggs, e: parse_ra_unary(p) };
	}
	if (p.eat('(')) {
		const e = parse_ra_expr(p);
		p.expect(')');
		return e;
	}
	return { k: 'rel', name: p.ident('a relation name or an operator') };
}

function key(row: Value[]) { return JSON.stringify(row); }
function distinct(rows: Value[][]): Value[][] {
	const seen = new Set<string>();
	return rows.filter((r) => { const k = key(r); if (seen.has(k)) return false; seen.add(k); return true; });
}

function show_col(c: Col) { return c.qual ? `${c.qual}.${c.name}` : c.name; }

function resolve(cols: Col[], qual: string | null, name: string): number {
	const hits: number[] = [];
	cols.forEach((c, i) => { if (c.name === name && (qual === null || c.qual === qual)) hits.push(i); });
	if (hits.length === 1) return hits[0];
	const written = qual ? `${qual}.${name}` : name;
	if (hits.length === 0) {
		throw new QueryError(`Unknown attribute "${written}". Available here: ${cols.map(show_col).join(', ')}`);
	}
	throw new QueryError(`"${written}" is ambiguous (${hits.map((i) => show_col(cols[i])).join(', ')}). Qualify it, or rename with ρ`);
}

function compile_operand(cols: Col[], o: Operand): (row: Value[]) => Value {
	if (o.k === 'lit') return () => o.value;
	const i = resolve(cols, o.qual, o.name);
	return (row) => row[i];
}

function compile_cond(cols: Col[], c: Cond): (row: Value[]) => boolean | null {
	switch (c.k) {
		case 'bool': return () => c.value;
		case 'cmp': {
			const l = compile_operand(cols, c.l), r = compile_operand(cols, c.r);
			return (row) => compare(c.op, l(row), r(row));
		}
		case 'isnull': {
			const e = compile_operand(cols, c.e);
			return (row) => (e(row) === null) !== c.neg;
		}
		case 'not': { const a = compile_cond(cols, c.a); return (row) => not3(a(row)); }
		case 'and': {
			const a = compile_cond(cols, c.a), b = compile_cond(cols, c.b);
			return (row) => and3(a(row), () => b(row));
		}
		case 'or': {
			const a = compile_cond(cols, c.a), b = compile_cond(cols, c.b);
			return (row) => or3(a(row), () => b(row));
		}
	}
}

function base_relation(name: string): Relation {
	const t = table_by_name.get(name);
	if (!t) {
		const close = tables.find((x) => x.name.toLowerCase() === name.toLowerCase());
		throw new QueryError(`Unknown relation "${name}"${close ? ` (did you mean ${close.name}?)` : ''}`);
	}
	return { cols: t.columns.map((c) => ({ name: c.name, qual: t.name })), rows: t.rows.map((r) => [...r]) };
}

function same_arity(a: Relation, b: Relation, op: string) {
	if (a.cols.length !== b.cols.length) {
		throw new QueryError(`${op} needs union compatible relations, but they have ${a.cols.length} and ${b.cols.length} attributes`);
	}
}

function eval_ra(e: RA, env: Map<string, Relation>): Relation {
	switch (e.k) {
		case 'rel': {
			const r = env.get(e.name);
			if (r) return { cols: r.cols.map((c) => ({ ...c })), rows: r.rows };
			return base_relation(e.name);
		}
		case 'select': {
			const r = eval_ra(e.e, env);
			const test = compile_cond(r.cols, e.cond);
			return { cols: r.cols, rows: r.rows.filter((row) => test(row) === true) };
		}
		case 'project': {
			const r = eval_ra(e.e, env);
			const idx = e.attrs.map((a) => (a.k === 'attr' ? resolve(r.cols, a.qual, a.name) : -1));
			return { cols: idx.map((i) => r.cols[i]), rows: distinct(r.rows.map((row) => idx.map((i) => row[i]))) };
		}
		case 'rename': {
			const r = eval_ra(e.e, env);
			const s = e.spec;
			let cols = r.cols.map((c) => ({ ...c }));
			if (s.pairs) {
				for (const [from, to] of s.pairs) cols[resolve(cols, null, from)].name = to;
			} else {
				if (s.attrs) {
					if (s.attrs.length !== cols.length) {
						throw new QueryError(`ρ[${s.rel}(…)] lists ${s.attrs.length} attribute names, but the relation has ${cols.length}`);
					}
					cols = cols.map((c, i) => ({ name: s.attrs![i], qual: c.qual }));
				}
				cols = cols.map((c) => ({ ...c, qual: s.rel! }));
			}
			return { cols, rows: r.rows };
		}
		case 'gamma': {
			const r = eval_ra(e.e, env);
			const gi = e.group.map((g) => compile_operand(r.cols, g));
			const ai = e.aggs.map((a) => (a.arg === '*' ? null : compile_operand(r.cols, a.arg)));
			const groups = new Map<string, Value[][]>();
			for (const row of r.rows) {
				const k = key(gi.map((g) => g(row)));
				if (!groups.has(k)) groups.set(k, []);
				groups.get(k)!.push(row);
			}
			if (gi.length === 0 && groups.size === 0) groups.set('[]', []);
			const rows: Value[][] = [];
			for (const [k, members] of groups) {
				const out: Value[] = JSON.parse(k);
				e.aggs.forEach((a, n) => {
					const get = ai[n];
					const vals = get ? members.map(get).filter((v) => v !== null) : members.map(() => 1);
					if (a.fn === 'count') { out.push(vals.length); return; }
					if (vals.length === 0) { out.push(null); return; }
					if (a.fn === 'min' || a.fn === 'max') {
						const sorted = [...vals].sort((x, y) => (compare('<', x, y) ? -1 : compare('>', x, y) ? 1 : 0));
						out.push(a.fn === 'min' ? sorted[0] : sorted[sorted.length - 1]);
						return;
					}
					const nums = vals.map((v) => as_number(v));
					if (nums.some((x) => x === null)) throw new QueryError(`${a.fn} needs numbers`);
					const sum = (nums as number[]).reduce((s, x) => s + x, 0);
					out.push(a.fn === 'sum' ? sum : Math.round((sum / nums.length) * 1000) / 1000);
				});
				rows.push(out);
			}
			const cols: Col[] = [
				...e.group.map((g) => (g.k === 'attr' ? r.cols[resolve(r.cols, g.qual, g.name)] : { name: '?', qual: null })),
				...e.aggs.map((a) => ({ name: a.as, qual: null }))
			];
			return { cols, rows };
		}
		case 'bin': {
			const a = eval_ra(e.a, env), b = eval_ra(e.b, env);
			return eval_binary(e.op, e.cond, a, b);
		}
	}
}

function eval_binary(op: string, cond: Cond | null, a: Relation, b: Relation): Relation {
	if (op === '∪' || op === '∩' || op === '−') {
		same_arity(a, b, op);
		const bkeys = new Set(b.rows.map(key));
		let rows: Value[][];
		if (op === '∪') rows = distinct([...a.rows, ...b.rows]);
		else if (op === '∩') rows = distinct(a.rows.filter((r) => bkeys.has(key(r))));
		else rows = distinct(a.rows.filter((r) => !bkeys.has(key(r))));
		return { cols: a.cols, rows };
	}
	if (op === '×') {
		const rows: Value[][] = [];
		for (const x of a.rows) for (const y of b.rows) rows.push([...x, ...y]);
		return { cols: [...a.cols, ...b.cols], rows };
	}
	if (op === '÷') {
		const bnames = b.cols.map((c) => c.name);
		const a_idx_for_b = bnames.map((n) => {
			const i = a.cols.findIndex((c) => c.name === n);
			if (i < 0) throw new QueryError(`For R ÷ S every attribute of S must be in R, but "${n}" is not`);
			return i;
		});
		const rest = a.cols.map((_, i) => i).filter((i) => !a_idx_for_b.includes(i));
		const have = new Set(a.rows.map((r) => key([...rest.map((i) => r[i]), ...a_idx_for_b.map((i) => r[i])])));
		const candidates = distinct(a.rows.map((r) => rest.map((i) => r[i])));
		const rows = candidates.filter((t) => b.rows.every((s) => have.has(key([...t, ...s]))));
		return { cols: rest.map((i) => a.cols[i]), rows };
	}
	// joins
	const both = [...a.cols, ...b.cols];
	let common: [number, number][] = [];
	if (!cond) {
		const seen = new Set<string>();
		a.cols.forEach((c, i) => {
			if (seen.has(c.name)) return;
			const j = b.cols.findIndex((d) => d.name === c.name);
			if (j >= 0) { common.push([i, j]); seen.add(c.name); }
		});
	}
	const test = cond ? compile_cond(both, cond) : null;
	const matches = (x: Value[], y: Value[]) =>
		test ? test([...x, ...y]) === true : common.every(([i, j]) => compare('=', x[i], y[j]) === true);
	if (op === '⋉') {
		return { cols: a.cols, rows: a.rows.filter((x) => b.rows.some((y) => matches(x, y))) };
	}
	// a natural join keeps one copy of each shared attribute
	const drop_b = new Set(common.map(([, j]) => j));
	const keep_b = b.cols.map((_, j) => j).filter((j) => !drop_b.has(j));
	const cols = [...a.cols, ...keep_b.map((j) => b.cols[j])];
	const rows: Value[][] = [];
	const b_used = new Set<number>();
	for (const x of a.rows) {
		let hit = false;
		b.rows.forEach((y, n) => {
			if (!matches(x, y)) return;
			hit = true;
			b_used.add(n);
			rows.push([...x, ...keep_b.map((j) => y[j])]);
		});
		if (!hit && (op === '⟕' || op === '⟗')) rows.push([...x, ...keep_b.map(() => null)]);
	}
	if (op === '⟖' || op === '⟗') {
		b.rows.forEach((y, n) => {
			if (b_used.has(n)) return;
			const left = a.cols.map((_, i) => {
				const c = common.find(([ai]) => ai === i);
				return c ? y[c[1]] : null;
			});
			rows.push([...left, ...keep_b.map((j) => y[j])]);
		});
	}
	return { cols, rows: distinct(rows) };
}

function to_result(r: Relation): ResultSet {
	const names = r.cols.map((c) => c.name);
	// show qualified names only where plain names would collide
	const columns = r.cols.map((c, i) => (names.indexOf(c.name) !== names.lastIndexOf(c.name) ? show_col(c) : names[i]));
	return { columns, rows: r.rows };
}

/**
 * Runs a relational algebra program. Lines of the form  name ← expression
 * define temporary relations; the last expression is the result.
 */
export function run_algebra(src: string): ResultSet {
	const p = new Parser(tokenize(src));
	const env = new Map<string, Relation>();
	let last: Relation | null = null;
	while (p.peek().kind !== 'eof') {
		if (p.eat(';')) continue;
		if (p.peek().kind === 'ident' && p.is('←', 1)) {
			const name = p.ident();
			p.next();
			const r = eval_ra(parse_ra_expr(p), env);
			// a named intermediate result qualifies its attributes with its own name
			env.set(name, { cols: r.cols.map((c) => ({ name: c.name, qual: name })), rows: r.rows });
			last = r;
		} else {
			last = eval_ra(parse_ra_expr(p), env);
			const t = p.peek();
			if (t.kind !== 'eof' && !p.is(';') && !(t.kind === 'ident' && p.is('←', 1))) p.fail('Unexpected input after the expression');
		}
	}
	if (!last) throw new QueryError('Write an expression, e.g. π[emnekode](emne)');
	return to_result(last);
}

/* ================================================= relational calculus === */

type Term =
	| { k: 'var'; name: string }
	| { k: 'attr'; v: string; attr: string }
	| { k: 'lit'; value: Value }
	| { k: 'wild' };

type Formula =
	| { k: 'and' | 'or' | 'implies'; a: Formula; b: Formula }
	| { k: 'not'; a: Formula }
	| { k: 'exists' | 'forall'; vars: string[]; range: string | null; body: Formula }
	| { k: 'atom'; rel: string; args: Term[] }
	| { k: 'cmp'; op: string; l: Term; r: Term }
	| { k: 'isnull'; t: Term; neg: boolean }
	| { k: 'bool'; value: boolean };

type Mode = 'tuple' | 'domain';

interface TupleVal { rel: string; row: Value[] }
type Binding = Value | TupleVal;
type Env = Map<string, Binding>;

function is_tuple(b: Binding | undefined): b is TupleVal {
	return typeof b === 'object' && b !== null && 'rel' in b;
}

class CalcParser extends Parser {
	constructor(toks: Token[], public mode: Mode) { super(toks); }

	term(): Term {
		const t = this.peek();
		if (t.kind === 'str') { this.next(); return { k: 'lit', value: t.value }; }
		if (t.kind === 'num') { this.next(); return { k: 'lit', value: Number(t.value) }; }
		if (this.is('−') && this.peek(1).kind === 'num') { this.next(); return { k: 'lit', value: -Number(this.next().value) }; }
		if (this.eat('null')) return { k: 'lit', value: null };
		if (this.eat('_')) return { k: 'wild' };
		const v = this.ident('a variable, a number or a quoted string');
		if (this.eat('.')) {
			if (this.mode === 'domain') this.fail(`"${v}.…" is tuple calculus notation; in domain calculus variables hold single values`);
			return { k: 'attr', v, attr: this.ident('an attribute name') };
		}
		return { k: 'var', name: v };
	}

	formula(): Formula {
		const a = this.disj();
		if (this.eat('⇒') || this.eat('→')) return { k: 'implies', a, b: this.formula() };
		return a;
	}
	disj(): Formula {
		let a = this.conj();
		while (this.eat('∨')) a = { k: 'or', a, b: this.conj() };
		return a;
	}
	conj(): Formula {
		let a = this.unary();
		while (this.eat('∧')) a = { k: 'and', a, b: this.unary() };
		return a;
	}
	unary(): Formula {
		if (this.eat('¬')) return { k: 'not', a: this.unary() };
		const q = this.is('∃') ? 'exists' : this.is('∀') ? 'forall' : null;
		if (q) {
			this.next();
			const vars = [this.ident('a variable')];
			while (this.eat(',')) vars.push(this.ident('a variable'));
			let range: string | null = null;
			if (this.eat('∈')) {
				if (this.mode === 'domain') this.fail('In domain calculus, restrict variables with an atom such as emne(k, t, b, p)');
				range = this.ident('a relation name');
				if (!table_by_name.has(range)) this.fail(`Unknown relation "${range}"`);
			}
			this.eat(':');
			this.eat('.');
			return { k: q, vars, range, body: this.unary() };
		}
		if (this.eat('(')) { const f = this.formula(); this.expect(')'); return f; }
		if (this.eat('true')) return { k: 'bool', value: true };
		if (this.eat('false')) return { k: 'bool', value: false };
		const t = this.peek();
		if (t.kind === 'ident' && this.is('(', 1) && table_by_name.has(t.value)) {
			this.next(); this.next();
			const args = [this.term()];
			while (this.eat(',')) args.push(this.term());
			this.expect(')');
			const table = table_by_name.get(t.value)!;
			if (this.mode === 'tuple') {
				if (args.length !== 1 || args[0].k !== 'var') this.fail(`In tuple calculus write ${t.value}(t) with one tuple variable`);
			} else if (args.length !== table.columns.length) {
				throw new QueryError(
					`${t.value} has ${table.columns.length} attributes (${table.columns.map((c) => c.name).join(', ')}), but the atom has ${args.length} arguments. Use _ for values you don't care about`
				);
			}
			return { k: 'atom', rel: t.value, args };
		}
		if (t.kind === 'ident' && this.is('(', 1)) this.fail(`Unknown relation "${t.value}"`);
		const l = this.term();
		if (this.mode === 'tuple' && l.k === 'var' && this.eat('∈')) {
			const rel = this.ident('a relation name');
			if (!table_by_name.has(rel)) this.fail(`Unknown relation "${rel}"`);
			return { k: 'atom', rel, args: [l] };
		}
		if (this.eat('is')) {
			const neg = this.eat('¬');
			this.expect('null');
			return { k: 'isnull', t: l, neg };
		}
		const op = this.peek();
		if (op.kind !== 'op' || !COMPARISONS.includes(op.value)) this.fail('Expected a comparison (=, ≠, <, >, ≤, ≥) or an atom like emne(…)');
		this.next();
		return { k: 'cmp', op: op.value, l, r: this.term() };
	}
}

function term_vars(t: Term): string[] {
	return t.k === 'var' ? [t.name] : t.k === 'attr' ? [t.v] : [];
}

function free_vars(f: Formula): Set<string> {
	switch (f.k) {
		case 'and': case 'or': case 'implies': return new Set([...free_vars(f.a), ...free_vars(f.b)]);
		case 'not': return free_vars(f.a);
		case 'exists': case 'forall': {
			const s = free_vars(f.body);
			for (const v of f.vars) s.delete(v);
			return s;
		}
		case 'atom': return new Set(f.args.flatMap(term_vars));
		case 'cmp': return new Set([...term_vars(f.l), ...term_vars(f.r)]);
		case 'isnull': return new Set(term_vars(f.t));
		case 'bool': return new Set();
	}
}

function conjuncts(f: Formula): Formula[] {
	return f.k === 'and' ? [...conjuncts(f.a), ...conjuncts(f.b)] : [f];
}

/** atoms anywhere in f that mention variable v (not looking inside quantifiers that rebind v) */
function atoms_with(f: Formula, v: string, out: { rel: string; pos: number }[] = []) {
	switch (f.k) {
		case 'and': case 'or': case 'implies': atoms_with(f.a, v, out); atoms_with(f.b, v, out); break;
		case 'not': atoms_with(f.a, v, out); break;
		case 'exists': case 'forall': if (!f.vars.includes(v)) atoms_with(f.body, v, out); break;
		case 'atom': f.args.forEach((t, pos) => { if (t.k === 'var' && t.name === v) out.push({ rel: f.rel, pos }); }); break;
	}
	return out;
}

/** constants compared to v with = anywhere in f */
function constants_for(f: Formula, v: string, out: Value[] = []): Value[] {
	switch (f.k) {
		case 'and': case 'or': case 'implies': constants_for(f.a, v, out); constants_for(f.b, v, out); break;
		case 'not': constants_for(f.a, v, out); break;
		case 'exists': case 'forall': if (!f.vars.includes(v)) constants_for(f.body, v, out); break;
		case 'cmp':
			if (f.op !== '=') break;
			if (f.l.k === 'var' && f.l.name === v && f.r.k === 'lit') out.push(f.r.value);
			if (f.r.k === 'var' && f.r.name === v && f.l.k === 'lit') out.push(f.l.value);
			break;
	}
	return out;
}

class Calculus {
	adom: Value[];
	steps = 0;

	constructor(public mode: Mode, query_constants: Value[]) {
		const all = new Set<string>();
		const vals: Value[] = [];
		const add = (v: Value) => { const k = JSON.stringify(v); if (!all.has(k)) { all.add(k); vals.push(v); } };
		for (const t of tables) for (const r of t.rows) r.forEach(add);
		query_constants.forEach(add);
		this.adom = vals;
	}

	tick() {
		if (++this.steps > 5_000_000) throw new QueryError('The query takes too long to evaluate. Restrict the variables with atoms such as emne(t)');
	}

	value(t: Term, env: Env): Value {
		switch (t.k) {
			case 'lit': return t.value;
			case 'wild': throw new QueryError('_ can only be used as an argument of an atom');
			case 'var': {
				const b = env.get(t.name);
				if (b === undefined) throw new QueryError(`Variable "${t.name}" is not bound here`);
				if (is_tuple(b)) throw new QueryError(`"${t.name}" is a tuple variable; compare one of its attributes, e.g. ${t.name}.${table_by_name.get(b.rel)!.columns[0].name}`);
				return b;
			}
			case 'attr': {
				const b = env.get(t.v);
				if (b === undefined) throw new QueryError(`Variable "${t.v}" is not bound here`);
				if (!is_tuple(b)) throw new QueryError(`"${t.v}" is not a tuple variable`);
				const table = table_by_name.get(b.rel)!;
				const i = table.columns.findIndex((c) => c.name === t.attr);
				if (i < 0) throw new QueryError(`${t.v} ranges over ${b.rel}, which has no attribute "${t.attr}" (it has ${table.columns.map((c) => c.name).join(', ')})`);
				return b.row[i];
			}
		}
	}

	atom_holds(f: Extract<Formula, { k: 'atom' }>, env: Env): boolean {
		const table = table_by_name.get(f.rel)!;
		if (this.mode === 'tuple') {
			const b = env.get((f.args[0] as { name: string }).name);
			return is_tuple(b) && b.rel === f.rel;
		}
		return table.rows.some((row) =>
			f.args.every((t, i) => {
				if (t.k === 'wild') return true;
				// a null constant never matches: null = null is unknown
				if (t.k === 'lit') return compare('=', t.value, row[i]) === true;
				return same_value(this.value(t, env), row[i]);
			})
		);
	}

	holds(f: Formula, env: Env): boolean | null {
		this.tick();
		switch (f.k) {
			case 'bool': return f.value;
			case 'and': return and3(this.holds(f.a, env), () => this.holds(f.b, env));
			case 'or': return or3(this.holds(f.a, env), () => this.holds(f.b, env));
			case 'implies': return or3(not3(this.holds(f.a, env)), () => this.holds(f.b, env));
			case 'not': return not3(this.holds(f.a, env));
			case 'atom': return this.atom_holds(f, env);
			case 'cmp': return compare(f.op, this.value(f.l, env), this.value(f.r, env));
			case 'isnull': return (this.value(f.t, env) === null) !== f.neg;
			case 'exists': {
				let unknown = false;
				for (const e of this.bindings(f.vars, f.range, f.body, env, 'exists')) {
					const r = this.holds(f.body, e);
					if (r === true) return true;
					if (r === null) unknown = true;
				}
				return unknown ? null : false;
			}
			case 'forall': {
				let unknown = false;
				for (const e of this.bindings(f.vars, f.range, f.body, env, 'forall')) {
					const r = this.holds(f.body, e);
					if (r === false) return false;
					if (r === null) unknown = true;
				}
				return unknown ? null : true;
			}
		}
	}

	/**
	 * Candidate values for the variables `vars` that could make `body` true
	 * (for ∃ and the result) or false (for ∀). Positive atoms in the top level
	 * conjunction are used as generators, which keeps safe queries fast.
	 */
	*bindings(vars: string[], range: string | null, body: Formula, env: Env, why: 'exists' | 'forall' | 'result'): Generator<Env> {
		if (range) {
			const rows = table_by_name.get(range)!.rows;
			yield* this.product(vars, env, vars.map(() => rows.map((row) => ({ rel: range, row }) as Binding)));
			return;
		}
		let gen_from: Formula | null = body;
		if (why === 'forall') {
			// ∀x (A ⇒ B) and ∀x (¬A ∨ B): only bindings that make A true matter
			if (body.k === 'implies') gen_from = body.a;
			else if (body.k === 'or' && body.a.k === 'not') gen_from = body.a.a;
			else gen_from = null;
		}
		const conj = gen_from ? conjuncts(gen_from) : [];
		yield* this.generate(vars, conj, env, gen_from ?? body, why);
	}

	*generate(vars: string[], conj: Formula[], env: Env, scope: Formula, why: string): Generator<Env> {
		const unbound = vars.filter((v) => !env.has(v));
		if (unbound.length === 0) { yield env; return; }
		// a positive atom that mentions an unbound variable
		for (const c of conj) {
			if (c.k !== 'atom') continue;
			const mentions = c.args.some((t) => t.k === 'var' && unbound.includes(t.name));
			if (!mentions) continue;
			const rows = table_by_name.get(c.rel)!.rows;
			for (const row of rows) {
				this.tick();
				if (this.mode === 'tuple') {
					const e = new Map(env);
					e.set((c.args[0] as { name: string }).name, { rel: c.rel, row });
					yield* this.generate(vars, conj, e, scope, why);
					continue;
				}
				const e = new Map(env);
				let ok = true;
				c.args.forEach((t, i) => {
					if (!ok || t.k === 'wild') return;
					if (t.k === 'lit') { ok = compare('=', t.value, row[i]) === true; return; }
					if (t.k !== 'var') return;
					const have = e.get(t.name);
					if (have !== undefined) ok = same_value(have as Value, row[i]);
					else if (vars.includes(t.name)) e.set(t.name, row[i]);
				});
				if (ok) yield* this.generate(vars, conj, e, scope, why);
			}
			return;
		}
		// x = constant or x = bound variable
		if (this.mode === 'domain') {
			for (const c of conj) {
				if (c.k !== 'cmp' || c.op !== '=') continue;
				for (const [a, b] of [[c.l, c.r], [c.r, c.l]] as [Term, Term][]) {
					if (a.k !== 'var' || !unbound.includes(a.name)) continue;
					if (b.k === 'lit' || (b.k === 'var' && env.has(b.name))) {
						const e = new Map(env);
						e.set(a.name, this.value(b, env));
						yield* this.generate(vars, conj, e, scope, why);
						return;
					}
				}
			}
		}
		// nothing to generate from: fall back to a range for the first unbound variable
		const v = unbound[0];
		const e_base = env;
		for (const b of this.fallback(v, scope, why)) {
			const e = new Map(e_base);
			e.set(v, b);
			yield* this.generate(vars, conj, e, scope, why);
		}
	}

	fallback(v: string, scope: Formula, why: string): Binding[] {
		const atoms = atoms_with(scope, v);
		if (this.mode === 'tuple') {
			const rels = [...new Set(atoms.map((a) => a.rel))];
			if (rels.length === 0) {
				throw new QueryError(`Cannot tell which relation "${v}" ranges over. Add an atom such as emne(${v}), or write ∃${v} ∈ emne (…)`);
			}
			return rels.flatMap((rel) => table_by_name.get(rel)!.rows.map((row) => ({ rel, row })));
		}
		if (why === 'forall') return this.adom;
		const seen = new Set<string>();
		const out: Value[] = [];
		const add = (x: Value) => { const k = JSON.stringify(x); if (!seen.has(k)) { seen.add(k); out.push(x); } };
		// without any atom the query is not safe; use the active domain (all values in the database and the query)
		if (atoms.length === 0) return this.adom;
		for (const a of atoms) for (const row of table_by_name.get(a.rel)!.rows) add(row[a.pos]);
		constants_for(scope, v).forEach(add);
		return out;
	}

	*product(vars: string[], env: Env, options: Binding[][]): Generator<Env> {
		if (vars.length === 0) { yield env; return; }
		for (const b of options[0]) {
			const e = new Map(env);
			e.set(vars[0], b);
			yield* this.product(vars.slice(1), e, options.slice(1));
		}
	}
}

function collect_constants(f: Formula, out: Value[] = []): Value[] {
	const term = (t: Term) => { if (t.k === 'lit') out.push(t.value); };
	switch (f.k) {
		case 'and': case 'or': case 'implies': collect_constants(f.a, out); collect_constants(f.b, out); break;
		case 'not': collect_constants(f.a, out); break;
		case 'exists': case 'forall': collect_constants(f.body, out); break;
		case 'atom': f.args.forEach(term); break;
		case 'cmp': term(f.l); term(f.r); break;
	}
	return out;
}

function check_scopes(f: Formula, bound: Set<string>) {
	const need = (t: Term) => {
		for (const v of term_vars(t)) if (!bound.has(v)) throw new QueryError(`Variable "${v}" is used but never introduced. Put it in the result list or bind it with ∃/∀`);
	};
	switch (f.k) {
		case 'and': case 'or': case 'implies': check_scopes(f.a, bound); check_scopes(f.b, bound); break;
		case 'not': check_scopes(f.a, bound); break;
		case 'exists': case 'forall': check_scopes(f.body, new Set([...bound, ...f.vars])); break;
		case 'atom': f.args.forEach(need); break;
		case 'cmp': need(f.l); need(f.r); break;
		case 'isnull': need(f.t); break;
	}
}

/** Runs { targets | formula } in tuple or domain relational calculus */
export function run_calculus(src: string, mode: Mode): ResultSet {
	const p = new CalcParser(tokenize(src), mode);
	p.expect('{');
	const targets: Term[] = [p.term()];
	while (p.eat(',')) targets.push(p.term());
	p.expect('|');
	const f = p.formula();
	p.expect('}');
	if (p.peek().kind !== 'eof') p.fail('Unexpected input after the closing }');

	for (const t of targets) {
		if (t.k === 'lit' || t.k === 'wild') throw new QueryError('The result list before | can only contain variables');
	}
	const target_vars = [...new Set(targets.flatMap(term_vars))];
	check_scopes(f, new Set(target_vars));
	const free = free_vars(f);
	for (const v of target_vars) {
		if (!free.has(v)) throw new QueryError(`"${v}" appears before | but is not restricted by the formula`);
	}

	const calc = new Calculus(mode, collect_constants(f));
	const seen = new Set<string>();
	const rows: Value[][] = [];
	let tuple_rel: string | null = null;
	for (const env of calc.bindings(target_vars, null, f, new Map(), 'result')) {
		if (calc.holds(f, env) !== true) continue;
		const row: Value[] = [];
		for (const t of targets) {
			const b = t.k === 'var' ? env.get(t.name) : undefined;
			if (is_tuple(b)) {
				if (tuple_rel && tuple_rel !== b.rel) throw new QueryError(`"${(t as { name: string }).name}" returns tuples from both ${tuple_rel} and ${b.rel}`);
				tuple_rel = b.rel;
				row.push(...b.row);
			} else row.push(calc.value(t, env));
		}
		const k = key(row);
		if (!seen.has(k)) { seen.add(k); rows.push(row); }
	}

	const columns: string[] = [];
	for (const t of targets) {
		if (t.k === 'attr') columns.push(t.attr);
		else if (t.k === 'var') {
			if (mode === 'tuple') {
				const rel = tuple_rel ?? atoms_with(f, t.name)[0]?.rel;
				columns.push(...(rel ? table_by_name.get(rel)!.columns.map((c) => c.name) : [t.name]));
			} else columns.push(t.name);
		}
	}
	return { columns, rows };
}
