import { ComputeEngine } from "@cortex-js/compute-engine";
import data from "./questions.json";
import lessons from "./lessons.json";
import theory from "./theory.json";
import type { LessonStep } from "$lib/lesson";
import type { Category } from "$lib/mcq";

export interface MathQuestion {
    id: string;
    /** Question text, with inline math in $...$ and display math in $$...$$ */
    text: string;
    /** Correct answer as LaTeX, must evaluate to a number (complex numbers allowed) */
    answer: string;
    /** Optional picture shown with the question, e.g. "/math123/eigen-01.png" (put the file in static/) */
    image?: string;
    imageAlt?: string;
}

export interface MathCategory {
    id: string;
    name: string;
    /** Heading the category is listed under */
    group: string;
    /** Absolute error accepted as correct, e.g. 0.005 for exams that ask for 2 decimals */
    tolerance?: number;
    questions: MathQuestion[];
    /** Optional walkthrough shown before the questions */
    lesson?: LessonStep[];
}

const lesson_by_id = lessons as Record<string, LessonStep[]>;

export const categories = (data.categories as MathCategory[]).map((c) => ({ ...c, lesson: lesson_by_id[c.id] }));

/** Multiple choice theory quizzes, sharing the walkthrough of the topic with the same id (without the prefix) */
export const theory_categories = (theory.categories as Category[]).map((c) => ({
    ...c,
    lesson: lesson_by_id[c.id.replace("math123-teori-", "")]
}));

/** Categories grouped by their heading, in the order the groups first appear */
export const groups = new Map<string, MathCategory[]>();
for (const c of categories) {
    if (!groups.has(c.group)) groups.set(c.group, []);
    groups.get(c.group)!.push(c);
}

// separate engine, so variables assigned elsewhere on the site don't leak into grading
const ce = new ComputeEngine();

function to_complex(latex: string): [number, number] | null {
    const value = ce.parse(latex).N();
    if (value.unknowns.length !== 0) return null;
    const re = value.re;
    const im = value.im ?? 0;
    if (!Number.isFinite(re) || !Number.isFinite(im)) return null;
    return [re, im];
}

export type Verdict = "correct" | "close" | "wrong" | "invalid";

/** Compares the numeric values of the input and the answer, so that e.g. \frac{1}{2} and 0.5 are equal */
export function grade(input: string, answer: string, tolerance = 0): Verdict {
    const given = to_complex(input);
    const expected = to_complex(answer);
    if (!given || !expected) return "invalid";
    const distance = Math.hypot(given[0] - expected[0], given[1] - expected[1]);
    const scale = Math.max(1, Math.hypot(expected[0], expected[1]));
    if (distance <= tolerance + 1e-9 * scale) return "correct";
    if (distance <= 1e-3 * scale) return "close";
    return "wrong";
}

export { render_text } from "$lib/common";

export type Status = "correct" | "wrong" | "revealed";

export interface Result {
    status: Status;
    attempts: number;
}

/** Result per question id */
export type Results = Record<string, Result>;

const STORAGE_KEY = "calcqu-math123-results";

export function loadResults(): Results {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    } catch {
        return {};
    }
}

export function saveResults(results: Results) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
    } catch {
        // storage unavailable, results only live for this session
    }
}
