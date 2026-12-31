import type { Chapter } from "$lib/course/types";
import { arrow, circuit, dot, gnd, I, R, term, txt, V, W } from "$lib/course/draw";

const r = String.raw;

const two_sources = (v1: string, r1: string, r3: string, r2: string, v2: string) => circuit(17, 9,
    V(2, 3, 2, 7, v1, "l"), W(2, 3, 2, 2, 3, 2), R(3, 2, 8, 2, r1), R(8, 2, 13, 2, r2), W(13, 2, 14, 2, 14, 3),
    V(14, 3, 14, 7, v2), R(8, 2, 8, 8, r3), W(2, 7, 2, 8, 14, 8, 14, 7), dot(8, 2), dot(8, 8), gnd(8, 8), txt(8, 0.9, "V_A")
);

const mesh = circuit(17, 9,
    V(2, 3, 2, 7, "V_1", "l"), W(2, 3, 2, 2, 3, 2), R(3, 2, 8, 2, "R_1"), R(8, 2, 13, 2, "R_2"), W(13, 2, 14, 2, 14, 3),
    V(14, 3, 14, 7, "V_2"), R(8, 2, 8, 8, "R_3"), W(2, 7, 2, 8, 14, 8, 14, 7),
    arrow(4, 3.4, 6, 3.4, "I_1", "b"), arrow(10.3, 3.4, 12.3, 3.4, "I_2", "b")
);

const thevenin = circuit(13, 8,
    V(2, 2, 2, 6, "V_Th", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "R_Th"), W(8, 1, 9, 1), term(9, 1, "A"), W(2, 6, 2, 7, 9, 7), term(9, 7, "B")
);

const norton = circuit(13, 8,
    I(2, 6, 2, 2, "I_N", "l"), W(2, 2, 2, 1, 9, 1), R(6, 1, 6, 7, "R_N"), term(9, 1, "A"), W(2, 6, 2, 7, 9, 7), term(9, 7, "B"), dot(6, 1), dot(6, 7)
);

const divider = circuit(14, 10,
    V(2, 3, 2, 7, "12 V", "l"), W(2, 3, 2, 1, 7, 1), R(7, 1, 7, 5, "6 kΩ"), R(7, 5, 7, 9, "3 kΩ"), W(2, 7, 2, 9, 11, 9),
    W(7, 5, 11, 5), dot(7, 5), dot(7, 9), term(11, 5, "A"), term(11, 9, "B")
);

