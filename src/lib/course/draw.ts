// Small SVG helpers for circuit diagrams and curves.
// Circuit coordinates are grid units (1 unit = 20 px), with y pointing down.

const U = 20;

function escape_xml(s: string) {
    return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/** Turns "V_in" or "V_{out}" into text with a real subscript */
function label_text(s: string) {
    return escape_xml(s).replace(
        /_(?:\{([^}]+)\}|([A-Za-z0-9]+|[+−]))/g,
        (_, braced, plain) => `<tspan class="sub" dy="4">${braced ?? plain}</tspan><tspan dy="-4">\u200b</tspan>`
    );
}

type Anchor = "start" | "middle" | "end";
/** Which side of the component its label goes on */
type Side = "l" | "r" | "t" | "b";

function text(px: number, py: number, s: string, anchor: Anchor = "middle") {
    return `<text x="${px}" y="${py}" text-anchor="${anchor}">${label_text(s)}</text>`;
}

function place_label(px: number, py: number, s: string, side: Side, gap: number) {
    if (side === "l") return text(px - gap, py + 5, s, "end");
    if (side === "r") return text(px + gap, py + 5, s, "start");
    if (side === "t") return text(px, py - gap, s);
    return text(px, py + gap + 11, s);
}

/** Draws a two-terminal component with leads: `body` is centred on the origin, along the x axis */
function two_terminal(
    x1: number, y1: number, x2: number, y2: number,
    half: number, body: string, label: string, side: Side | undefined, gap: number, upright = ""
) {
    const [ax, ay, bx, by] = [x1 * U, y1 * U, x2 * U, y2 * U];
    const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
    const length = Math.hypot(bx - ax, by - ay);
    const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    const vertical = Math.abs(by - ay) > Math.abs(bx - ax);
    return (
        `<g transform="translate(${mx} ${my}) rotate(${angle})">` +
        `<path d="M${-length / 2} 0H${-half}M${half} 0H${length / 2}"/>${body}</g>` +
        (upright ? `<g transform="translate(${mx} ${my})">${upright}</g>` : "") +
        (label ? place_label(mx, my, label, side ?? (vertical ? "r" : "t"), gap) : "")
    );
}

export const R = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 20, `<rect x="-20" y="-7" width="40" height="14"/>`, label, side, 14);

export const C = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 4, `<path d="M-4 -13V13M4 -13V13"/>`, label, side, 19);

export const L = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 20, `<path d="M-20 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0"/>`, label, side, 14);

/** Diode, conducts from point 1 to point 2 */
export const D = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 8, `<path class="solid" d="M-8 -9L8 0L-8 9Z"/><path d="M8 -9V9"/>`, label, side, 16);

export const LED = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 8,
        `<path class="solid" d="M-8 -9L8 0L-8 9Z"/><path d="M8 -9V9M0 -12L6 -20M6 -20l-5 2M6 -20l0 5M8 -12L14 -20M14 -20l-5 2M14 -20l0 5"/>`,
        label, side, 26);

/** Zener diode, forward direction from point 1 to point 2 */
export const Z = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 8, `<path class="solid" d="M-8 -9L8 0L-8 9Z"/><path d="M3 -12L8 -9V9L13 12"/>`, label, side, 18);

/** DC voltage source, plus pole at point 1 */
export function V(x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const [dx, dy] = [((x2 - x1) / length) * 7, ((y2 - y1) / length) * 7];
    const signs =
        `<path d="M${-dx - 4} ${-dy}h8M${-dx} ${-dy - 4}v8M${dx - 4} ${dy}h8"/>`;
    return two_terminal(x1, y1, x2, y2, 16, `<circle r="16"/>`, label, side, 21, signs);
}

export const AC = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 16, `<circle r="16"/>`, label, side, 21, `<path d="M-9 0q4.5 -11 9 0t9 0"/>`);

/** Current source, drives current from point 1 to point 2 */
export const I = (x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) =>
    two_terminal(x1, y1, x2, y2, 16, `<circle r="16"/><path d="M-9 0H9M3 -5L9 0L3 5"/>`, label, side, 21);

