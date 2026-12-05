/**
 * The practice database for the INF230 query lab. The tables follow the
 * emne / tilsett / emneansvar examples from the lectures, extended with
 * students and grades. The same data is exported as an RDF graph in Turtle,
 * so every query language works on the same facts.
 */

export type Value = string | number | null;

export interface Column {
	name: string;
	type: 'text' | 'integer';
	/** shown as a hint in the schema, e.g. "→ emne" */
	references?: string;
	nullable?: boolean;
}

export interface Table {
	name: string;
	description: string;
	columns: Column[];
	primary_key: string[];
	rows: Value[][];
}

export const tables: Table[] = [
	{
		name: 'emne',
		description: 'Courses',
		columns: [
			{ name: 'emnekode', type: 'text' },
			{ name: 'emnetittel', type: 'text' },
			{ name: 'blokk', type: 'text' },
			{ name: 'studiepoeng', type: 'integer' }
		],
		primary_key: ['emnekode'],
		rows: [
			['INF100', 'Innføring i programmering', 'haust', 10],
			['INF101', 'Vidaregåande programmering', 'vår', 10],
			['INF102', 'Algoritmar, datastrukturar og programmering', 'haust', 10],
			['INF115', 'Databasar og modellering', 'vår', 10],
			['INF140', 'Innføring i kryptografi', 'vår', 10],
			['INF219', 'Prosjekt i informatikk', 'vår', 5],
			['INF230', 'Databasar og kunnskapsgrafar', 'haust', 10],
			['INF250', 'Geografiske informasjonssystem', 'haust', 10],
			['MAT111', 'Grunnkurs i matematikk I', 'haust', 10],
			['MAT121', 'Lineær algebra', 'vår', 10]
		]
	},
	{
		name: 'tilsett',
		description: 'Staff members',
		columns: [
			{ name: 'tilsett_id', type: 'integer' },
			{ name: 'etternamn', type: 'text' },
			{ name: 'førenamn', type: 'text' },
			{ name: 'epost', type: 'text', nullable: true },
			{ name: 'stillingsnemning', type: 'text' },
			{ name: 'institutt', type: 'text' }
		],
		primary_key: ['tilsett_id'],
		rows: [
			[1, 'Haugen', 'Kari', 'kari.haugen@uib.no', 'professor', 'Informatikk'],
			[2, 'Berg', 'Ola', 'ola.berg@uib.no', 'førsteamanuensis', 'Informatikk'],
			[3, 'Lie', 'Ingrid', null, 'universitetslektor', 'Informatikk'],
			[4, 'Dahl', 'Nils', 'nils.dahl@uib.no', 'professor', 'Matematikk'],
			[5, 'Moe', 'Sofie', 'sofie.moe@uib.no', 'førsteamanuensis', 'Matematikk'],
			[6, 'Nilsen', 'Erik', null, 'stipendiat', 'Informatikk'],
			[7, 'Strand', 'Mari', 'mari.strand@uib.no', 'professor', 'Informatikk']
		]
	},
	{
		name: 'emneansvar',
		description: 'Who is responsible for which course in which year',
		columns: [
			{ name: 'emnekode', type: 'text', references: 'emne' },
			{ name: 'studieår', type: 'integer' },
			{ name: 'tilsett_id', type: 'integer', references: 'tilsett' }
		],
		primary_key: ['emnekode', 'studieår', 'tilsett_id'],
		rows: [
			['INF100', 2024, 2],
			['INF100', 2025, 3],
			['INF101', 2024, 3],
			['INF101', 2025, 3],
			['INF102', 2024, 1],
			['INF102', 2025, 1],
			['INF115', 2024, 2],
			['INF115', 2025, 2],
			['INF140', 2024, 1],
			['INF219', 2025, 3],
			['INF230', 2024, 2],
			['INF230', 2025, 1],
			['INF230', 2025, 2],
			['MAT111', 2024, 4],
			['MAT111', 2025, 5]
		]
	},
	{
		name: 'student',
		description: 'Students',
		columns: [
			{ name: 'student_id', type: 'integer' },
			{ name: 'etternamn', type: 'text' },
			{ name: 'førenamn', type: 'text' },
			{ name: 'studieprogram', type: 'text' }
		],
		primary_key: ['student_id'],
		rows: [
			[101, 'Aas', 'Emma', 'Informatikk'],
			[102, 'Bakke', 'Jonas', 'Informatikk'],
			[103, 'Eide', 'Sara', 'Datavitskap'],
			[104, 'Fjeld', 'Lukas', 'Matematikk'],
			[105, 'Gran', 'Nora', 'Datavitskap'],
			[106, 'Holm', 'Henrik', 'Informatikk']
		]
	},
	{
		name: 'vurdering',
		description: 'Grades (A–F) a student got in a course',
		columns: [
			{ name: 'student_id', type: 'integer', references: 'student' },
			{ name: 'emnekode', type: 'text', references: 'emne' },
			{ name: 'studieår', type: 'integer' },
			{ name: 'karakter', type: 'text' }
		],
		primary_key: ['student_id', 'emnekode', 'studieår'],
		rows: [
			[101, 'INF100', 2024, 'B'],
			[101, 'INF101', 2025, 'A'],
			[101, 'INF102', 2024, 'C'],
			[101, 'INF140', 2024, 'B'],
			[101, 'INF230', 2025, 'A'],
			[102, 'INF100', 2024, 'D'],
			[102, 'INF102', 2025, 'F'],
			[102, 'INF230', 2025, 'C'],
			[102, 'MAT111', 2024, 'E'],
			[103, 'INF100', 2024, 'A'],
			[103, 'INF102', 2024, 'B'],
			[103, 'INF115', 2025, 'B'],
			[103, 'INF140', 2025, 'A'],
			[103, 'INF230', 2025, 'B'],
			[103, 'MAT111', 2024, 'C'],
			[104, 'INF100', 2025, 'C'],
			[104, 'MAT111', 2024, 'B'],
			[104, 'MAT121', 2025, 'A'],
			[105, 'INF100', 2025, 'B'],
			[105, 'INF101', 2025, 'F'],
			[105, 'INF115', 2025, 'C'],
			[105, 'INF230', 2025, 'A']
		]
	}
];

