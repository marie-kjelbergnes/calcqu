import type { Chapter } from "$lib/course/types";
import { arrow, C, circuit, dot, gnd, npn, plot, R, term, txt, W } from "$lib/course/draw";

const r = String.raw;

const symbol = circuit(12, 8,
    npn(4, 4), W(2, 4, 4, 4), W(6, 2, 6, 1), W(6, 6, 6, 7), txt(1.6, 4, "B", "end"), txt(6, 0.5, "C"), txt(6, 7.6, "E"),
    arrow(2.2, 3.4, 3.6, 3.4, "I_B"), arrow(6.7, 1, 6.7, 2.3, "I_C"), arrow(6.7, 5.7, 6.7, 7, "I_E")
);
const switch_circuit = circuit(14, 12,
    term(9, 0.8, "V_CC"), W(9, 1, 9, 1.5), R(9, 1.5, 9, 5, "R_C"), npn(7, 7), R(3, 7, 7, 7, "R_B"), term(2.8, 7, "V_in", "l"), W(9, 9, 9, 10), gnd(9, 10), dot(9, 5), W(9, 5, 11, 5), term(11, 5, "V_out")
);
const divider_bias = circuit(17, 15,
    W(5, 1, 10, 1), term(7.5, 1, "V_CC", "t"), R(5, 1, 5, 7, "R_1", "l"), R(5, 7, 5, 13, "R_2", "l"), W(5, 7, 8, 7), npn(8, 7),
    R(10, 1, 10, 5, "R_C"), R(10, 9, 10, 13, "R_E"), gnd(5, 13), gnd(10, 13), dot(5, 7)
);
const amplifier = circuit(20, 15,
    W(6, 1, 11, 1), term(8.5, 1, "V_CC", "t"), R(6, 1, 6, 7, "R_1", "l"), R(6, 7, 6, 13, "R_2", "l"), W(6, 7, 9, 7), npn(9, 7),
    C(2.5, 7, 6, 7, "C_1"), term(2.3, 7, "v_in", "l"), R(11, 1, 11, 5, "R_C", "l"), C(11, 5, 16, 5, "C_2"), term(16.2, 5, "v_out"),
    R(11, 9, 11, 13, "R_E", "l"), W(11, 9, 14, 9), C(14, 9, 14, 13, "C_E"), gnd(6, 13), gnd(11, 13), gnd(14, 13), dot(6, 7), dot(11, 5), dot(11, 9)
);
const curve = (ib: number) => (v: number) => (ib / 10) * (1 - Math.exp(-v / 0.12)) * (1 + v / 80);
const output = plot({
    x: [0, 10], y: [0, 7], xlabel: "V_CE (V)", ylabel: "I_C (mA)",
    xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], yticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"]],
    curves: [
        { f: curve(20), label: "I_B = 20 µA", at: [7.2, 2.5] },
        { f: curve(40), label: "I_B = 40 µA", at: [7.2, 4.75] },
        { f: (v) => 5 - 0.5 * v, label: "load line", at: [8.1, 1.2], dashed: true }
    ]
});

