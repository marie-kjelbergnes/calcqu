import type { Chapter } from "$lib/course/types";
import { AC, arrow, C, circuit, D, dot, gnd, LED, plot, R, term, txt, V, W, Z } from "$lib/course/draw";

const r = String.raw;

const symbol = circuit(12, 4, D(2, 2, 10, 2), txt(2, 3.2, "anode (P)"), txt(10, 3.2, "cathode (N)"), arrow(4.7, 0.8, 7.3, 0.8, "I"));

const series = circuit(14, 8,
    V(2, 2, 2, 6, "V_S", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 7, 1, "R"), D(7, 1, 11, 1, "D"), W(11, 1, 11, 7, 2, 7, 2, 6), arrow(9.7, 7, 8.3, 7, "I")
);
const led = circuit(14, 8,
    V(2, 2, 2, 6, "V_S", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "R"), W(8, 1, 10, 1), LED(10, 1, 10, 7, "V_F = 2 V", "l"), W(10, 7, 2, 7, 2, 6)
);
const half_wave = circuit(14, 8,
    AC(2, 2, 2, 6, "V_in", "l"), W(2, 2, 2, 1, 3, 1), D(3, 1, 8, 1, "D"), W(8, 1, 12, 1), R(9.5, 1, 9.5, 7, "R_L"), W(12, 7, 2, 7, 2, 6), term(12, 1, "+"), term(12, 7, "−")
);
const bridge = circuit(18, 10.5,
    AC(1.8, 1, 1.8, 9, "", "l"), txt(3.4, 5, "V_in"), W(1.8, 1, 9, 1), W(1.8, 9, 9, 9),
    D(9, 1, 13, 5, "", "r"), D(9, 9, 13, 5), D(5, 5, 9, 1), D(5, 5, 9, 9),
    txt(11.9, 2.3, "D_1"), txt(12, 8, "D_3"), txt(6.1, 2.3, "D_4"), txt(6, 8, "D_2"),
    gnd(5, 5), W(13, 5, 15, 5), R(15, 5, 15, 9, "R_L"), gnd(15, 9), dot(9, 1), dot(9, 9), dot(13, 5), dot(5, 5), txt(15, 4.2, "+")
);
const smoothing = circuit(16, 8,
    AC(2, 2, 2, 6, "V_in", "l"), W(2, 2, 2, 1, 3, 1), D(3, 1, 7, 1, "D"), W(7, 1, 12, 1), C(8.5, 1, 8.5, 7, "C"), R(12, 1, 12, 7, "R_L"), W(12, 7, 2, 7, 2, 6), dot(8.5, 1), dot(8.5, 7)
);
const zener = circuit(17, 8,
    V(2, 2, 2, 6, "V_S", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "R_S"), W(8, 1, 13, 1), Z(9, 7, 9, 1, "V_Z", "r"), R(13, 1, 13, 7, "R_L"), W(13, 7, 2, 7, 2, 6), dot(9, 1), dot(9, 7)
);
const clipper = circuit(14, 8,
    AC(2, 2, 2, 6, "V_in", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "R"), W(8, 1, 12, 1), D(9, 1, 9, 7, "D"), W(12, 7, 2, 7, 2, 6), term(12, 1, "+"), term(12, 7, "−")
);

const iv = plot({
    x: [-1, 1], y: [-5, 20], xlabel: "voltage across the diode (V)", ylabel: "current (mA)",
    xticks: [[-1, "−1"], [-0.5, "−0.5"], [0.5, "0.5"], [0.7, "0.7"], [1, "1"]], yticks: [[0, "0"], [10, "10"], [20, "20"]],
    curves: [{ f: (v) => 2e-11 * (Math.exp(v / 0.026) - 1) }]
});
const waves = plot({
    x: [0, 2], y: [0, 1.15], xlabel: "time", ylabel: "output voltage (full-wave)",
    xticks: [[0, "0"], [1, "T"], [2, "2T"]], yticks: [[0, "0"], [1, "Vp"]],
    curves: [
        { f: (t) => Math.abs(Math.sin(2 * Math.PI * t)), label: "without C", at: [0.59, 0.12], dashed: true },
        {
            f: (t) => {
                // follows the rectified sine near the tops, decays exponentially in between
                const s = Math.abs(Math.sin(2 * Math.PI * t));
                const since_top = (((t - 0.25) % 0.5) + 0.5) % 0.5;
                return t < 0.25 ? s : Math.max(s, Math.exp(-since_top / 1.6));
            }, label: "with C", at: [0.5, 1.03]
        }
    ]
});

