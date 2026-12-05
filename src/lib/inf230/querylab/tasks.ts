/**
 * Practice tasks for the INF230 query lab. Every task has a model solution
 * written in the same language; an answer is accepted when it returns the
 * same result as the solution (column names and, unless `ordered`, row order
 * do not matter). Update and Turtle tasks are checked with ASK queries.
 */

export type LanguageId = 'sql' | 'ra' | 'trc' | 'drc' | 'sparql' | 'turtle';

export interface Check {
	/** SPARQL ASK query that must return true */
	ask: string;
	/** what the check means, shown when it fails */
	says: string;
}

export interface Task {
	id: string;
	title: string;
	text: string;
	solution: string;
	hint?: string;
	/** the order of the rows matters */
	ordered?: boolean;
	/** SQL: a query run after the statements, compared instead of the statements' own result */
	after?: string;
	/** SPARQL updates and Turtle: ASK queries that must all be true afterwards */
	checks?: Check[];
}

export interface Language {
	id: LanguageId;
	name: string;
	short: string;
	intro: string;
	/** clickable symbols inserted at the cursor: [symbol, tooltip] */
	symbols?: [string, string][];
	/** syntax reminders shown under the editor */
	help: [string, string][];
	example: string;
	tasks: Task[];
}

/* ------------------------------------------------------------- SQL --- */

const sql: Language = {
	id: 'sql',
	name: 'SQL',
	short: 'SQL',
	intro: 'SQLite running in your browser. Each run starts from a fresh copy of the database, so insert, update and delete are safe to try.',
	help: [
		['select … from … where …', 'basic query; add distinct to remove duplicate rows'],
		['join … on …', 'inner join; left join keeps rows without a match'],
		['group by … having …', 'aggregate with count, sum, avg, min, max'],
		['is null / is not null', 'a comparison with null is unknown, never true'],
		['not exists (select …)', 'subquery test, useful for "for all" questions'],
		['order by … [desc]', 'sort the result'],
		['insert / update / delete', 'statements run in order, separate them with ;']
	],
	example: 'select * from emne;',
	tasks: [
		{
			id: 'sql-var10',
			title: 'Spring courses',
			text: 'List emnekode and emnetittel for every course taught in the spring (blokk = \'vår\') that gives 10 credits.',
			solution: "select emnekode, emnetittel\nfrom emne\nwhere blokk = 'vår' and studiepoeng = 10;"
		},
		{
			id: 'sql-order',
			title: 'Sorted staff list',
			text: 'List førenamn and etternamn of all staff at the Informatikk department, sorted alphabetically by last name.',
			solution: "select førenamn, etternamn\nfrom tilsett\nwhere institutt = 'Informatikk'\norder by etternamn;",
			ordered: true
		},
		{
			id: 'sql-null',
			title: 'Missing email',
			text: 'Which staff members have no registered email address? Return førenamn and etternamn.',
			solution: 'select førenamn, etternamn\nfrom tilsett\nwhere epost is null;',
			hint: 'epost = null is never true. Use is null.'
		},
		{
			id: 'sql-count-null',
			title: 'count(*) vs count(column)',
			text: 'In one row, return the number of staff members and the number of staff members who have an email address.',
			solution: 'select count(*), count(epost)\nfrom tilsett;',
			hint: 'count(column) skips null values.'
		},
		{
			id: 'sql-inf230',
			title: 'Responsible for INF230',
			text: 'Return førenamn and etternamn of everyone who has been responsible for INF230 (any year). Each person once.',
			solution:
				"select distinct t.førenamn, t.etternamn\nfrom tilsett t\njoin emneansvar a on a.tilsett_id = t.tilsett_id\nwhere a.emnekode = 'INF230';",
			hint: 'Join tilsett and emneansvar on tilsett_id, and use distinct.'
		},
		{
			id: 'sql-no-resp',
			title: 'Courses nobody is responsible for',
			text: 'Return the emnekode of every course that has never had anyone responsible for it.',
			solution: 'select emnekode\nfrom emne\nwhere emnekode not in (select emnekode from emneansvar);',
			hint: 'not in, not exists, or a left join where the right side is null all work.'
		},
		{
			id: 'sql-group',
			title: 'Students per course',
			text: 'For each course with at least 3 graded students, return emnekode and the number of rows in vurdering for that course.',
			solution: 'select emnekode, count(*) as antal\nfrom vurdering\ngroup by emnekode\nhaving count(*) >= 3;',
			hint: 'Filter groups with having, not where.'
		},
		{
			id: 'sql-left',
			title: 'Responsibilities per person',
			text: 'For every staff member, return etternamn and how many rows in emneansvar they have. People with no responsibilities must be listed with 0.',
			solution:
				'select t.etternamn, count(a.emnekode)\nfrom tilsett t\nleft join emneansvar a on a.tilsett_id = t.tilsett_id\ngroup by t.tilsett_id, t.etternamn;',
			hint: 'An inner join drops people without a match. count(*) would count 1 for them.'
		},
		{
			id: 'sql-division',
			title: 'All of Kari\'s courses',
			text: 'Return the førenamn of every student who has a grade in every course that Kari Haugen (tilsett_id = 1) has been responsible for.',
			solution:
				'select s.førenamn\nfrom student s\nwhere not exists (\n  select * from emneansvar a\n  where a.tilsett_id = 1\n    and not exists (\n      select * from vurdering v\n      where v.student_id = s.student_id\n        and v.emnekode = a.emnekode));',
			hint: 'Rewrite "for every course" as "there is no course of hers that the student has not taken" (double not exists).'
		},
		{
			id: 'sql-insert',
			title: 'Insert a course',
			text: "Add the course INF231 'Avanserte databasar' (vår, 10 credits), and make Kari Haugen (tilsett_id 1) responsible for it in 2026.",
			solution: "insert into emne values ('INF231', 'Avanserte databasar', 'vår', 10);\ninsert into emneansvar values ('INF231', 2026, 1);",
			after:
				"select e.emnekode, e.emnetittel, e.blokk, e.studiepoeng, a.studieår, a.tilsett_id\nfrom emne e join emneansvar a on a.emnekode = e.emnekode\nwhere e.emnekode = 'INF231'",
			hint: 'The course must exist before emneansvar can reference it (foreign key).'
		},
		{
			id: 'sql-update',
			title: 'Update an email',
			text: 'Erik Nilsen (tilsett_id 6) got the email address erik.nilsen@uib.no. Update the table, without changing anyone else.',
			solution: "update tilsett\nset epost = 'erik.nilsen@uib.no'\nwhere tilsett_id = 6;",
			after: 'select * from tilsett order by tilsett_id',
			hint: 'Without a where clause, update changes every row.'
		}
	]
};