export const table_by_name = new Map(tables.map((t) => [t.name, t]));

function sql_literal(v: Value): string {
	if (v === null) return 'NULL';
	if (typeof v === 'number') return String(v);
	return `'${v.replace(/'/g, "''")}'`;
}

/** create table statements, as shown in the schema panel */
export function create_table_sql(t: Table): string {
	const lines = t.columns.map(
		(c) => `  ${c.name} ${c.type === 'integer' ? 'integer' : 'varchar(60)'}${c.nullable || t.primary_key.includes(c.name) ? '' : ' not null'}`
	);
	lines.push(`  primary key (${t.primary_key.join(', ')})`);
	for (const c of t.columns) {
		if (!c.references) continue;
		const target = table_by_name.get(c.references)!;
		lines.push(`  foreign key (${c.name}) references ${c.references}(${target.primary_key[0]})`);
	}
	return `create table ${t.name} (\n${lines.join(',\n')}\n);`;
}

/** full script that creates and fills the database */
export const setup_sql = tables
	.map((t) => {
		const inserts = t.rows.map((r) => `insert into ${t.name} values (${r.map(sql_literal).join(', ')});`);
		return [create_table_sql(t), ...inserts].join('\n');
	})
	.join('\n\n');

/* ---------------------------------------------------------------- RDF --- */

export const UNI = 'http://example.org/uni#';
export const EX = 'http://example.org/data/';

export const prefixes: Record<string, string> = {
	uni: UNI,
	ex: EX,
	rdf: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
	rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
	xsd: 'http://www.w3.org/2001/XMLSchema#'
};

export const prefix_block = Object.entries(prefixes)
	.map(([p, iri]) => `@prefix ${p}: <${iri}> .`)
	.join('\n');

export const sparql_prefix_block = Object.entries(prefixes)
	.map(([p, iri]) => `PREFIX ${p}: <${iri}>`)
	.join('\n');

const english_titles: Record<string, string> = {
	INF100: 'Introduction to programming',
	INF101: 'Object-oriented programming',
	INF102: 'Algorithms, data structures and programming',
	INF115: 'Databases and modelling',
	INF140: 'Introduction to cryptography',
	INF219: 'Project in informatics',
	INF230: 'Databases and knowledge graphs',
	INF250: 'Geographic information systems',
	MAT111: 'Calculus I',
	MAT121: 'Linear algebra'
};

