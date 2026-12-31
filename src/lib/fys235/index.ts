import { render_text } from "$lib/common";
import type { Chapter, Question } from "./types";
import units from "./chapters/units";
import dc from "./chapters/dc";
import analysis from "./chapters/analysis";
import transients from "./chapters/transients";
import ac from "./chapters/ac";
import semiconductors from "./chapters/semiconductors";
import diodes from "./chapters/diodes";
import bjt from "./chapters/bjt";
import fet from "./chapters/fet";
import opamps from "./chapters/opamps";
import applications from "./chapters/applications";
import lab from "./chapters/lab";
import exam from "./chapters/exam";

export * from "./types";
export * from "./grade";

export const chapters: Chapter[] = [
    units, dc, analysis, transients, ac, semiconductors, diodes, bjt, fet, opamps, applications, lab, exam
];

/** Inline formatting: math, **bold**, `code`, and sub/superscripts outside math (V_CE, 10^-3) */
export function render_inline(text: string) {
    // marked before rendering, so underscores inside math are left alone
    const marked = text
        .split(/(\$[^$]+\$)/g)
        .map((part) => part.startsWith("$") ? part : part
            .replace(/([A-Za-zθ])_([A-Za-z0-9]+)/g, "$1\u0001$2\u0002")
            .replace(/\^(-?\d+)/g, "\u0003$1\u0004"))
        .join("");
    return render_text(marked)
        .replaceAll("\u0001", "<sub>").replaceAll("\u0002", "</sub>")
        .replaceAll("\u0003", "<sup>").replaceAll("\u0004", "</sup>")
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
}

/** Paragraphs and lists, separated by blank lines */
export function render_blocks(text: string) {
    return text
        .trim()
        .split(/\n\s*\n/)
        .map((block) => {
            const lines = block.split("\n").map((l) => l.trim());
            for (const [marker, tag] of [[/^- /, "ul"], [/^\d+\. /, "ol"]] as const) {
                if (lines.every((l) => marker.test(l))) {
                    const items = lines.map((l) => `<li>${render_inline(l.replace(marker, ""))}</li>`);
                    return `<${tag}>${items.join("")}</${tag}>`;
                }
            }
            // a div, since display math isn't allowed inside <p>
            return `<div class="paragraph">${render_inline(lines.join(" "))}</div>`;
        })
        .join("");
}

/** Order the options are shown in. Fixed per question, so it doesn't change between visits. */
export function option_order(question: Question): number[] {
    if (!("options" in question)) return [];
    let seed = 2166136261;
    for (const c of question.id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0;
    const order = question.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const j = Math.floor((seed / 2 ** 32) * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
}

/**
 * correct: right on the first try. fixed: right after at least one mistake.
 * wrong: tried, not solved yet. revealed: looked at the solution before solving it.
 */
export type Status = "correct" | "fixed" | "wrong" | "revealed";

export type Results = Record<string, Status>;

const STORAGE_KEY = "calcqu-fys235-results";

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