export default {
    id: "diodes",
    name: "Diodes and their applications",
    summary: "The one-way valve: models, LEDs, rectifiers, smoothing, Zener regulators and clipping.",
    sections: [
        {
            title: "What a diode does",
            blocks: [
                r`A diode is a PN junction with a wire on each side. Current passes from **anode** to **cathode** but not back.`,
                { figure: symbol, caption: "The arrow in the symbol points the way current can go. The bar matches the stripe on the real component." },
                { figure: iv, caption: "Almost nothing happens until about 0.7 V, then the current rises steeply." },
                {
                    formulas: [
                        [r`I_D = I_S\left(e^{V_D/(nV_T)} - 1\right)`, r`Shockley's equation. $I_S$ is the tiny saturation current, $n$ is between 1 and 2, and $V_T \approx 26\,\text{mV}$.`],
                        [r`V_D \approx 0.7\,\text{V}`, r`Silicon diode that conducts.`],
                        [r`V_D \approx 0.3\,\text{V}`, r`Germanium and Schottky diodes.`],
                        [r`V_D \approx 1.8 \text{ to } 3.3\,\text{V}`, r`LED, depending on the colour.`]
                    ]
                },
                { idea: r`The curve is so steep that the voltage stays near 0.7 V whether the current is 1 mA or 50 mA. So we just say "0.7 V" and avoid the exponential.` }
            ]
        },
        {
            title: "Solving circuits with diodes",
            blocks: [
                r`The diode is either **on** or **off**. You don't know which in advance, so you guess and check.`,
                r`1. **Guess** the state. Does the source try to push current along the arrow? Guess on.
                2. If on: replace the diode with a **0.7 V voltage drop**. If off: replace it with a **gap**.
                3. Solve as an ordinary circuit.
                4. **Check.** An on diode must have positive current. An off diode must have less than 0.7 V across it. If not, guess the other way.`,
                { figure: series, caption: "Source, resistor and diode in series." },
                {
                    example: r`$V_S = 5\,\text{V}$, $R = 1\,\text{k}\Omega$ and a silicon diode. Find the current.`,
                    steps: [
                        r`The source pushes along the arrow and 5 V is more than 0.7 V: guess on.`,
                        r`KVL: $5 - R I - 0.7 = 0$.`,
                        r`$I = \dfrac{5 - 0.7}{1000} = 4.3\,\text{mA}$.`,
                        r`The current is positive, so the guess was right.`
                    ]
                },
                { figure: led, caption: "An LED always needs a series resistor to limit the current." },
                { formulas: [[r`R = \dfrac{V_S - V_F}{I}`, r`Resistor for an LED with forward voltage $V_F$ and wanted current $I$.`]] },
                { trap: r`Subtract the diode voltage **before** dividing by $R$. The resistor doesn't get the full supply voltage.` },
                {
                    check: {
                        id: "di-c1", figure: led, text: r`$V_S = 9\,\text{V}$ and the LED has $V_F = 2\,\text{V}$. Which $R$ gives $14\,\text{mA}$?`, answer: 500, unit: "Ω",
                        traps: [{ value: 9 / 0.014, hint: "You forgot to subtract the 2 V across the LED." }, { value: 2 / 0.014, hint: "The resistor has the remaining voltage, 9 − 2 V, across it." }],
                        solution: r`$R = \dfrac{9 - 2}{0.014} = 500\,\Omega$. In practice you pick the nearest standard value, $510\,\Omega$.`
                    }
                }
            ]
        },
        {
            title: "Rectifiers: from AC to DC",
            blocks: [
                r`A **half-wave rectifier** is one diode. It lets the positive half through and blocks the negative.`,
                { figure: half_wave, caption: "Half-wave rectifier." },
                r`A **full-wave bridge** uses four diodes and turns the negative half around so both halves are used. When the top is positive, current goes through $D_1$, the load and $D_2$. When the bottom is positive it goes through $D_3$, the load and $D_4$. The load current always goes the same way.`,
                { figure: bridge, caption: "Full-wave bridge. Current always passes two diodes." },
                {
                    formulas: [
                        [r`V_{p,out} = V_p - 0.7`, r`Half-wave: one diode in the path.`],
                        [r`V_{p,out} = V_p - 1.4`, r`Bridge: **two** diodes in the path.`],
                        [r`V_{avg} = \dfrac{V_{p,out}}{\pi}`, r`Average for half-wave without smoothing (approximation when $V_p \gg 0.7\,\text{V}$).`],
                        [r`V_{avg} = \dfrac{2V_{p,out}}{\pi}`, r`Average for full-wave without smoothing (same approximation).`]
                    ]
                },
                { trap: r`Transformer voltages are given in RMS. Convert to peak with $\sqrt2$ **first**, and subtract the diodes **afterwards**.` }
            ]
        },
        {
            title: "Smoothing with a capacitor",
            blocks: [
                r`A large capacitor across the load fills up at each peak and supplies the load in between. What is left of the variation is called **ripple**.`,
                { figure: smoothing, caption: "Smoothing capacitor in parallel with the load." },
                { figure: waves, caption: "The capacitor holds the voltage up between the peaks." },
                {
                    formulas: [
                        [r`V_r \approx \dfrac{I_L}{f_r C}`, r`Ripple, peak-to-peak. $f_r$ is the ripple frequency.`],
                        [r`f_r = f`, r`Half-wave: 50 Hz from the Norwegian mains.`],
                        [r`f_r = 2f`, r`Full-wave: 100 Hz.`],
                        [r`V_{DC} \approx V_{p,out} - \dfrac{V_r}{2}`, r`Average output voltage.`]
                    ]
                },
                r`The ripple formula is just $Q = CV$: between peaks the load takes the charge $I_L \cdot \frac{1}{f_r}$, and the voltage falls by that divided by $C$.`,
                { trap: r`Full-wave has **twice** the mains frequency as ripple frequency. Using 50 Hz gives a ripple twice as large as it really is.` }
            ]
        },
        {
            title: "The Zener diode",
            blocks: [
                r`If the reverse voltage gets high enough, every diode breaks down and conducts backwards. A **Zener diode** is made to do this safely at a precise voltage $V_Z$. It is used in **reverse** to keep a voltage constant.`,
                { figure: zener, caption: "Zener regulator. The load voltage is held at V_Z." },
                {
                    formulas: [
                        [r`I_S = \dfrac{V_S - V_Z}{R_S}`, r`Total current through the series resistor.`],
                        [r`I_L = \dfrac{V_Z}{R_L}`, r`Current to the load.`],
                        [r`I_Z = I_S - I_L`, r`The Zener takes the rest. Must be positive for regulation.`],
                        [r`P_Z = V_Z I_Z`, r`Heat in the Zener. **Largest with no load.**`]
                    ]
                },
                { trap: r`Check that the Zener is actually on. Remove it and calculate the divider voltage across $R_L$. If that is below $V_Z$, the Zener is off and does nothing.` }
            ]
        },
        {
            title: "Clipping",
            blocks: [
                r`A diode in parallel with the output cuts off everything above its forward voltage. This protects inputs from voltages that are too high.`,
                { figure: clipper, caption: "The output can't rise above about 0.7 V. The negative half passes unchanged." },
                r`A voltage source $V_B$ in series with the diode moves the limit to $V_B + 0.7\,\text{V}$. A second diode the other way limits the negative side too.`,
                r`Related: a **clamper** (a capacitor and a diode) doesn't cut the signal but shifts all of it up or down.`
            ]
        }
    ],
    quizzes: [
        {
            id: "di-concepts",
            name: "Understand the ideas",
            description: "On, off, and what each circuit is for.",
            questions: [
                {
                    id: "di-1", text: "You guess that a diode is on, and calculate a current of −2 mA through it. What do you conclude?",
                    options: ["The guess was wrong, the diode is off", "The diode conducts 2 mA backwards", "The guess was right, the sign doesn't matter", "The diode is broken"],
                    solution: "An on diode can only have forward current. Replace it with a gap and calculate again."
                },
                {
                    id: "di-2", text: "How many diodes does the current pass on its way through a full-wave bridge?",
                    options: ["2", "1", "4", "3"],
                    solution: "Two of the four conduct in each half period, one on the way out and one on the way back. The drop is 1.4 V."
                },
                {
                    id: "di-3", text: "How is a Zener diode connected in a voltage regulator?",
                    options: ["In reverse, with the cathode towards plus", "Forward, with the anode towards plus", "In series with the load", "The direction doesn't matter"],
                    why: ["", "Then it acts as an ordinary diode and gives 0.7 V.", "It is in parallel with the load.", "One direction gives V_Z, the other gives 0.7 V."],
                    solution: "It uses the reverse breakdown, which happens at a precise voltage."
                },
                {
                    id: "di-4", text: "What happens to the ripple if you double the smoothing capacitor?",
                    options: ["It is halved", "It is doubled", "It becomes a quarter", "It is unchanged"],
                    solution: r`$V_r = I/(f_r C)$ is inversely proportional to $C$.`
                },
                {
                    id: "di-5", text: "Why does an LED need a series resistor?",
                    options: ["A small rise in voltage would give a huge current", "To raise the voltage across the LED", "To make the current flow the right way", "To change the colour of the light"],
                    solution: "The IV curve is very steep. The resistor sets the current so the LED doesn't burn out."
                }
            ]
        },
        {
            id: "di-calc",
            name: "Calculate",
            description: "Use 0.7 V for silicon diodes that conduct.",
            questions: [
                {
                    id: "di-6", figure: series, text: r`$V_S = 12\,\text{V}$ and $R = 2.2\,\text{k}\Omega$. Find the current in mA.`, answer: 11.3 / 2.2, unit: "mA",
                    traps: [{ value: 12 / 2.2, hint: "You forgot the 0.7 V across the diode." }],
                    solution: r`$I = \dfrac{12 - 0.7}{2200} = 5.14\,\text{mA}$.`, tolerance: 0.01
                },
                {
                    id: "di-7", text: r`Two silicon diodes in series with $R = 1\,\text{k}\Omega$ are connected to 5 V, both pointing along the current. Find the current in mA.`, answer: 3.6, unit: "mA",
                    traps: [{ value: 4.3, hint: "There are two diodes, so subtract 1.4 V." }],
                    solution: r`$I = \dfrac{5 - 1.4}{1000} = 3.6\,\text{mA}$.`
                },
                {
                    id: "di-8", figure: bridge, text: r`A bridge rectifier gets $12\,\text{V}_{rms}$. What is the peak voltage across the load?`, answer: 12 * Math.SQRT2 - 1.4, unit: "V", tolerance: 0.01,
                    hint: "RMS to peak first, then subtract two diodes.",
                    traps: [
                        { value: 10.6, hint: "You forgot to convert RMS to peak." },
                        { value: 12 * Math.SQRT2, hint: "Remember the voltage drop across the diodes." },
                        { value: 12 * Math.SQRT2 - 0.7, hint: "In a bridge the current passes two diodes, not one." },
                        { value: 10.6 * Math.SQRT2, hint: "Wrong order: multiply by √2 first, then subtract 1.4 V." }
                    ],
                    solution: r`$V_p = 12\sqrt2 = 16.97\,\text{V}$, and $16.97 - 1.4 = 15.57\,\text{V}$.`
                },
                {
                    id: "di-9", text: r`A full-wave rectifier on 50 Hz mains delivers 200 mA and has $C = 1000\,\mu\text{F}$. Find the ripple (peak-to-peak) in V.`, answer: 2, unit: "V",
                    traps: [{ value: 4, hint: "You used 50 Hz. Full-wave has a ripple frequency of 100 Hz." }],
                    solution: r`$V_r = \dfrac{0.2}{100\cdot10^{-3}} = 2\,\text{V}$.`
                },
                {
                    id: "di-10", text: r`You want at most 0.5 V ripple at 100 mA load, full-wave, 50 Hz mains. How large must $C$ be, in $\mu\text{F}$?`, answer: 2000, unit: "µF",
                    traps: [{ value: 4000, hint: "Full-wave: use 100 Hz." }],
                    solution: r`$C = \dfrac{I}{f_r V_r} = \dfrac{0.1}{100\cdot0.5} = 0.002\,\text{F} = 2000\,\mu\text{F}$.`
                },
                {
                    id: "di-11", figure: zener, text: r`$V_S = 12\,\text{V}$, $R_S = 100\,\Omega$, $V_Z = 5\,\text{V}$, $R_L = 250\,\Omega$. Find the Zener current in mA.`, answer: 50, unit: "mA",
                    hint: r`First $I_S$, then $I_L$, then the difference.`,
                    traps: [{ value: 70, hint: "That is the total current. Some of it goes to the load." }, { value: 100, hint: "The voltage across R_S is 12 − 5 V, not 12 V." }, { value: 20, hint: "That is the load current." }],
                    solution: r`$I_S = 7/100 = 70\,\text{mA}$ and $I_L = 5/250 = 20\,\text{mA}$. $I_Z = 70 - 20 = 50\,\text{mA}$.`
                },
                {
                    id: "di-12", figure: zener, text: r`Same circuit. What is the power in the Zener if the load is **removed**, in mW?`, answer: 350, unit: "mW",
                    traps: [{ value: 250, hint: "Without a load, all 70 mA goes through the Zener." }],
                    solution: r`All 70 mA goes through the Zener: $P = 5\cdot0.07 = 0.35\,\text{W} = 350\,\text{mW}$. That is the worst case, and what you must design for.`
                },
                {
                    id: "di-13", figure: zener, text: r`$V_S = 12\,\text{V}$, $R_S = 1\,\text{k}\Omega$, $V_Z = 5\,\text{V}$, $R_L = 500\,\Omega$. What is the voltage across the load?`, answer: 4, unit: "V",
                    hint: "First check whether the Zener is on.",
                    traps: [{ value: 5, hint: "The Zener isn't on here. Remove it and calculate the divider." }],
                    solution: r`Without the Zener: $12\cdot\dfrac{500}{1500} = 4\,\text{V}$. That is less than 5 V, so the Zener is off and the load gets 4 V.`
                }
            ]
        }
    ]
} satisfies Chapter;
