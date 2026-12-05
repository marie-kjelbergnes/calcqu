import type { Value } from './data';
import type { ResultSet } from './relational';

export interface Verdict {
	ok: boolean;
	message: string;
}

function norm(v: Value): string {
	if (v === null) return 'null';
	if (typeof v === 'number') return `n:${v}`;
	// numbers from SPARQL arrive as text
	if (/^-?\d+(\.\d+)?$/.test(v)) return `n:${Number(v)}`;
	return `s:${v}`;
}

function row_key(row: Value[], perm: number[]): string {
	return JSON.stringify(perm.map((i) => norm(row[i])));
}

function* permutations(n: number): Generator<number[]> {
	const a = [...Array(n).keys()];
	if (n > 6) { yield a; return; }
	function* rec(k: number): Generator<number[]> {
		if (k === n) { yield [...a]; return; }
		for (let i = k; i < n; i++) {
			[a[k], a[i]] = [a[i], a[k]];
			yield* rec(k + 1);
			[a[k], a[i]] = [a[i], a[k]];
		}
	}
	yield* rec(0);
}

function counts(keys: string[]): Map<string, number> {
	const m = new Map<string, number>();
	for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1);
	return m;
}

function same_counts(a: Map<string, number>, b: Map<string, number>) {
	if (a.size !== b.size) return false;
	for (const [k, n] of a) if (b.get(k) !== n) return false;
	return true;
}

/**
 * Compares a result with the expected one. Column names are ignored and the
 * columns may come in any order. Rows are compared as a multiset, or as a
 * sequence when `ordered` is set.
 */
export function compare_results(got: ResultSet, want: ResultSet, ordered = false): Verdict {
	if (got.columns.length !== want.columns.length) {
		return {
			ok: false,
			message: `Your result has ${got.columns.length} column${got.columns.length === 1 ? '' : 's'}, the expected result has ${want.columns.length}.`
		};
	}
	const want_keys = want.rows.map((r) => row_key(r, [...want.columns.keys()]));
	const want_counts = counts(want_keys);
	const want_set = new Set(want_keys);
	let same_set = false;
	let wrong_order = false;
	for (const perm of permutations(got.columns.length)) {
		const got_keys = got.rows.map((r) => row_key(r, perm));
		if (same_counts(counts(got_keys), want_counts)) {
			if (!ordered || got_keys.every((k, i) => k === want_keys[i])) return { ok: true, message: 'Correct!' };
			wrong_order = true;
		} else {
			const got_set = new Set(got_keys);
			if (got_set.size === want_set.size && [...got_set].every((k) => want_set.has(k))) same_set = true;
		}
	}
	if (wrong_order) return { ok: false, message: 'The right rows, but in the wrong order.' };
	if (same_set) {
		return { ok: false, message: 'The right rows, but some appear a different number of times. Think about duplicates (distinct).' };
	}
	if (got.rows.length !== want.rows.length) {
		return { ok: false, message: `Your result has ${got.rows.length} row${got.rows.length === 1 ? '' : 's'}, the expected result has ${want.rows.length}.` };
	}
	return { ok: false, message: 'Same number of rows, but the values differ from the expected result.' };
}
