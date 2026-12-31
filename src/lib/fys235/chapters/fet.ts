import type { Chapter } from "$lib/course/types";
import { arrow, C, circuit, dot, gnd, nmos, plot, R, term, txt, W } from "$lib/course/draw";

const r = String.raw;

const symbol = circuit(12, 8,
    nmos(4, 4), W(2, 4, 4, 4), W(6, 2, 6, 1), W(6, 6, 6, 7), txt(1.6, 4, "G", "end"), txt(6, 0.5, "D"), txt(6, 7.6, "S"), arrow(6.8, 1, 6.8, 2.4, "I_D")
);
const switch_circuit = circuit(14, 12,
    term(9, 0.8, "V_DD"), W(9, 1, 9, 1.5), R(9, 1.5, 9, 5, "R_D"), nmos(7, 7), W(3.2, 7, 7, 7), term(3, 7, "V_in", "l"), W(9, 9, 9, 10), gnd(9, 10), dot(9, 5), W(9, 5, 11, 5), term(11, 5, "V_out")
);
const bias = circuit(17, 15,
    W(5, 1, 10, 1), term(7.5, 1, "V_DD", "t"), R(5, 1, 5, 7, "R_1", "l"), R(5, 7, 5, 13, "R_2", "l"), W(5, 7, 8, 7), nmos(8, 7),
    R(10, 1, 10, 5, "R_D"), W(10, 9, 10, 13), gnd(5, 13), gnd(10, 13), dot(5, 7)
);
const amplifier = circuit(19, 15,
    W(6, 1, 11, 1), term(8.5, 1, "V_DD", "t"), R(6, 1, 6, 7, "R_1", "l"), R(6, 7, 6, 13, "R_2", "l"), W(6, 7, 9, 7), nmos(9, 7),
    C(2.5, 7, 6, 7, "C_1"), term(2.3, 7, "v_in", "l"), R(11, 1, 11, 5, "R_D", "l"), C(11, 5, 15, 5, "C_2"), term(15.2, 5, "v_out"),
    W(11, 9, 11, 13), gnd(6, 13), gnd(11, 13), dot(6, 7), dot(11, 5)
);
const drain = (vov: number) => (v: number) => (v < vov ? 2 * vov * v - v * v : vov * vov);
const output = plot({
    x: [0, 8], y: [0, 11], xlabel: "V_DS (V)", ylabel: "I_D (mA)",
    xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"]], yticks: [[0, "0"], [4, "4"], [9, "9"]],
    curves: [
        { f: drain(2), label: "V_GS = 4 V", at: [5.6, 4.6] },
        { f: drain(3), label: "V_GS = 5 V", at: [5.6, 9.6] },
        { f: (v) => v * v, label: "boundary", at: [3.05, 7.2], dashed: true }
    ]
});
const transfer = plot({
    x: [0, 6], y: [0, 10], xlabel: "V_GS (V)", ylabel: "I_D (mA)",
    xticks: [[0, "0"], [2, "V_TH = 2"], [4, "4"], [5, "5"], [6, "6"]], yticks: [[0, "0"], [4, "4"], [9, "9"]],
    curves: [{ f: (v) => (v < 2 ? 0 : (v - 2) ** 2) }]
});