/** Wire through any number of points: W(x1, y1, x2, y2, ...) */
export function W(...p: number[]) {
    let d = "";
    for (let i = 0; i < p.length; i += 2) d += `${i ? "L" : "M"}${p[i] * U} ${p[i + 1] * U}`;
    return `<path d="${d}"/>`;
}

export const dot = (x: number, y: number) => `<circle class="fill" cx="${x * U}" cy="${y * U}" r="3"/>`;

export const gnd = (x: number, y: number) =>
    `<path d="M${x * U} ${y * U}v8m-10 0h20m-16 4h12m-8 4h4"/>`;

/** Open terminal with a label */
export const term = (x: number, y: number, label = "", side: Side = "r") =>
    `<circle class="open" cx="${x * U}" cy="${y * U}" r="3.5"/>` + (label ? place_label(x * U, y * U, label, side, side === "t" ? 12 : 9) : "");

export const txt = (x: number, y: number, s: string, anchor: Anchor = "middle") => text(x * U, y * U + 5, s, anchor);

/** Current arrow */
export function arrow(x1: number, y1: number, x2: number, y2: number, label = "", side?: Side) {
    const [dx, dy] = [(x2 - x1) * U, (y2 - y1) * U];
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const s = side ?? (Math.abs(dy) > Math.abs(dx) ? "r" : "t");
    return (
        `<g class="accent"><path d="M${x1 * U} ${y1 * U}L${x2 * U} ${y2 * U}"/>` +
        `<path d="M-6 -4L0 0L-6 4" transform="translate(${x2 * U} ${y2 * U}) rotate(${angle})"/></g>` +
        (label ? place_label(((x1 + x2) / 2) * U, ((y1 + y2) / 2) * U, label, s, 7) : "")
    );
}

/** Op-amp: inputs at (x, y-1) and (x, y+1), output at (x+4, y). The minus input is on top unless plus_top. */
export function opamp(x: number, y: number, plus_top = false) {
    const [px, py] = [x * U, y * U];
    const plus = plus_top ? py - U : py + U;
    const minus = plus_top ? py + U : py - U;
    return (
        `<path d="M${px} ${py - 2 * U}V${py + 2 * U}L${px + 4 * U} ${py}Z"/>` +
        `<path d="M${px + 6} ${plus}h8M${px + 10} ${plus - 4}v8M${px + 6} ${minus}h8"/>`
    );
}

/** NPN transistor: base at (x, y), collector at (x+2, y-2), emitter at (x+2, y+2) */
export function npn(x: number, y: number, label = "") {
    return (
        `<g transform="translate(${x * U} ${y * U})"><circle cx="26" r="21"/>` +
        `<path d="M0 0H18M18 -12V12M18 -5L40 -20V-40M18 5L40 20V40"/>` +
        `<path class="solid" d="M36 17.3L27 15.5L31 9.5Z"/></g>` +
        (label ? text(x * U + 52, y * U + 5, label, "start") : "")
    );
}

/** N-channel enhancement MOSFET: gate at (x, y), drain at (x+2, y-2), source at (x+2, y+2) */
export function nmos(x: number, y: number, label = "") {
    return (
        `<g transform="translate(${x * U} ${y * U})">` +
        `<path d="M0 0H14M14 -12V12M20 -15V-7M20 -4V4M20 7V15M20 -11H40V-40M20 11H40V40M20 0H40V11"/>` +
        `<path class="solid" d="M21 0L29 -4V4Z"/></g>` +
        (label ? text(x * U + 50, y * U + 5, label, "start") : "")
    );
}

export function box(x: number, y: number, w: number, h: number, label: string) {
    return `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" rx="4"/>` + txt(x + w / 2, y + h / 2, label);
}

/** Wraps drawing parts in an svg of w × h grid units, with a margin so labels at the edge aren't cut off */
export function circuit(w: number, h: number, ...parts: string[]) {
    return `<svg class="circuit" viewBox="${-1.5 * U} ${-U} ${(w + 2) * U} ${(h + 1) * U}" style="max-width:${(w + 2) * U * 1.15}px" role="img">${parts.join("")}</svg>`;
}

export interface Curve {
    f: (x: number) => number;
    /** Range the curve is drawn over, defaults to the whole axis */
    from?: number;
    to?: number;
    label?: string;
    /** Data coordinates of the label */
    at?: [number, number];
    dashed?: boolean;
}