/* ---------------------------------------------- relational algebra --- */

const ra: Language = {
	id: 'ra',
	name: 'Relational algebra',
	short: 'Algebra',
	intro:
		'Write an expression using the symbols or their ASCII names. Results are sets, so duplicates disappear. Use name ← expression on its own line to store intermediate results.',
	symbols: [
		['σ', 'selection σ[condition](R)  (select)'],
		['π', 'projection π[a, b](R)  (project)'],
		['ρ', 'rename ρ[S](R), ρ[S(a, b)](R) or ρ[old → new](R)  (rename)'],
		['⋈', 'natural join, or theta join ⋈[condition]  (join)'],
		['×', 'cartesian product  (cross)'],
		['∪', 'union'],
		['−', 'set difference  (minus)'],
		['∩', 'intersection  (intersect)'],
		['÷', 'division  (divide)'],
		['⟕', 'left outer join  (leftjoin)'],
		['γ', 'grouping γ[a, count(*) → n](R)  (gamma)'],
		['←', 'assignment  (<-)'],
		['∧', 'and'],
		['∨', 'or'],
		['¬', 'not'],
		['≠', 'not equal  (<>)'],
		['≤', 'less or equal  (<=)'],
		['≥', 'greater or equal  (>=)']
	],
	help: [
		["σ[studiepoeng = 10 ∧ blokk = 'vår'](emne)", 'conditions use =, ≠, <, >, ≤, ≥, ∧, ∨, ¬ and is null; text in quotes'],
		['π[emnekode, emnetittel](emne)', 'projection removes duplicate rows'],
		['emneansvar ⋈ tilsett', 'natural join on the attributes with the same name'],
		['ρ[A](tilsett) ⋈[A.institutt = B.institutt] ρ[B](tilsett)', 'rename to join a relation with itself; refer to A.attr'],
		['R ÷ S', 'tuples of R (minus S\'s attributes) combined with every tuple of S'],
		['T ← π[emnekode](emne)', 'store an intermediate result, the last line is the answer']
	],
	example: 'π[emnekode, emnetittel](emne)',
	tasks: [
		{
			id: 'ra-var10',
			title: 'Spring courses',
			text: "Find emnekode and emnetittel of every course in blokk 'vår' that gives 10 credits.",
			solution: "π[emnekode, emnetittel](σ[blokk = 'vår' ∧ studiepoeng = 10](emne))"
		},
		{
			id: 'ra-inf230',
			title: 'Responsible for INF230',
			text: 'Find førenamn and etternamn of everyone who has been responsible for INF230.',
			solution: "π[førenamn, etternamn](σ[emnekode = 'INF230'](emneansvar) ⋈ tilsett)",
			hint: 'Select the INF230 rows of emneansvar first (predicate pushdown), then join with tilsett on tilsett_id.'
		},
		{
			id: 'ra-no-resp',
			title: 'Courses nobody is responsible for',
			text: 'Find the emnekode of every course that has never had anyone responsible.',
			solution: 'π[emnekode](emne) − π[emnekode](emneansvar)',
			hint: 'Set difference needs both sides to have the same attributes.'
		},
		{
			id: 'ra-both-years',
			title: 'Both years',
			text: 'Find the emnekode of every course that had someone responsible both in 2024 and in 2025.',
			solution: 'π[emnekode](σ[studieår = 2024](emneansvar)) ∩ π[emnekode](σ[studieår = 2025](emneansvar))',
			hint: 'σ[studieår = 2024 ∧ studieår = 2025] is always false for a single row. Combine two results instead.'
		},
		{
			id: 'ra-grade-a',
			title: 'Students with an A',
			text: 'Find førenamn and etternamn of every student who got an A in at least one course.',
			solution: "π[førenamn, etternamn](σ[karakter = 'A'](vurdering) ⋈ student)"
		},
		{
			id: 'ra-never-f',
			title: 'Never failed',
			text: 'Find førenamn and etternamn of every student who has at least one grade, but never an F.',
			solution: "π[førenamn, etternamn](student ⋈ (π[student_id](vurdering) − π[student_id](σ[karakter = 'F'](vurdering))))",
			hint: 'Take students with a grade, minus students with an F, then join to get the names.'
		},
		{
			id: 'ra-pairs',
			title: 'Colleagues',
			text: 'Find pairs of tilsett_id (a, b) of staff members who work at the same department, with a < b.',
			solution: 'π[A.tilsett_id, B.tilsett_id](ρ[A](tilsett) ⋈[A.institutt = B.institutt ∧ A.tilsett_id < B.tilsett_id] ρ[B](tilsett))',
			hint: 'Rename tilsett twice so the two copies can be told apart.'
		},
		{
			id: 'ra-division',
			title: 'All of Kari\'s courses',
			text: 'Find the førenamn of every student who has a grade in every course that tilsett_id 1 has been responsible for.',
			solution:
				'Tatt ← π[student_id, emnekode](vurdering)\nKari ← π[emnekode](σ[tilsett_id = 1](emneansvar))\nπ[førenamn](student ⋈ (Tatt ÷ Kari))',
			hint: '"Every" is division: (student_id, emnekode) ÷ (emnekode).'
		},
		{
			id: 'ra-gamma',
			title: 'Students per course',
			text: 'For every course in vurdering, find emnekode and the number of students with a grade in it.',
			solution: 'γ[emnekode, count(student_id) → antal](vurdering)',
			hint: 'γ is the grouping operator from extended relational algebra.'
		}
	]
};