export default {
    id: "fet",
    name: "Field effect transistors (FET)",
    summary: "Voltage-controlled transistors: MOSFET and JFET, regions, switching, bias and gain.",
    sections: [
        {
            title: "Controlled by voltage",
            blocks: [
                r`A BJT is controlled by a **current** into the base. A **FET** is controlled by a **voltage** on the gate, and almost no gate current flows. The three terminals are **gate** (G), **drain** (D) and **source** (S).`,
                r`In the most common type, the enhancement N-channel **MOSFET**, the gate is a metal plate separated from the silicon by a thin layer of glass (oxide):`,
                r`1. With 0 V on the gate there is P-type silicon between drain and source, and no current gets through.
                2. A positive gate voltage pulls electrons up towards the oxide.
                3. At the **threshold voltage** $V_{TH}$ there are enough of them to form an N-type **channel** between source and drain.
                4. More gate voltage gives a deeper channel and more current.`,
                { figure: symbol, caption: "N-channel enhancement MOSFET. The line to the gate doesn't touch the channel, since it is insulated." },
                {
                    formulas: [
                        [r`I_G = 0`, r`No gate current at DC. Simplifies everything.`],
                        [r`I_D = I_S`, r`So the drain and source currents are equal.`]
                    ]
                },
                { idea: r`Rough translation from BJT: gate is base, drain is collector, source is emitter.` },
                { trap: r`The oxide is so thin that static electricity from your fingers can destroy it. Touch something grounded before you handle a MOSFET.` }
            ]
        },
        {
            title: "The three regions",
            blocks: [
                { figure: output, caption: "Drain current for two gate voltages, with V_TH = 2 V and k = 1 mA/V²." },
                {
                    formulas: [
                        [r`V_{GS} < V_{TH}: \quad I_D = 0`, r`**Cut-off**. Open switch.`],
                        [r`V_{DS} < V_{GS} - V_{TH}: \quad I_D = k\left[2(V_{GS}-V_{TH})V_{DS} - V_{DS}^2\right]`, r`**Triode** (ohmic). Acts as a small resistor. Closed switch.`],
                        [r`V_{DS} \geq V_{GS} - V_{TH}: \quad I_D = k\,(V_{GS} - V_{TH})^2`, r`**Saturation**. The current is decided by the gate only. Used in amplifiers.`]
                    ]
                },
                { figure: transfer, caption: "In saturation the current follows a parabola that starts at the threshold." },
                { trap: r`**Saturation means opposite things** for BJT and MOSFET! An amplifier uses a BJT in the active region and a MOSFET in saturation. A closed switch is a BJT in saturation and a MOSFET in triode.` },
                { trap: r`Books define $k$ differently. Some write $I_D = \tfrac12 k_n (V_{GS}-V_{TH})^2$, where $k_n = 2k$. Check the formula sheet or the task before you insert numbers. Here $k$ always includes the factor ½.` },
                {
                    check: {
                        id: "fe-c1", text: r`$V_{TH} = 2\,\text{V}$, $V_{GS} = 5\,\text{V}$ and $V_{DS} = 1\,\text{V}$. Which region?`,
                        options: ["Triode", "Saturation", "Cut-off", "Can't be decided without k"],
                        why: ["", "That requires V_DS of at least 3 V.", "V_GS is above the threshold.", "The regions depend only on voltages."],
                        solution: r`$V_{GS} - V_{TH} = 3\,\text{V}$, and $V_{DS} = 1\,\text{V}$ is less than that.`
                    }
                }
            ]
        },
        {
            title: "The MOSFET as a switch",
            blocks: [
                { figure: switch_circuit, caption: "No gate resistor is needed to limit the current, since none flows at DC." },
                r`When fully on, the MOSFET acts as a small resistor called $R_{DS(on)}$, often a few $\text{m}\Omega$ in power types. Losses are very small, so it dominates in power supplies and motor controllers.`,
                {
                    formulas: [
                        [r`R_{DS(on)} \approx \dfrac{1}{2k(V_{GS}-V_{TH})}`, r`For small $V_{DS}$. In practice you read it in the datasheet.`],
                        [r`P = R_{DS(on)}\,I_D^2`, r`Heat in the transistor while on.`]
                    ]
                },
                r`Digital chips use **CMOS**: an N-channel and a P-channel MOSFET in pairs. One is always off, so almost no current flows except when the signal changes.`,
                { trap: r`$V_{TH}$ is where the MOSFET **barely starts** to conduct. To turn it fully on you need much more, often 5 or 10 V. Check at which $V_{GS}$ the datasheet gives $R_{DS(on)}$.` }
            ]
        },
        {
            title: "Bias and the operating point",
            blocks: [
                { figure: bias, caption: "The divider sets the gate voltage exactly, since the gate draws no current." },
                r`1. $V_G = V_{DD}\dfrac{R_2}{R_1+R_2}$. Exact, no approximation needed.
                2. With the source at ground: $V_{GS} = V_G$.
                3. Assume saturation: $I_D = k(V_{GS}-V_{TH})^2$.
                4. $V_{DS} = V_{DD} - R_D I_D$.
                5. Check that $V_{DS} \geq V_{GS} - V_{TH}$.`,
                {
                    example: r`$V_{DD} = 12\,\text{V}$, $R_1 = 2\,\text{M}\Omega$, $R_2 = 1\,\text{M}\Omega$, $R_D = 1.5\,\text{k}\Omega$, $k = 1\,\text{mA/V}^2$, $V_{TH} = 2\,\text{V}$.`,
                    steps: [
                        r`$V_{GS} = 12\cdot\frac13 = 4\,\text{V}$.`,
                        r`$I_D = 1\cdot(4-2)^2 = 4\,\text{mA}$.`,
                        r`$V_{DS} = 12 - 1.5\cdot4 = 6\,\text{V}$.`,
                        r`$6 \geq 4 - 2 = 2$: saturation, as assumed.`
                    ]
                },
                r`With a source resistor $R_S$ you get $V_{GS} = V_G - R_S I_D$, which gives a quadratic equation. Only one of the two solutions is valid: the one with $V_{GS} > V_{TH}$.`
            ]
        },
        {
            title: "The JFET",
            blocks: [
                r`A **JFET** is the opposite of an enhancement MOSFET: it **conducts with 0 V on the gate**. A negative gate voltage (N-channel) widens a depletion region that squeezes the channel, until it closes at the **pinch-off voltage** $V_P$.`,
                {
                    formulas: [
                        [r`I_D = I_{DSS}\left(1 - \dfrac{V_{GS}}{V_P}\right)^2`, r`Shockley's equation for the JFET. $I_{DSS}$ is the current at $V_{GS} = 0$.`],
                        [r`V_P \leq V_{GS} \leq 0`, r`Allowed range for N-channel. $V_P$ is negative.`]
                    ]
                },
                { trap: r`Both $V_{GS}$ and $V_P$ are negative, so the fraction is **positive**. $V_{GS} = -2$ and $V_P = -4$ gives $1 - 0.5$, not $1 + 0.5$.` },
                {
                    check: {
                        id: "fe-c2", text: r`$I_{DSS} = 8\,\text{mA}$, $V_P = -4\,\text{V}$, $V_{GS} = -1\,\text{V}$. Find $I_D$ in mA.`, answer: 4.5, unit: "mA",
                        traps: [{ value: 12.5, hint: "Sign mistake: −1/−4 is +0.25, so the parenthesis is 1 − 0.25." }, { value: 6, hint: "You forgot to square the parenthesis." }],
                        solution: r`$I_D = 8\,(1 - 0.25)^2 = 8\cdot0.5625 = 4.5\,\text{mA}$.`
                    }
                }
            ]
        },
        {
            title: "The FET as an amplifier",
            blocks: [
                { figure: amplifier, caption: "Common-source amplifier. The idea is the same as for the common-emitter." },
                {
                    formulas: [
                        [r`g_m = 2k(V_{GS} - V_{TH}) = 2\sqrt{k I_D}`, r`Transconductance for the MOSFET: how much $I_D$ changes per volt on the gate.`],
                        [r`g_m = \dfrac{2I_{DSS}}{|V_P|}\left(1 - \dfrac{V_{GS}}{V_P}\right)`, r`Transconductance for the JFET.`],
                        [r`A_v = -g_m\,(R_D \parallel R_L)`, r`Common-source gain, with source at signal ground.`],
                        [r`A_v = -\dfrac{g_m R_D}{1 + g_m R_S}`, r`With an unbypassed source resistor $R_S$.`],
                        [r`R_{in} = R_1 \parallel R_2`, r`Very high input resistance, since the gate draws no current.`]
                    ]
                },
                r`Compared with a BJT, a FET has much higher input resistance but usually lower gain. A **source follower** (output at the source) is a buffer with gain just below 1.`
            ]
        }
    ],
    quizzes: [
        {
            id: "fe-concepts",
            name: "Understand the ideas",
            description: "FET versus BJT, and the regions.",
            questions: [
                {
                    id: "fe-1", text: "What controls the drain current in a MOSFET?",
                    options: ["The voltage between gate and source", "The current into the gate", "The temperature of the gate", "The resistance of the gate"],
                    solution: "The gate is insulated and works through its electric field, hence the name."
                },
                {
                    id: "fe-2", text: "Which region is a MOSFET in when it is used as a closed switch?",
                    options: ["Triode (ohmic)", "Saturation", "Cut-off", "Active"],
                    why: ["", "That applies to the BJT. For a MOSFET, saturation is the amplifier region.", "That is an open switch.", "That is a BJT name."],
                    solution: r`In triode, $V_{DS}$ is small and the transistor acts as a small resistor $R_{DS(on)}$.`
                },
                {
                    id: "fe-3", text: "What is the drain current in an N-channel JFET with 0 V between gate and source, in saturation?",
                    options: [r`$I_{DSS}$, the largest it is specified for`, "Zero", r`Half of $I_{DSS}$`, r`It depends on $V_{TH}$`],
                    why: ["", "That applies to an enhancement MOSFET.", "", "JFETs have a pinch-off voltage, not a threshold."],
                    solution: "A JFET is on by default, and is turned off with a negative gate voltage."
                },
                {
                    id: "fe-4", text: r`$V_{GS} - V_{TH}$ is doubled in saturation. What happens to $I_D$?`,
                    options: ["It becomes 4 times as large", "It is doubled", "It becomes 8 times as large", "It is unchanged"],
                    solution: r`$I_D = k(V_{GS}-V_{TH})^2$ has a square.`
                },
                {
                    id: "fe-5", text: "Why can the divider resistors for a MOSFET be several MΩ?",
                    options: ["The gate draws no current, so it doesn't load the divider", "The gate needs a lot of current", "High resistance gives higher gain in the transistor", "It protects the drain from high voltage"],
                    solution: "Large resistors give high input resistance and little wasted current."
                }
            ]
        },
        {
            id: "fe-calc",
            name: "Calculate",
            description: r`$k$ is defined by $I_D = k(V_{GS}-V_{TH})^2$ in all of these.`,
            questions: [
                {
                    id: "fe-6", text: r`$k = 0.5\,\text{mA/V}^2$, $V_{TH} = 1\,\text{V}$, $V_{GS} = 4\,\text{V}$, saturation. Find $I_D$ in mA.`, answer: 4.5, unit: "mA",
                    traps: [{ value: 8, hint: "You forgot to subtract the threshold voltage." }, { value: 1.5, hint: "You forgot to square." }, { value: 7.5, hint: "You squared each term: (4 − 1)² is not 4² − 1²." }],
                    solution: r`$I_D = 0.5\,(4-1)^2 = 0.5\cdot9 = 4.5\,\text{mA}$.`
                },
                {
                    id: "fe-7", figure: bias, text: r`$V_{DD} = 15\,\text{V}$, $R_1 = 4\,\text{M}\Omega$, $R_2 = 1\,\text{M}\Omega$. Find $V_{GS}$.`, answer: 3, unit: "V",
                    traps: [{ value: 12, hint: "That is the voltage across R₁." }],
                    solution: r`$V_G = 15\cdot\frac{1}{5} = 3\,\text{V}$, and the source is at 0 V, so $V_{GS} = 3\,\text{V}$.`
                },
                {
                    id: "fe-8", figure: bias, text: r`Same circuit: $V_{GS} = 3\,\text{V}$, $V_{TH} = 1\,\text{V}$, $k = 0.5\,\text{mA/V}^2$, $R_D = 4\,\text{k}\Omega$, $V_{DD} = 15\,\text{V}$. Find $V_{DS}$.`, answer: 7, unit: "V",
                    traps: [{ value: 8, hint: "That is the voltage across R_D. Subtract it from V_DD." }],
                    solution: r`$I_D = 0.5\cdot2^2 = 2\,\text{mA}$. $V_{DS} = 15 - 4\cdot2 = 7\,\text{V}$. Check: $7 \geq 2$, saturation.`
                },
                {
                    id: "fe-9", text: r`$V_{TH} = 2\,\text{V}$, $V_{GS} = 5\,\text{V}$, $V_{DS} = 1\,\text{V}$, $k = 1\,\text{mA/V}^2$. Find $I_D$ in mA.`, answer: 5, unit: "mA",
                    hint: "Check the region first.",
                    traps: [{ value: 9, hint: "You used the saturation formula. V_DS = 1 V is less than V_GS − V_TH = 3 V, so it is in triode." }],
                    solution: r`Triode: $I_D = 1\cdot[2\cdot3\cdot1 - 1^2] = 5\,\text{mA}$.`
                },
                {
                    id: "fe-10", text: r`$k = 1\,\text{mA/V}^2$ and $I_D = 4\,\text{mA}$. Find $g_m$ in mS (mA/V).`, answer: 4, unit: "mS",
                    traps: [{ value: 2, hint: "You forgot the factor 2 in front of the root." }],
                    solution: r`$g_m = 2\sqrt{kI_D} = 2\sqrt{1\cdot4} = 4\,\text{mS}$.`
                },
                {
                    id: "fe-11", figure: amplifier, text: r`$g_m = 4\,\text{mS}$, $R_D = 3\,\text{k}\Omega$, $R_L = 6\,\text{k}\Omega$. Find the voltage gain, with sign.`, answer: -8, unit: "",
                    traps: [{ value: -12, hint: "You forgot the load, which is in parallel with R_D." }, { value: -36, hint: "R_D and R_L are in parallel, not in series." }],
                    solution: r`$R_D \parallel R_L = 2\,\text{k}\Omega$, so $A_v = -4\cdot10^{-3}\cdot2\cdot10^{3} = -8$.`
                },
                {
                    id: "fe-12", text: r`A MOSFET switch has $R_{DS(on)} = 20\,\text{m}\Omega$ and carries 5 A. How much power becomes heat, in W?`, answer: 0.5, unit: "W",
                    traps: [{ value: 0.1, hint: "You forgot to square the current. 0.1 is the voltage drop in volt." }],
                    solution: r`$P = 0.02\cdot5^2 = 0.5\,\text{W}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