export default {
    id: "analysis",
    name: "Circuit analysis methods",
    summary: "Systematic ways to solve larger circuits: node voltages, mesh currents, superposition, Thévenin and Norton.",
    sections: [
        {
            title: "Sources, ideal and real",
            blocks: [
                r`An ideal **voltage source** keeps its voltage no matter how much current is drawn. An ideal **current source** keeps its current no matter which voltage that takes. Real sources behave like an ideal voltage source in series with a small **internal resistance**.`,
                { formulas: [[r`V_{\text{terminal}} = V_{\text{source}} - R_i\,I`, r`The more current you draw, the lower the voltage at the terminals.`]] },
                { idea: r`To "turn off" a source means setting its value to zero. A voltage source of 0 V is a plain **wire** (short circuit). A current source of 0 A is a **gap** (open circuit). You need this for superposition and Thévenin.` },
                {
                    check: {
                        id: "an-c1",
                        text: r`A battery measures 9.0 V unloaded and 8.4 V when it delivers 300 mA. What is its internal resistance?`,
                        answer: 2, unit: "Ω",
                        traps: [{ value: 28, hint: "That is the load resistance, 8.4 V / 0.3 A. The internal resistance only has the lost 0.6 V across it." }, { value: 30, hint: "Use the voltage that disappeared, 9.0 − 8.4 V." }],
                        solution: r`$R_i = \dfrac{9.0 - 8.4}{0.3} = \dfrac{0.6}{0.3} = 2\,\Omega$.`
                    }
                }
            ]
        },
        {
            title: "Node voltage method",
            blocks: [
                r`This is the method to try first. The unknowns are node voltages, and each equation is KCL.`,
                r`1. Choose one node as ground (0 V), usually the bottom wire.
                2. Name the other unknown node voltages, $V_A$, $V_B$ and so on.
                3. Write each current **leaving** the node as (this node − other node) / resistance.
                4. Set the sum of leaving currents to zero and solve.`,
                { figure: two_sources("10 V", "2 kΩ", "4 kΩ", "4 kΩ", "4 V"), caption: "One unknown node, so one equation is enough." },
                {
                    example: r`Find $V_A$ in the figure.`,
                    steps: [
                        r`Currents leaving A to the left, down and to the right: $\dfrac{V_A - 10}{2} + \dfrac{V_A - 0}{4} + \dfrac{V_A - 4}{4} = 0$ (in mA, since resistances are in $\text{k}\Omega$).`,
                        r`Multiply everything by 4: $2V_A - 20 + V_A + V_A - 4 = 0$.`,
                        r`$4V_A = 24$, so $V_A = 6\,\text{V}$.`,
                        r`Check with KCL: in from the left $\frac{10-6}{2} = 2\,\text{mA}$. Out: $\frac64 + \frac{6-4}{4} = 1.5 + 0.5 = 2\,\text{mA}$. Correct.`
                    ]
                },
                { trap: r`Be consistent. If every current is written as leaving, then $V_A$ always comes **first** in the numerator. Mixing $V_A - 10$ and $4 - V_A$ in the same sum is the most common mistake here.` }
            ]
        },
        {
            title: "Mesh current method",
            blocks: [
                r`Here the unknowns are currents that circulate in each loop, and each equation is KVL. It works well when there are few loops and only voltage sources.`,
                { figure: mesh, caption: "Two clockwise mesh currents. R₃ is shared, so it carries I₁ − I₂ downwards." },
                {
                    formulas: [
                        [r`V_1 - R_1 I_1 - R_3 (I_1 - I_2) = 0`, r`Left loop, walking clockwise.`],
                        [r`-V_2 - R_3 (I_2 - I_1) - R_2 I_2 = 0`, r`Right loop, walking clockwise. $V_2$ is passed from plus to minus.`]
                    ]
                },
                { trap: r`The shared resistor carries the **difference** between the two mesh currents. In each loop, that loop's own current comes first.` }
            ]
        },
        {
            title: "Superposition",
            blocks: [
                r`In a circuit with only resistors and independent sources, each source makes its own contribution, and the contributions add up.`,
                r`1. Keep one source and turn off the others (voltage source becomes a wire, current source becomes a gap).
                2. Calculate the voltage or current you want.
                3. Repeat for each source.
                4. Add the results **with signs**.`,
                {
                    example: r`Find $V_A$ in the node method figure using superposition.`,
                    steps: [
                        r`Only 10 V, with the 4 V source replaced by a wire: the two $4\,\text{k}\Omega$ are in parallel, $2\,\text{k}\Omega$. Divider: $10\cdot\frac{2}{2+2} = 5\,\text{V}$.`,
                        r`Only 4 V, with the 10 V source replaced by a wire: $2 \parallel 4 = 1.333\,\text{k}\Omega$. Divider: $4\cdot\frac{1.333}{1.333+4} = 1\,\text{V}$.`,
                        r`Sum: $5 + 1 = 6\,\text{V}$, as before.`
                    ]
                },
                { trap: r`Superposition works for voltage and current but **not for power**, because power depends on the square. Find the total current first, then the power.` }
            ]
        },
        {
            title: "Thévenin and Norton",
            blocks: [
                r`Any network of sources and resistors, seen from two terminals, behaves exactly like **one voltage source in series with one resistor**. That is the Thévenin equivalent. It is very useful when the load changes while the rest stays the same, and we use it for transistor bias later.`,
                { figure: thevenin, caption: "Thévenin equivalent, seen from the terminals A and B." },
                r`1. **$V_{Th}$** is the voltage between A and B with nothing connected (open circuit).
                2. **$R_{Th}$** is the resistance you see into A and B with all independent sources turned off.`,
                { figure: norton, caption: "Norton equivalent: a current source in parallel with the same resistance." },
                {
                    formulas: [
                        [r`R_N = R_{Th}, \quad I_N = \dfrac{V_{Th}}{R_{Th}}`, r`Converting between the two. $I_N$ is the short-circuit current.`],
                        [r`R_L = R_{Th}`, r`Load that receives **maximum power**.`],
                        [r`P_{max} = \dfrac{V_{Th}^2}{4 R_{Th}}`, r`The power it then gets.`]
                    ]
                },
                { figure: divider, caption: "Example: the equivalent of a voltage divider." },
                {
                    example: r`Find the Thévenin equivalent between A and B.`,
                    steps: [
                        r`Open circuit voltage: $V_{Th} = 12\cdot\dfrac{3}{6+3} = 4\,\text{V}$.`,
                        r`Replace the 12 V source with a wire. Now both resistors go from A to B, so they are in **parallel**: $R_{Th} = \dfrac{6\cdot3}{6+3} = 2\,\text{k}\Omega$.`,
                        r`With a $2\,\text{k}\Omega$ load, the output is $4\cdot\frac{2}{2+2} = 2\,\text{V}$.`
                    ]
                },
                { trap: r`With the source turned off, the two divider resistors look like they are still in series. They aren't. Trace the path from A to B: there is one path through each resistor, so they are in parallel.` },
                {
                    check: {
                        id: "an-c2",
                        text: r`A network has $V_{Th} = 10\,\text{V}$ and $R_{Th} = 5\,\text{k}\Omega$. What is the Norton current $I_N$ in mA?`,
                        answer: 2, unit: "mA",
                        solution: r`$I_N = V_{Th}/R_{Th} = 10/5000 = 2\,\text{mA}$.`
                    }
                }
            ]
        }
    ],
    quizzes: [
        {
            id: "an-concepts",
            name: "Understand the ideas",
            description: "Which method, and what the steps mean.",
            questions: [
                {
                    id: "an-1",
                    text: "You are using superposition and need to turn off a current source. What do you replace it with?",
                    options: ["An open circuit (a gap)", "A short circuit (a wire)", "A 1 Ω resistor", "A voltage source of the same value"],
                    why: ["", "That is for voltage sources. A wire lets any current flow, but the source should be 0 A.", "Turned off means exactly zero current.", "Then it would still contribute."],
                    solution: "Zero ampere means nothing can flow, which is a gap."
                },
                {
                    id: "an-2",
                    text: "The node voltage method is built on which law?",
                    options: ["Kirchhoff's current law", "Kirchhoff's voltage law", "The power law", "The voltage divider"],
                    solution: "Each equation says that the currents leaving a node add up to zero. The mesh method uses the voltage law."
                },
                {
                    id: "an-3",
                    text: "For which quantity does superposition NOT work?",
                    options: ["Power", "Voltage across a resistor", "Current in a wire", "Node voltage"],
                    solution: r`Power is $RI^2$, and $(I_1 + I_2)^2$ is not the same as $I_1^2 + I_2^2$.`
                },
                {
                    id: "an-4",
                    text: r`How do you find $V_{Th}$ in the lab?`,
                    options: [
                        "Measure the voltage at the terminals with no load",
                        "Measure the voltage while the terminals are shorted",
                        "Measure the current with no load",
                        "Turn off all sources and use an ohmmeter"
                    ],
                    why: ["", "A short always gives 0 V.", "No load means no current.", "That gives R_Th, not the voltage."],
                    solution: r`Without load there is no current in $R_{Th}$, so there is no voltage drop and all of $V_{Th}$ appears at the terminals.`
                }
            ]
        },
        {
            id: "an-calc",
            name: "Calculate",
            description: "Practise each method once or twice.",
            questions: [
                {
                    id: "an-5", figure: two_sources("12 V", "3 kΩ", "6 kΩ", "6 kΩ", "6 V"),
                    text: r`Find $V_A$ with the node voltage method.`, answer: 7.5, unit: "V",
                    hint: r`$\dfrac{V_A - 12}{3} + \dfrac{V_A}{6} + \dfrac{V_A - 6}{6} = 0$`,
                    solution: r`Multiply by 6: $2V_A - 24 + V_A + V_A - 6 = 0$, so $4V_A = 30$ and $V_A = 7.5\,\text{V}$.`
                },
                {
                    id: "an-6", figure: two_sources("12 V", "3 kΩ", "6 kΩ", "6 kΩ", "6 V"),
                    text: r`In the same circuit ($V_A = 7.5\,\text{V}$), find the current in the $3\,\text{k}\Omega$ resistor from left to right, in mA.`, answer: 1.5, unit: "mA",
                    traps: [{ value: 2.5, hint: "You used V_A / 3 kΩ. The left end of the resistor is at 12 V, not at ground." }, { value: 4, hint: "You used 12 V / 3 kΩ. The right end is at 7.5 V, not at ground." }],
                    solution: r`$I = \dfrac{12 - 7.5}{3000} = 1.5\,\text{mA}$.`
                },
                {
                    id: "an-7", figure: two_sources("12 V", "3 kΩ", "6 kΩ", "6 kΩ", "6 V"),
                    text: r`Use superposition on the same circuit. What does the 12 V source alone contribute to $V_A$?`, answer: 6, unit: "V",
                    hint: "Replace the 6 V source with a wire. The two 6 kΩ resistors are then in parallel.",
                    traps: [{ value: 8, hint: "You removed the 6 V source and left a gap. A voltage source turned off is a wire, so the right 6 kΩ is still there." }],
                    solution: r`$6 \parallel 6 = 3\,\text{k}\Omega$, so the contribution is $12\cdot\frac{3}{3+3} = 6\,\text{V}$. The 6 V source gives the remaining 1.5 V.`
                },
                {
                    id: "an-8",
                    text: r`A divider has 20 V on top, $R_1 = 12\,\text{k}\Omega$ and $R_2 = 8\,\text{k}\Omega$. Find $V_{Th}$ seen across $R_2$.`, answer: 8, unit: "V",
                    traps: [{ value: 12, hint: "That is the voltage across R₁." }],
                    solution: r`$V_{Th} = 20\cdot\dfrac{8}{12+8} = 8\,\text{V}$.`
                },
                {
                    id: "an-9",
                    text: r`Find $R_{Th}$ for the same divider ($12\,\text{k}\Omega$ and $8\,\text{k}\Omega$).`, answer: 4.8, unit: "kΩ",
                    traps: [{ value: 20, hint: "With the source turned off, the resistors are in parallel seen from the output, not in series." }, { value: 8, hint: "The upper resistor also leads to ground, through the turned-off source." }],
                    solution: r`$R_{Th} = \dfrac{12\cdot8}{12+8} = 4.8\,\text{k}\Omega$.`
                },
                {
                    id: "an-10",
                    text: r`A source has $V_{Th} = 12\,\text{V}$ and $R_{Th} = 600\,\Omega$. What is the largest power it can deliver to a load, in mW?`, answer: 60, unit: "mW",
                    traps: [{ value: 240, hint: "You used V²/R. At maximum power, only half the voltage is across the load, which gives the 4 in the denominator." }, { value: 120, hint: "That is the total power including the heat in R_Th. The load gets half." }],
                    solution: r`$P_{max} = \dfrac{12^2}{4\cdot600} = 0.06\,\text{W} = 60\,\text{mW}$.`
                },
                {
                    id: "an-11", figure: mesh,
                    text: r`Let $V_1 = 10\,\text{V}$, $V_2 = 0\,\text{V}$ (a wire), $R_1 = 2\,\text{k}\Omega$, $R_2 = 4\,\text{k}\Omega$, $R_3 = 4\,\text{k}\Omega$. Find the mesh current $I_2$ in mA.`, answer: 1.25, unit: "mA",
                    hint: r`The right loop gives $4(I_2 - I_1) + 4I_2 = 0$.`,
                    traps: [{ value: 2.5, hint: "That is I₁. Half of it goes through R₂." }],
                    solution: r`Right loop: $I_2 = I_1/2$. Left loop: $10 - 2I_1 - 4(I_1 - I_1/2) = 0$ gives $I_1 = 2.5\,\text{mA}$, so $I_2 = 1.25\,\text{mA}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