/* ------------------------------------------------- tuple calculus --- */

const calculus_symbols: [string, string][] = [
	['∃', 'there exists  (exists)'],
	['∀', 'for all  (forall)'],
	['∧', 'and'],
	['∨', 'or'],
	['¬', 'not'],
	['⇒', 'implies  (=>)'],
	['∈', 'element of  (in)'],
	['≠', 'not equal  (<>)'],
	['≤', 'less or equal  (<=)'],
	['≥', 'greater or equal  (>=)']
];

const trc: Language = {
	id: 'trc',
	name: 'Tuple relational calculus',
	short: 'Tuple calculus',
	intro: 'Write { result | formula }. Variables range over whole tuples: emne(t) says that t is a row of emne, and t.emnekode is one of its values.',
	symbols: calculus_symbols,
	help: [
		['{ t | emne(t) ∧ t.studiepoeng = 5 }', 'whole tuples of emne'],
		['{ t.emnekode, t.emnetittel | emne(t) ∧ … }', 'only some attributes'],
		['∃a ∈ emneansvar (a.emnekode = t.emnekode)', 'or ∃a (emneansvar(a) ∧ …)'],
		['∀a ∈ emneansvar (a.tilsett_id = 1 ⇒ …)', 'for all: usually with ⇒'],
		['¬∃a ∈ emneansvar (…)', 'there is no such tuple'],
		['t.epost is null', 'test for null']
	],
	example: '{ t | emne(t) }',
	tasks: [
		{
			id: 'trc-var10',
			title: 'Spring courses',
			text: "Find emnekode and emnetittel of every course in blokk 'vår' that gives 10 credits.",
			solution: "{ e.emnekode, e.emnetittel | emne(e) ∧ e.blokk = 'vår' ∧ e.studiepoeng = 10 }"
		},
		{
			id: 'trc-null',
			title: 'Missing email',
			text: 'Find førenamn and etternamn of staff members without an email address.',
			solution: '{ t.førenamn, t.etternamn | tilsett(t) ∧ t.epost is null }'
		},
		{
			id: 'trc-inf230',
			title: 'Responsible for INF230',
			text: 'Find førenamn and etternamn of everyone who has been responsible for INF230.',
			solution: "{ t.førenamn, t.etternamn | tilsett(t) ∧ ∃a ∈ emneansvar (a.tilsett_id = t.tilsett_id ∧ a.emnekode = 'INF230') }",
			hint: 'The ∃ links t to a row of emneansvar, like a join.'
		},
		{
			id: 'trc-no-resp',
			title: 'Courses nobody is responsible for',
			text: 'Find the emnekode of every course that has never had anyone responsible.',
			solution: '{ e.emnekode | emne(e) ∧ ¬∃a ∈ emneansvar (a.emnekode = e.emnekode) }'
		},
		{
			id: 'trc-grade-a',
			title: 'Students with an A',
			text: 'Find førenamn and etternamn of every student who got an A in at least one course.',
			solution: "{ s.førenamn, s.etternamn | student(s) ∧ ∃v ∈ vurdering (v.student_id = s.student_id ∧ v.karakter = 'A') }"
		},
		{
			id: 'trc-pairs',
			title: 'Colleagues',
			text: 'Find pairs of tilsett_id (a, b) of staff members who work at the same department, with a < b.',
			solution: '{ a.tilsett_id, b.tilsett_id | tilsett(a) ∧ tilsett(b) ∧ a.institutt = b.institutt ∧ a.tilsett_id < b.tilsett_id }',
			hint: 'Two tuple variables over the same relation.'
		},
		{
			id: 'trc-division',
			title: 'All of Kari\'s courses',
			text: 'Find the førenamn of every student who has a grade in every course that tilsett_id 1 has been responsible for.',
			solution:
				'{ s.førenamn | student(s) ∧ ∀a ∈ emneansvar (a.tilsett_id = 1 ⇒ ∃v ∈ vurdering (v.student_id = s.student_id ∧ v.emnekode = a.emnekode)) }',
			hint: 'For every emneansvar row of person 1, there is a matching vurdering row.'
		}
	]
};

