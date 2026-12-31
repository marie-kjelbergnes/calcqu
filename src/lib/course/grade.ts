import type { NumberQuestion } from "./types";

const PREFIXES: Record<string, number> = {
    p: 1e-12, n: 1e-9, u: 1e-6, "µ": 1e-6, "μ": 1e-6, m: 1e-3, c: 1e-2, k: 1e3, K: 1e3, M: 1e6, G: 1e9
};

/** Units that can take a prefix. Everything else (%, dB, cm^-3, ...) has to match exactly. */
const BASES = ["V", "A", "Ω", "F", "Hz", "H", "W", "S", "s", "J", "C", "rad/s", "V/s", "m", "g", "N"];

function normalize_unit(unit: string) {
    return unit
        .replace(/\s+/g, "")
        .replace(/ohms?$/i, "Ω")
        .replaceAll("\u2126", "Ω")
        .replace(/hz$/i, "Hz")
        .replaceAll("⁻³", "^-3")
        .replaceAll("³", "^3")
        .replaceAll("²", "^2");
}

/** Splits "mA" into [1e-3, "A"] */
function split_unit(unit: string): [number, string] | null {
    if (unit === "") return [1, ""];
    if (BASES.includes(unit)) return [1, unit];
    const factor = PREFIXES[unit[0]];
    const rest = unit.slice(1);
    if (factor && (rest === "" || BASES.includes(rest))) return [factor, rest];
    return null;
}

/**
 * Reads what the student typed as a number in the unit of the question.
 * Accepts "2.5", "2,5", "5/2", "2.5e-3", "2.5*10^-3", "2.5 mA" and "2500 µA".
 */
export function parse_number(input: string, unit: string): number | null {
    const cleaned = input
        .trim()
        .replaceAll("−", "-")
        .replaceAll(",", ".")
        .replace(/\s*[*×·x]\s*10\s*(?:\^|\*\*)\s*\(?\s*([+-]?\d+)\s*\)?/i, "e$1")
        .replace(/^([+-]?)10\s*(?:\^|\*\*)\s*\(?\s*([+-]?\d+)\s*\)?/, "$11e$2");
    const match = cleaned.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?:\s*\/\s*(\d+\.?\d*))?\s*(.*)$/i);
    if (!match) return null;

    const value = Number(match[1]) / (match[2] ? Number(match[2]) : 1);
    if (!Number.isFinite(value)) return null;

    const given = normalize_unit(match[3]);
    const wanted = normalize_unit(unit);
    if (given === "" || given === wanted) return value;

    const w = split_unit(wanted);
    // "5 m" means milli when the question is in mA, but metre when it is in cm
    const g = given in PREFIXES && w?.[1] !== given ? ([PREFIXES[given], ""] as const) : split_unit(given);
    if (!g || !w) return null;
    // a lone prefix ("2.2k") counts as prefix + the base unit of the question
    if (g[1] !== w[1] && g[1] !== "") return null;
    return (value * g[0]) / w[0];
}

export type Grade =
    | { verdict: "correct" }
    | { verdict: "wrong"; message: string }
    /** Not counted as an attempt */
    | { verdict: "invalid"; message: string };

function near(a: number, b: number, tolerance: number) {
    return Math.abs(a - b) <= Math.max(Math.abs(b) * tolerance, 1e-15);
}

export function grade_number(input: string, q: NumberQuestion): Grade {
    const value = parse_number(input, q.unit);
    if (value === null) {
        return {
            verdict: "invalid",
            message: q.unit
                ? `Couldn't read that as a number in ${q.unit}. Write for example 2.5, 5/2 or 2.5e-3.`
                : "Couldn't read that as a number. Write for example 2.5, 5/2 or 2.5e-3."
        };
    }

    const tolerance = q.tolerance ?? 0.02;
    if (near(value, q.answer, tolerance)) return { verdict: "correct" };

    for (const trap of q.traps ?? []) {
        if (near(value, trap.value, Math.min(tolerance, 0.02))) return { verdict: "wrong", message: trap.hint };
    }
    if (q.answer !== 0 && near(-value, q.answer, tolerance)) {
        return { verdict: "wrong", message: "Right size, wrong sign. Check the directions, and the order you subtract in." };
    }
    if (q.answer !== 0 && value / q.answer > 0) {
        const power = Math.round(Math.log10(value / q.answer));
        if (power !== 0 && near(value / 10 ** power, q.answer, tolerance)) {
            return {
                verdict: "wrong",
                message: `Right digits, but off by a factor of 10^${power}. Check your prefixes${q.unit ? `, the answer is asked in ${q.unit}` : ""}.`
            };
        }
    }
    if (near(value, q.answer, tolerance * 4)) {
        return { verdict: "wrong", message: "Very close. You have probably rounded too early, so keep more digits in the intermediate steps." };
    }
    return { verdict: "wrong", message: "Not quite. Check the method and the units, then try again." };
}