export interface PlotOptions {
    x: [number, number];
    y: [number, number];
    xlabel: string;
    ylabel: string;
    curves: Curve[];
    xticks?: [number, string][];
    yticks?: [number, string][];
    /** Measured points, with optional error bars */
    points?: { x: number; y: number; dy?: number }[];
    /** Histogram bars: from, to, height */
    bars?: [number, number, number][];
    /** Shaded area between a curve and the x axis */
    areas?: { f: (x: number) => number; from: number; to: number }[];
}

/** Line plot of a few functions. Curves are told apart by direct labels and dashes as well as colour. */
export function plot(o: PlotOptions) {
    const [w, h, left, right, top, bottom] = [440, 240, 58, 14, 26, 40];
    const sx = (x: number) => left + ((x - o.x[0]) / (o.x[1] - o.x[0])) * (w - left - right);
    const sy = (y: number) => h - bottom - ((y - o.y[0]) / (o.y[1] - o.y[0])) * (h - top - bottom);
    const n = (v: number) => v.toFixed(1);

    let out = "";
    for (const [v, s] of o.xticks ?? []) {
        out += `<path class="grid" d="M${n(sx(v))} ${top}V${h - bottom}"/>` + text(sx(v), h - bottom + 16, s);
    }
    for (const [v, s] of o.yticks ?? []) {
        out += `<path class="grid" d="M${left} ${n(sy(v))}H${w - right}"/>` + text(left - 7, sy(v) + 4, s, "end");
    }
    for (const [from, to, height] of o.bars ?? []) {
        out += `<rect class="bar" x="${n(sx(from))}" y="${n(sy(height))}" width="${n(sx(to) - sx(from))}" height="${n(sy(0) - sy(height))}"/>`;
    }
    for (const a of o.areas ?? []) {
        let d = `M${n(sx(a.from))} ${n(sy(0))}`;
        for (let k = 0; k <= 200; k++) {
            const x = a.from + ((a.to - a.from) * k) / 200;
            d += `L${n(sx(x))} ${n(sy(a.f(x)))}`;
        }
        out += `<path class="area" d="${d}L${n(sx(a.to))} ${n(sy(0))}Z"/>`;
    }
    const x_axis = o.y[0] < 0 && o.y[1] > 0 ? sy(0) : h - bottom;
    const y_axis = o.x[0] < 0 && o.x[1] > 0 ? sx(0) : left;
    out += `<path class="axis" d="M${left} ${n(x_axis)}H${w - right}M${n(y_axis)} ${top}V${h - bottom}"/>`;
    out += text((left + w - right) / 2, h - 5, o.xlabel) + text(left - 40, 15, o.ylabel, "start");

    o.curves.forEach((c, i) => {
        const from = c.from ?? o.x[0];
        const to = c.to ?? o.x[1];
        let d = "";
        let pen_up = true;
        for (let k = 0; k <= 1000; k++) {
            const x = from + ((to - from) * k) / 1000;
            const y = c.f(x);
            if (!Number.isFinite(y) || y < o.y[0] - 1e-9 || y > o.y[1] + 1e-9) {
                pen_up = true;
                continue;
            }
            d += `${pen_up ? "M" : "L"}${n(sx(x))} ${n(sy(y))}`;
            pen_up = false;
        }
        out += `<path class="curve c${i}${c.dashed ? " dashed" : ""}" d="${d}"/>`;
        if (c.label && c.at) out += text(sx(c.at[0]), sy(c.at[1]), c.label, "start");
    });
    for (const p of o.points ?? []) {
        if (p.dy) {
            const [x, top_y, low_y] = [sx(p.x), sy(p.y + p.dy), sy(p.y - p.dy)].map(n);
            out += `<path class="error" d="M${x} ${top_y}V${low_y}M${sx(p.x) - 4} ${top_y}h8M${sx(p.x) - 4} ${low_y}h8"/>`;
        }
        out += `<circle class="point" cx="${n(sx(p.x))}" cy="${n(sy(p.y))}" r="3.5"/>`;
    }
    return `<svg class="plot" viewBox="0 0 ${w} ${h + 6}" style="max-width:${w * 1.15}px" role="img">${out}</svg>`;
}