/* ------------------------------------------------ domain calculus --- */

const drc: Language = {
	id: 'drc',
	name: 'Domain relational calculus',
	short: 'Domain calculus',
	intro:
		'Write { variables | formula }. Variables hold single values, and an atom lists one variable or constant per attribute in schema order: emne(k, t, b, p). Use _ for a value you do not need.',
	symbols: calculus_symbols,
	help: [
		["{ k, t | ∃b, p (emne(k, t, b, p) ∧ p = 5) }", 'arguments follow the column order of the table'],
		["{ k | emne(k, _, 'vår', 10) }", 'constants and _ are allowed inside atoms'],
		["∃y, i (emneansvar(k, y, i))", 'a shared variable works like a join'],
		['¬∃y, i (emneansvar(k, y, i))', 'there is no such row'],
		['∀k (∃y emneansvar(k, y, 1) ⇒ …)', 'for all: usually with ⇒']
	],
	example: '{ k, t | ∃b, p (emne(k, t, b, p)) }',
	tasks: [
		{
			id: 'drc-var10',
			title: 'Spring courses',
			text: "Find emnekode and emnetittel of every course in blokk 'vår' that gives 10 credits.",
			solution: "{ k, t | ∃b, p (emne(k, t, b, p) ∧ b = 'vår' ∧ p = 10) }",
			hint: "{ k, t | emne(k, t, 'vår', 10) } also works."
		},
		{
			id: 'drc-null',
			title: 'Missing email',
			text: 'Find førenamn and etternamn of staff members without an email address.',
			solution: '{ f, e | ∃i, m, s, inst (tilsett(i, e, f, m, s, inst) ∧ m is null) }',
			hint: 'tilsett(tilsett_id, etternamn, førenamn, epost, stillingsnemning, institutt). Putting null directly in the atom does not work, since null = null is unknown.'
		},
		{
			id: 'drc-inf230',
			title: 'Responsible for INF230',
			text: 'Find førenamn and etternamn of everyone who has been responsible for INF230.',
			solution: "{ f, e | ∃i (tilsett(i, e, f, _, _, _) ∧ ∃y emneansvar('INF230', y, i)) }",
			hint: 'The variable i appears in both atoms, which joins them.'
		},
		{
			id: 'drc-no-resp',
			title: 'Courses nobody is responsible for',
			text: 'Find the emnekode of every course that has never had anyone responsible.',
			solution: '{ k | ∃t, b, p (emne(k, t, b, p)) ∧ ¬∃y, i (emneansvar(k, y, i)) }'
		},
		{
			id: 'drc-grade-a',
			title: 'Students with an A',
			text: 'Find førenamn and etternamn of every student who got an A in at least one course.',
			solution: "{ f, e | ∃i, p (student(i, e, f, p) ∧ ∃k, y vurdering(i, k, y, 'A')) }"
		},
		{
			id: 'drc-division',
			title: 'All of Kari\'s courses',
			text: 'Find the førenamn of every student who has a grade in every course that tilsett_id 1 has been responsible for.',
			solution: '{ f | ∃i, e, p (student(i, e, f, p) ∧ ∀k (∃y emneansvar(k, y, 1) ⇒ ∃y2, c vurdering(i, k, y2, c))) }'
		}
	]
};

