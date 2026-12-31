/**
 * All text fields support $inline$ and $$display$$ math, **bold** and `code`.
 * Write them with String.raw so LaTeX backslashes don't have to be doubled.
 */

interface QuestionBase {
    /** Unique across the whole subject, results are stored under this id */
    id: string;
    text: string;
    /** SVG from draw.ts */
    figure?: string;
    /** Shown once the question is solved or the answer is revealed */
    solution: string;
}

export interface ChoiceQuestion extends QuestionBase {
    /** The FIRST option is the correct one. They are shuffled when shown. */
    options: string[];
    /** Optional explanation of why each option is wrong, same order as options (leave index 0 empty) */
    why?: string[];
}

/** A wrong answer that comes from a typical slip, and what to tell the student about it */
export interface Trap {
    value: number;
    hint: string;
}

export interface NumberQuestion extends QuestionBase {
    /** Expected number, in the given unit */
    answer: number;
    /** Unit the answer is asked in, e.g. "mA". Empty for plain numbers. */
    unit: string;
    /** Relative tolerance, 2 % if left out */
    tolerance?: number;
    hint?: string;
    traps?: Trap[];
}

export type Question = ChoiceQuestion | NumberQuestion;

export type Block =
    /** Paragraphs separated by blank lines. Lines starting with "- " or "1. " become lists. */
    | string
    | { figure: string; caption: string }
    /** Formula and what it is for */
    | { formulas: [latex: string, meaning: string][] }
    | { example: string; steps: string[] }
    | { trap: string }
    | { idea: string }
    /** Question inside the walkthrough */
    | { check: Question }
    /** First row is the heading */
    | { table: string[][]; caption?: string };

export interface Section {
    title: string;
    blocks: Block[];
}

export interface Quiz {
    id: string;
    name: string;
    description: string;
    questions: Question[];
}

export interface Chapter {
    /** Used in the url, e.g. "dc" in /fys235#dc */
    id: string;
    name: string;
    summary: string;
    sections: Section[];
    quizzes: Quiz[];
}

export interface Course {
    /** e.g. "FYS235" */
    code: string;
    name: string;
    /** Extra text on the front page of the course */
    about?: string;
    /** localStorage key the results are saved under */
    storage_key: string;
    course_page: string;
    chapters: Chapter[];
}