function ttl_string(s: string): string {
	return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function rows_of(name: string): Value[][] {
	return table_by_name.get(name)!.rows;
}

function build_turtle(): string {
	const out: string[] = [prefix_block, ''];

	out.push('# ---- vocabulary ----');
	out.push('uni:Emne a rdfs:Class ; rdfs:label "Emne"@nn, "Course"@en .');
	out.push('uni:Tilsett a rdfs:Class ; rdfs:label "Tilsett"@nn, "Staff member"@en .');
	out.push('uni:Student a rdfs:Class ; rdfs:label "Student"@nn, "Student"@en .');
	out.push('uni:Institutt a rdfs:Class ; rdfs:label "Institutt"@nn, "Department"@en .');
	out.push('');

	out.push('# ---- departments ----');
	out.push('ex:Informatikk a uni:Institutt ; rdfs:label "Institutt for informatikk"@nn .');
	out.push('ex:Matematikk a uni:Institutt ; rdfs:label "Matematisk institutt"@nn .');
	out.push('');

	out.push('# ---- courses ----');
	const responsible = new Map<string, Set<number>>();
	for (const [code, , id] of rows_of('emneansvar')) {
		if (!responsible.has(code as string)) responsible.set(code as string, new Set());
		responsible.get(code as string)!.add(id as number);
	}
	for (const [code, title, block, credits] of rows_of('emne')) {
		const c = code as string;
		const lines = [
			`ex:${c} a uni:Emne ;`,
			`    uni:emnekode ${ttl_string(c)} ;`,
			`    uni:tittel ${ttl_string(title as string)}@nn, ${ttl_string(english_titles[c])}@en ;`,
			`    uni:blokk ${ttl_string(block as string)} ;`,
			`    uni:studiepoeng ${credits}`
		];
		const ids = [...(responsible.get(c) ?? [])].sort((a, b) => a - b);
		if (ids.length) lines[lines.length - 1] += ' ;', lines.push(`    uni:ansvarleg ${ids.map((i) => `ex:t${i}`).join(', ')}`);
		out.push(lines.join('\n') + ' .');
	}
	out.push('');

	out.push('# ---- staff ----');
	for (const [id, last, first, email, title, dept] of rows_of('tilsett')) {
		const lines = [
			`ex:t${id} a uni:Tilsett ;`,
			`    uni:førenamn ${ttl_string(first as string)} ;`,
			`    uni:etternamn ${ttl_string(last as string)} ;`
		];
		if (email !== null) lines.push(`    uni:epost ${ttl_string(email as string)} ;`);
		lines.push(`    uni:stilling ${ttl_string(title as string)} ;`);
		lines.push(`    uni:institutt ex:${dept}`);
		out.push(lines.join('\n') + ' .');
	}
	out.push('');

	out.push('# ---- students, each grade is a blank node ----');
	for (const [id, last, first, programme] of rows_of('student')) {
		const lines = [
			`ex:s${id} a uni:Student ;`,
			`    uni:førenamn ${ttl_string(first as string)} ;`,
			`    uni:etternamn ${ttl_string(last as string)} ;`,
			`    uni:studieprogram ${ttl_string(programme as string)}`
		];
		const grades = rows_of('vurdering').filter((r) => r[0] === id);
		if (grades.length) {
			lines[lines.length - 1] += ' ;';
			const nodes = grades.map(
				([, code, year, grade]) => `[ uni:emne ex:${code} ; uni:studieår ${year} ; uni:karakter ${ttl_string(grade as string)} ]`
			);
			lines.push(`    uni:resultat ${nodes.join(',\n                 ')}`);
		}
		out.push(lines.join('\n') + ' .');
	}
	return out.join('\n') + '\n';
}

export const turtle_data = build_turtle();

/** the RDF vocabulary, as shown next to the Turtle data */
export const vocabulary: { term: string; meaning: string }[] = [
	{ term: 'uni:Emne, uni:Tilsett, uni:Student, uni:Institutt', meaning: 'classes (used with a / rdf:type)' },
	{ term: 'uni:emnekode, uni:blokk, uni:studiepoeng', meaning: 'course code, semester ("haust"/"vår"), credits (integer)' },
	{ term: 'uni:tittel', meaning: 'course title, one @nn and one @en literal' },
	{ term: 'uni:ansvarleg', meaning: 'course → staff member who has been responsible for it (any year)' },
	{ term: 'uni:førenamn, uni:etternamn', meaning: 'first and last name of staff and students' },
	{ term: 'uni:epost, uni:stilling', meaning: 'email (missing for some staff) and job title' },
	{ term: 'uni:institutt', meaning: 'staff member → department IRI (ex:Informatikk, ex:Matematikk)' },
	{ term: 'uni:studieprogram', meaning: 'study programme of a student (string)' },
	{ term: 'uni:resultat', meaning: 'student → blank node with uni:emne, uni:studieår and uni:karakter' },
	{ term: 'rdfs:label', meaning: 'human readable names of classes and departments' }
];