/* ---------------------------------------------------------- SPARQL --- */

const sparql: Language = {
	id: 'sparql',
	name: 'SPARQL',
	short: 'SPARQL',
	intro:
		'Queries run against the same data as a knowledge graph (see the Turtle under Data). The prefixes uni:, ex:, rdf:, rdfs: and xsd: are already declared. Updates run on a fresh copy each time.',
	help: [
		['SELECT ?x ?y WHERE { ?x uni:p ?y . }', 'triple patterns; ; repeats the subject, , repeats subject and predicate'],
		['?e a uni:Emne', 'a means rdf:type'],
		['FILTER(lang(?t) = "nn")', 'filter on values; titles have @nn and @en versions'],
		['OPTIONAL { … }', 'keep the row even if the pattern has no match'],
		['FILTER NOT EXISTS { … }', 'negation'],
		['[ uni:karakter "A" ]', 'blank node: some result with grade A'],
		['GROUP BY ?x  … (COUNT(?y) AS ?n)', 'aggregation; ORDER BY DESC(?n)'],
		['ASK / CONSTRUCT / INSERT DATA / DELETE … INSERT … WHERE', 'other query forms and SPARQL Update']
	],
	example: 'SELECT ?emne ?kode WHERE {\n  ?emne a uni:Emne ;\n        uni:emnekode ?kode .\n}',
	tasks: [
		{
			id: 'sparql-var10',
			title: 'Spring courses',
			text: 'Find the code and the Norwegian (@nn) title of every course in blokk "vår" that gives 10 credits.',
			solution:
				'SELECT ?kode ?tittel WHERE {\n  ?e a uni:Emne ;\n     uni:emnekode ?kode ;\n     uni:tittel ?tittel ;\n     uni:blokk "vår" ;\n     uni:studiepoeng 10 .\n  FILTER(lang(?tittel) = "nn")\n}',
			hint: 'Every course has two titles, so without a filter on the language you get two rows per course.'
		},
		{
			id: 'sparql-inf230',
			title: 'Responsible for INF230',
			text: 'Find the first and last name (uni:førenamn, uni:etternamn) of everyone responsible for ex:INF230.',
			solution: 'SELECT ?fornamn ?etternamn WHERE {\n  ex:INF230 uni:ansvarleg ?t .\n  ?t uni:førenamn ?fornamn ;\n     uni:etternamn ?etternamn .\n}'
		},
		{
			id: 'sparql-optional',
			title: 'Staff with email if any',
			text: 'List the last name of every staff member (uni:Tilsett) together with their email. Staff without an email must still be listed.',
			solution: 'SELECT ?etternamn ?epost WHERE {\n  ?t a uni:Tilsett ;\n     uni:etternamn ?etternamn .\n  OPTIONAL { ?t uni:epost ?epost }\n}',
			hint: 'A plain triple pattern drops staff without uni:epost. Wrap it in OPTIONAL.'
		},
		{
			id: 'sparql-not-exists',
			title: 'Courses nobody is responsible for',
			text: 'Find the course code of every course that has no uni:ansvarleg.',
			solution: 'SELECT ?kode WHERE {\n  ?e a uni:Emne ;\n     uni:emnekode ?kode .\n  FILTER NOT EXISTS { ?e uni:ansvarleg ?t }\n}'
		},
		{
			id: 'sparql-blank',
			title: 'Students with an A',
			text: 'Find the first name of every student who got an A in at least one course. Each name once.',
			solution: 'SELECT DISTINCT ?fornamn WHERE {\n  ?s a uni:Student ;\n     uni:førenamn ?fornamn ;\n     uni:resultat [ uni:karakter "A" ] .\n}',
			hint: 'Grades are blank nodes: ?s uni:resultat ?r . ?r uni:karakter "A" .'
		},
		{
			id: 'sparql-group',
			title: 'Students per course',
			text: 'For each course code, count the students with a result in it. Sort by the count, highest first, and then by course code.',
			solution:
				'SELECT ?kode (COUNT(?s) AS ?antal) WHERE {\n  ?s uni:resultat ?r .\n  ?r uni:emne ?e .\n  ?e uni:emnekode ?kode .\n}\nGROUP BY ?kode\nORDER BY DESC(?antal) ?kode',
			ordered: true
		},
		{
			id: 'sparql-join',
			title: 'Kari\'s courses in English',
			text: 'Find the English (@en) title of every course that Kari Haugen is responsible for. Find her by name, not by IRI.',
			solution:
				'SELECT ?tittel WHERE {\n  ?t uni:førenamn "Kari" ;\n     uni:etternamn "Haugen" .\n  ?e uni:ansvarleg ?t ;\n     uni:tittel ?tittel .\n  FILTER(lang(?tittel) = "en")\n}'
		},
		{
			id: 'sparql-ask',
			title: 'ASK',
			text: 'Write an ASK query that checks whether any student got an F in ex:INF101.',
			solution: 'ASK {\n  ?s uni:resultat [ uni:emne ex:INF101 ;\n                   uni:karakter "F" ] .\n}'
		},
		{
			id: 'sparql-construct',
			title: 'CONSTRUCT the inverse',
			text: 'Build a new graph with one triple  ?person uni:ansvarFor ?emne  for every uni:ansvarleg triple in the data.',
			solution: 'CONSTRUCT { ?t uni:ansvarFor ?e }\nWHERE { ?e uni:ansvarleg ?t }'
		},
		{
			id: 'sparql-insert',
			title: 'INSERT DATA',
			text: 'Add the course ex:INF231 of type uni:Emne, with code "INF231", Norwegian title "Avanserte databasar", 10 credits, and ex:t1 as responsible.',
			solution:
				'INSERT DATA {\n  ex:INF231 a uni:Emne ;\n    uni:emnekode "INF231" ;\n    uni:tittel "Avanserte databasar"@nn ;\n    uni:studiepoeng 10 ;\n    uni:ansvarleg ex:t1 .\n}',
			checks: [
				{ ask: 'ASK { ex:INF231 a uni:Emne ; uni:emnekode "INF231" }', says: 'ex:INF231 is a uni:Emne with uni:emnekode "INF231"' },
				{ ask: 'ASK { ex:INF231 uni:tittel "Avanserte databasar"@nn }', says: 'it has the title "Avanserte databasar"@nn' },
				{ ask: 'ASK { ex:INF231 uni:studiepoeng 10 }', says: 'it has uni:studiepoeng 10 (a number, not a string)' },
				{ ask: 'ASK { ex:INF231 uni:ansvarleg ex:t1 }', says: 'ex:t1 is uni:ansvarleg' }
			]
		},
		{
			id: 'sparql-modify',
			title: 'DELETE … INSERT … WHERE',
			text: 'INF250 moves from the autumn to the spring: replace its uni:blokk "haust" with "vår". Find the course by its code, and leave every other course unchanged.',
			solution:
				'DELETE { ?e uni:blokk "haust" }\nINSERT { ?e uni:blokk "vår" }\nWHERE  { ?e uni:emnekode "INF250" ;\n           uni:blokk "haust" }',
			checks: [
				{ ask: 'ASK { ex:INF250 uni:blokk "vår" }', says: 'ex:INF250 has uni:blokk "vår"' },
				{ ask: 'ASK { FILTER NOT EXISTS { ex:INF250 uni:blokk "haust" } }', says: 'the old value "haust" is gone' },
				{ ask: 'ASK { ex:INF230 uni:blokk "haust" . ex:MAT111 uni:blokk "haust" }', says: 'other autumn courses still have "haust"' }
			]
		}
	]
};