export default {
    id: "bjt",
    name: "Bipolar transistors (BJT)",
    summary: "A small base current controls a large collector current. Used as a switch and as an amplifier.",
    sections: [
        {
            title: "How it works",
            blocks: [
                r`A **BJT** has three layers. **NPN** is a thin P layer (base) between two N layers (collector and emitter). **PNP** is the opposite, with all voltages and currents reversed. We use NPN here.`,
                { figure: symbol, caption: "NPN. The arrow is on the emitter and shows the current direction. NPN: Not Pointing iN." },
                r`1. The base-emitter junction is a diode. With 0.7 V across it, electrons flow from the emitter into the base.
                2. The base is very thin and lightly doped, so almost no electrons find a hole there.
                3. The collector is positive and pulls nearly all of them across.
                4. The few that do recombine must be replaced by the base current.`,
                { idea: r`The base is like a tap: a small turn of the handle ($I_B$) controls a large flow ($I_C$). The transistor doesn't create energy. The large current comes from the supply.` },
                {
                    formulas: [
                        [r`I_C = \beta I_B`, r`$\beta$ (also $h_{FE}$) is the current gain, typically 50 to 300. Only in the active region.`],
                        [r`I_E = I_C + I_B = (\beta + 1) I_B`, r`KCL for the transistor.`],
                        [r`I_C = \alpha I_E, \quad \alpha = \dfrac{\beta}{\beta+1}`, r`$\alpha$ is just below 1, so $I_C \approx I_E$.`],
                        [r`V_{BE} \approx 0.7\,\text{V}`, r`When the transistor conducts. So $V_B = V_E + 0.7$.`]
                    ]
                },
                { trap: r`$\beta$ varies a lot between two transistors of the same type, and with temperature. A good circuit works almost independently of $\beta$.` }
            ]
        },
        {
            title: "The three operating regions",
            blocks: [
                { figure: output, caption: "Collector current for two base currents, with the load line for a 10 V supply and R_C = 2 kΩ." },
                r`- **Cut-off**: the base has less than about 0.7 V. $I_C = 0$. The transistor is an open switch.
                - **Active**: $I_C = \beta I_B$ and $V_{CE}$ is above about 0.2 V. Used in amplifiers.
                - **Saturation**: the collector current is limited by the circuit outside, not by $\beta$. $V_{CE} \approx 0.2\,\text{V}$. The transistor is a closed switch.`,
                r`The dashed **load line** is KVL for the collector side, $V_{CE} = V_{CC} - R_C I_C$. The circuit must be both on this line and on the transistor's curve. The crossing is the **operating point** (Q-point).`,
                r`How to find the region:

                1. Assume active and calculate $I_C = \beta I_B$.
                2. Calculate $V_{CE}$.
                3. If $V_{CE}$ is above 0.2 V, the assumption was right. If it is lower, or negative, the transistor is **saturated** and you set $V_{CE} = 0.2\,\text{V}$ and recalculate $I_C$.`,
                {
                    check: {
                        id: "bj-c1", text: r`You assume active mode and get $V_{CE} = -8\,\text{V}$ with a 10 V supply. What is the truth?`,
                        options: ["The transistor is saturated, V_CE is about 0.2 V", "The transistor is cut off, V_CE is 10 V", "V_CE really is −8 V", "The transistor is active with reversed current"],
                        solution: r`A negative $V_{CE}$ is impossible here. It says that $\beta I_B$ is more current than $R_C$ allows, so the transistor is fully on.`
                    }
                }
            ]
        },
        {
            title: "The transistor as a switch",
            blocks: [
                { figure: switch_circuit, caption: "High input turns the transistor on and pulls the output low." },
                r`A microcontroller can only deliver a few mA. A transistor lets it control a lamp or motor.`,
                {
                    formulas: [
                        [r`I_{C,sat} = \dfrac{V_{CC} - 0.2}{R_C}`, r`Current when fully on.`],
                        [r`I_{B,min} = \dfrac{I_{C,sat}}{\beta}`, r`The least base current that gives saturation.`],
                        [r`R_B = \dfrac{V_{in} - 0.7}{I_B}`, r`Choose $I_B$ 2 to 10 times the minimum to be safe.`]
                    ]
                },
                {
                    example: r`$V_{CC} = 12\,\text{V}$, $R_C = 118\,\Omega$, $\beta = 100$ and $V_{in} = 5\,\text{V}$. Choose $R_B$ with five times more base current than necessary.`,
                    steps: [
                        r`$I_{C,sat} = \dfrac{12 - 0.2}{118} = 100\,\text{mA}$.`,
                        r`$I_{B,min} = 100/100 = 1\,\text{mA}$. Five times: $5\,\text{mA}$.`,
                        r`$R_B = \dfrac{5 - 0.7}{0.005} = 860\,\Omega$. Choose $820\,\Omega$, slightly lower gives slightly more current.`
                    ]
                }
            ]
        },
        {
            title: "Setting the operating point (bias)",
            blocks: [
                r`An amplifier must handle signals that swing both up and down. So we set a DC current through the transistor first, with $V_{CE}$ somewhere near the middle. This is **bias**. The best standard circuit is the **voltage divider** with an emitter resistor.`,
                { figure: divider_bias, caption: "Voltage divider bias. The four resistors set the operating point." },
                r`1. $V_B = V_{CC}\dfrac{R_2}{R_1+R_2}$, if the base current is small compared with the divider current.
                2. $V_E = V_B - 0.7$.
                3. $I_E = V_E / R_E$, and $I_C \approx I_E$.
                4. $V_C = V_{CC} - R_C I_C$.
                5. $V_{CE} = V_C - V_E$. Check that it is above 0.2 V.`,
                { idea: r`Where is $\beta$? It isn't there, and that is the point. If $I_C$ tries to rise, $V_E$ rises, $V_{BE}$ falls, and the current is pushed back. $R_E$ gives **negative feedback**.` },
                r`The approximation in step 1 is fine when $\beta R_E \geq 10 R_2$. Otherwise use the Thévenin equivalent of the divider:`,
                { formulas: [[r`I_B = \dfrac{V_{Th} - 0.7}{R_{Th} + (\beta+1)R_E}`, r`Exact version, with $V_{Th} = V_{CC}\frac{R_2}{R_1+R_2}$ and $R_{Th} = R_1 \parallel R_2$.`]] },
                {
                    example: r`$V_{CC} = 12\,\text{V}$, $R_1 = 47\,\text{k}\Omega$, $R_2 = 10\,\text{k}\Omega$, $R_C = 3.3\,\text{k}\Omega$, $R_E = 1\,\text{k}\Omega$, $\beta = 150$.`,
                    steps: [
                        r`Check: $\beta R_E = 150\,\text{k}\Omega \geq 10R_2 = 100\,\text{k}\Omega$. The approximation is fine.`,
                        r`$V_B = 12\cdot\frac{10}{57} = 2.105\,\text{V}$ and $V_E = 2.105 - 0.7 = 1.405\,\text{V}$.`,
                        r`$I_C \approx I_E = 1.405\,\text{mA}$.`,
                        r`$V_C = 12 - 3.3\cdot1.405 = 7.363\,\text{V}$.`,
                        r`$V_{CE} = 7.363 - 1.405 = 5.96\,\text{V}$. Active, and near the middle. Good.`
                    ]
                },
                { trap: r`$V_C$ and $V_{CE}$ are not the same when there is an emitter resistor. $V_C$ is measured to ground, $V_{CE}$ to the emitter.` }
            ]
        },
        {
            title: "The amplifier: small signals",
            blocks: [
                { figure: amplifier, caption: "Common-emitter amplifier. The capacitors let the signal through but block DC." },
                r`We split the problem in two:`,
                r`- **DC analysis**: all capacitors are gaps. Find $I_C$.
                - **AC analysis**: all large capacitors are wires, and $V_{CC}$ is ground (it doesn't vary, so its signal is zero). Find the gain.`,
                {
                    formulas: [
                        [r`r_e = \dfrac{26\,\text{mV}}{I_E}`, r`Internal emitter resistance for signals.`],
                        [r`g_m = \dfrac{I_C}{26\,\text{mV}} \approx \dfrac{1}{r_e}`, r`Transconductance. The same information in another form.`],
                        [r`A_v = -\dfrac{R_C \parallel R_L}{r_e}`, r`Common emitter **with** bypass capacitor $C_E$. High gain.`],
                        [r`A_v = -\dfrac{R_C \parallel R_L}{r_e + R_E}`, r`**Without** $C_E$. Lower, but stable and with less distortion.`],
                        [r`R_{in} = R_1 \parallel R_2 \parallel \beta r_e`, r`Input resistance with $C_E$. Without $C_E$: replace $\beta r_e$ with $\beta(r_e + R_E)$.`]
                    ]
                },
                r`The minus sign means that the output is **inverted**: when the input goes up, $I_C$ increases, more voltage is lost in $R_C$, and the output goes down.`,
                r`The other main type is the **emitter follower** (common collector), where the output is taken at the emitter. The gain is about 1, but it has high input resistance and low output resistance, so it is used as a buffer.`,
                { trap: r`$r_e$ is calculated from the **DC** current. Always do the DC analysis first.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "bj-concepts",
            name: "Understand the ideas",
            description: "Regions, currents and what each part does.",
            questions: [
                {
                    id: "bj-1", text: "Which current is the largest in an NPN transistor in the active region?",
                    options: ["The emitter current", "The collector current", "The base current", "They are equal"],
                    solution: r`$I_E = I_C + I_B$, so it is slightly larger than $I_C$.`
                },
                {
                    id: "bj-2", text: "A transistor is used as a closed switch. Which region is it in?",
                    options: ["Saturation", "Active", "Cut-off", "Breakdown"],
                    why: ["", "There V_CE is larger and the transistor gets hot.", "That is an open switch.", "That can destroy it."],
                    solution: r`In saturation $V_{CE} \approx 0.2\,\text{V}$, so little power is lost: $P = V_{CE}I_C$.`
                },
                {
                    id: "bj-3", text: "Why does the voltage divider circuit have an emitter resistor?",
                    options: ["It makes the operating point almost independent of β", "It increases the voltage gain", "It protects the collector from high voltage", "It makes the base current larger"],
                    why: ["", "Without a bypass capacitor it lowers the gain.", "", ""],
                    solution: "It gives negative feedback: a rise in current raises the emitter voltage, which reduces the base-emitter voltage."
                },
                {
                    id: "bj-4", text: "Which role does the capacitor across the emitter resistor have?",
                    options: ["It short-circuits R_E for the signal and gives higher gain", "It blocks DC from the signal source", "It smooths the supply voltage", "It moves the operating point"],
                    why: ["", "That is the job of the coupling capacitor at the input.", "", "It is a gap for DC, so it doesn't affect the operating point."],
                    solution: "For DC, R_E is still there and stabilises. For signals it is bypassed."
                },
                {
                    id: "bj-5", text: "The input of a common-emitter amplifier rises a little. What does the output do?",
                    options: ["Falls by a larger amount", "Rises by a larger amount", "Rises by the same amount", "Nothing"],
                    solution: "More collector current means more voltage lost in R_C, so the collector goes down. The stage inverts."
                }
            ]
        },
        {
            id: "bj-calc",
            name: "Calculate",
            description: "Use 0.7 V for base-emitter, 0.2 V for saturation and 26 mV for the thermal voltage.",
            questions: [
                {
                    id: "bj-6", text: r`$\beta = 120$ and $I_B = 25\,\mu\text{A}$ in the active region. Find $I_C$ in mA.`, answer: 3, unit: "mA",
                    solution: r`$I_C = 120\cdot25\,\mu\text{A} = 3000\,\mu\text{A} = 3\,\text{mA}$.`
                },
                {
                    id: "bj-7", figure: switch_circuit, text: r`$V_{in} = 5\,\text{V}$ and $R_B = 43\,\text{k}\Omega$. Find $I_B$ in $\mu\text{A}$.`, answer: 100, unit: "µA",
                    traps: [{ value: 5 / 43e3 * 1e6, hint: "You forgot the 0.7 V between base and emitter." }],
                    solution: r`$I_B = \dfrac{5 - 0.7}{43\,000} = 100\,\mu\text{A}$.`
                },
                {
                    id: "bj-8", figure: switch_circuit, text: r`Continue with $I_B = 100\,\mu\text{A}$, $\beta = 100$, $V_{CC} = 12\,\text{V}$ and $R_C = 500\,\Omega$. Find $V_{CE}$.`, answer: 7, unit: "V",
                    traps: [{ value: 5, hint: "That is the voltage across R_C. Subtract it from V_CC." }],
                    solution: r`$I_C = 10\,\text{mA}$, and $V_{CE} = 12 - 500\cdot0.01 = 7\,\text{V}$. Above 0.2 V, so it is active.`
                },
                {
                    id: "bj-9", figure: switch_circuit, text: r`Now $R_C = 2\,\text{k}\Omega$, everything else is the same ($I_B = 100\,\mu\text{A}$, $\beta = 100$, $V_{CC} = 12\,\text{V}$). Find the actual $I_C$ in mA.`, answer: 5.9, unit: "mA",
                    hint: r`Test: what would $V_{CE}$ be if $I_C$ were 10 mA?`, tolerance: 0.01,
                    traps: [{ value: 10, hint: "10 mA through 2 kΩ is 20 V, more than the supply has. The transistor is saturated." }, { value: 6, hint: "Almost. Subtract the 0.2 V left across the transistor." }],
                    solution: r`$12 - 2000\cdot0.01 = -8\,\text{V}$ is impossible, so it is saturated. $I_C = \dfrac{12 - 0.2}{2000} = 5.9\,\text{mA}$.`
                },
                {
                    id: "bj-10", figure: divider_bias, text: r`$V_{CC} = 15\,\text{V}$, $R_1 = 40\,\text{k}\Omega$, $R_2 = 10\,\text{k}\Omega$, $R_E = 1\,\text{k}\Omega$, $R_C = 3\,\text{k}\Omega$ and large $\beta$. Find $I_E$ in mA.`, answer: 2.3, unit: "mA",
                    traps: [{ value: 3, hint: "You used V_B. The voltage across R_E is V_B − 0.7." }],
                    solution: r`$V_B = 15\cdot\frac{10}{50} = 3\,\text{V}$, $V_E = 2.3\,\text{V}$, $I_E = 2.3/1000 = 2.3\,\text{mA}$.`
                },
                {
                    id: "bj-11", figure: divider_bias, text: r`Same circuit with $I_C \approx 2.3\,\text{mA}$. Find $V_{CE}$.`, answer: 5.8, unit: "V",
                    traps: [{ value: 8.1, hint: "That is V_C, measured to ground. Subtract V_E." }],
                    solution: r`$V_C = 15 - 3\cdot2.3 = 8.1\,\text{V}$ and $V_{CE} = 8.1 - 2.3 = 5.8\,\text{V}$.`
                },
                {
                    id: "bj-12", figure: amplifier, text: r`$I_E = 2\,\text{mA}$, $R_C = 2.6\,\text{k}\Omega$, no load, and $R_E$ is bypassed with $C_E$. Find the voltage gain, with sign.`, answer: -200, unit: "",
                    solution: r`$r_e = 26/2 = 13\,\Omega$, so $A_v = -\dfrac{2600}{13} = -200$.`
                },
                {
                    id: "bj-13", figure: amplifier, text: r`Same amplifier, but now with a load $R_L = 2.6\,\text{k}\Omega$. Find the gain, with sign.`, answer: -100, unit: "",
                    traps: [{ value: -200, hint: "For signals the load is in parallel with R_C." }, { value: -400, hint: "R_C and R_L are in parallel, not in series." }],
                    solution: r`$R_C \parallel R_L = 1300\,\Omega$, so $A_v = -\dfrac{1300}{13} = -100$. The load halves the gain.`
                },
                {
                    id: "bj-14", figure: amplifier, text: r`$C_E$ is removed. $R_E = 1\,\text{k}\Omega$, $r_e = 13\,\Omega$, $R_C = 2.6\,\text{k}\Omega$, no load. Find the gain, with sign.`, answer: -2600 / 1013, unit: "",
                    traps: [{ value: -200, hint: "Without C_E, R_E is part of the denominator." }],
                    solution: r`$A_v = -\dfrac{2600}{13 + 1000} = -2.57$. Much lower, but decided almost only by two resistors.`
                }
            ]
        }
    ]
} satisfies Chapter;