/* ---------------------------------------------------------- Turtle --- */

const turtle: Language = {
	id: 'turtle',
	name: 'Turtle (.ttl)',
	short: 'Turtle',
	intro:
		'Write RDF triples in Turtle. Your text is parsed into an empty graph (uni:, ex:, rdf:, rdfs: and xsd: are predeclared) and checked with ASK queries.',
	help: [
		['ex:a uni:p ex:b .', 'one triple: subject predicate object, ending with .'],
		['ex:a uni:p 1 ; uni:q 2 .', '; repeats the subject'],
		['ex:a uni:p "x", "y" .', ', repeats subject and predicate'],
		['ex:a a uni:Emne .', 'a is short for rdf:type'],
		['"tekst"@nn  "2026-01-05"^^xsd:date  10', 'language tag, typed literal, integer'],
		['ex:a uni:p [ uni:q 1 ; uni:r 2 ] .', 'blank node with its own properties']
	],
	example: 'ex:INF231 a uni:Emne ;\n    uni:emnekode "INF231" .',
	tasks: [
		{
			id: 'ttl-course',
			title: 'Describe a course',
			text: 'Describe ex:INF231: it is a uni:Emne with uni:emnekode "INF231", Norwegian title (uni:tittel) "Avanserte databasar", uni:blokk "vår" and 10 uni:studiepoeng. Use ; so the subject is written only once.',
			solution:
				'ex:INF231 a uni:Emne ;\n    uni:emnekode "INF231" ;\n    uni:tittel "Avanserte databasar"@nn ;\n    uni:blokk "vår" ;\n    uni:studiepoeng 10 .',
			checks: [
				{ ask: 'ASK { ex:INF231 a uni:Emne }', says: 'ex:INF231 has rdf:type uni:Emne' },
				{ ask: 'ASK { ex:INF231 uni:emnekode "INF231" }', says: 'uni:emnekode is the string "INF231"' },
				{ ask: 'ASK { ex:INF231 uni:tittel "Avanserte databasar"@nn }', says: 'the title has the language tag @nn' },
				{ ask: 'ASK { ex:INF231 uni:blokk "vår" }', says: 'uni:blokk is "vår"' },
				{ ask: 'ASK { ex:INF231 uni:studiepoeng ?p FILTER(datatype(?p) = xsd:integer && ?p = 10) }', says: 'uni:studiepoeng is the integer 10 (write 10, not "10")' }
			]
		},
		{
			id: 'ttl-staff',
			title: 'Two values, one IRI',
			text: 'Describe the staff member ex:t8: a uni:Tilsett named Per (uni:førenamn) Olsen (uni:etternamn), with the two email addresses per.olsen@uib.no and per@ii.uib.no (use ,), working at the department ex:Informatikk.',
			solution:
				'ex:t8 a uni:Tilsett ;\n    uni:førenamn "Per" ;\n    uni:etternamn "Olsen" ;\n    uni:epost "per.olsen@uib.no", "per@ii.uib.no" ;\n    uni:institutt ex:Informatikk .',
			checks: [
				{ ask: 'ASK { ex:t8 a uni:Tilsett ; uni:førenamn "Per" ; uni:etternamn "Olsen" }', says: 'ex:t8 is a uni:Tilsett called Per Olsen' },
				{ ask: 'ASK { ex:t8 uni:epost "per.olsen@uib.no", "per@ii.uib.no" }', says: 'both email addresses are there' },
				{ ask: 'ASK { ex:t8 uni:institutt ex:Informatikk }', says: 'uni:institutt points to the IRI ex:Informatikk, not a string' }
			]
		},
		{
			id: 'ttl-blank',
			title: 'Blank nodes',
			text: 'Describe the student ex:s107 (a uni:Student, first name "Ida") with two results as blank nodes: INF100 in 2025 with grade "A", and INF230 in 2025 with grade "B". Each result has uni:emne (the course IRI), uni:studieår and uni:karakter.',
			solution:
				'ex:s107 a uni:Student ;\n    uni:førenamn "Ida" ;\n    uni:resultat [ uni:emne ex:INF100 ; uni:studieår 2025 ; uni:karakter "A" ] ,\n                 [ uni:emne ex:INF230 ; uni:studieår 2025 ; uni:karakter "B" ] .',
			checks: [
				{ ask: 'ASK { ex:s107 a uni:Student ; uni:førenamn "Ida" }', says: 'ex:s107 is a uni:Student called Ida' },
				{
					ask: 'ASK { ex:s107 uni:resultat ?r . ?r uni:emne ex:INF100 ; uni:studieår 2025 ; uni:karakter "A" . FILTER(isBlank(?r)) }',
					says: 'a blank node result for ex:INF100, 2025, "A"'
				},
				{
					ask: 'ASK { ex:s107 uni:resultat ?r . ?r uni:emne ex:INF230 ; uni:studieår 2025 ; uni:karakter "B" . FILTER(isBlank(?r)) }',
					says: 'a blank node result for ex:INF230, 2025, "B"'
				},
				{
					ask: 'ASK { FILTER NOT EXISTS { ex:s107 uni:resultat ?r . ?r uni:karakter "A", "B" } }',
					says: 'the two results are separate blank nodes, not one node with both grades'
				}
			]
		},
		{
			id: 'ttl-literals',
			title: 'Literals',
			text: 'Give ex:INF231 the rdfs:label "Avanserte databasar" in Norwegian (nn) and "Advanced databases" in English (en), and a uni:startdato of 5 January 2026 as an xsd:date.',
			solution: 'ex:INF231 rdfs:label "Avanserte databasar"@nn, "Advanced databases"@en ;\n    uni:startdato "2026-01-05"^^xsd:date .',
			checks: [
				{ ask: 'ASK { ex:INF231 rdfs:label "Avanserte databasar"@nn }', says: 'Norwegian label with @nn' },
				{ ask: 'ASK { ex:INF231 rdfs:label "Advanced databases"@en }', says: 'English label with @en' },
				{ ask: 'ASK { ex:INF231 uni:startdato "2026-01-05"^^xsd:date }', says: 'uni:startdato is "2026-01-05"^^xsd:date' }
			]
		}
	]
};

export const languages: Language[] = [sql, ra, trc, drc, sparql, turtle];
