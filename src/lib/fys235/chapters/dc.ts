import type { Chapter } from "$lib/course/types";
import { arrow, circuit, dot, gnd, R, term, txt, V, W } from "$lib/course/draw";

const r = String.raw;

const simple = circuit(12, 8,
    V(2, 2, 2, 6, "V", "l"), W(2, 2, 2, 1, 8, 1, 8, 2), R(8, 2, 8, 6, "R"), W(8, 6, 8, 7, 2, 7, 2, 6),
    arrow(4, 1, 5.4, 1, "I"), txt(6.9, 2.6, "+"), txt(6.9, 5.4, "−")
);

const series = (v: string, a: string, b: string, out = "") => circuit(13, 10,
    V(2, 3, 2, 7, v, "l"), W(2, 3, 2, 1, 7, 1), R(7, 1, 7, 5, a), R(7, 5, 7, 9, b), W(7, 9, 2, 9, 2, 7),
    ...(out ? [dot(7, 5), W(7, 5, 10, 5), term(10, 5, out)] : [])
);

const parallel = (v: string, a: string, b: string) => circuit(14, 8,
    V(2, 2, 2, 6, v, "l"), W(2, 2, 2, 1, 11, 1, 11, 2), R(7, 1, 7, 7, a), R(11, 1, 11, 7, b),
    W(11, 7, 2, 7, 2, 6), dot(7, 1), dot(7, 7)
);

const mixed = circuit(16, 9,
    V(2, 2, 2, 7, "12 V", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "2 kΩ"), W(8, 1, 13, 1),
    R(8, 1, 8, 8, "6 kΩ"), R(13, 1, 13, 8, "3 kΩ"), W(13, 8, 2, 8, 2, 7), dot(8, 1), dot(8, 8)
);

const kcl = circuit(12, 7,
    W(1, 3.5, 11, 3.5), W(6, 3.5, 6, 6.5), dot(6, 3.5),
    arrow(2, 3.5, 4, 3.5, "I_1"), arrow(10, 3.5, 8, 3.5, "I_2"), arrow(6, 4.3, 6, 5.8, "I_3")
);

export default {
    id: "dc",
    name: "DC circuits: the basics",
    summary: "Voltage, current, resistance and power. Kirchhoff's two laws, series and parallel, and the voltage divider.",
    sections: [
        {
            title: "Charge, current and voltage",
            blocks: [
                r`Metals contain electrons that are free to move. When they drift in one direction we have an electric **current**. Current is the amount of charge that passes a point per second:`,
                { formulas: [[r`I = \dfrac{Q}{t}`, r`1 ampere is 1 coulomb per second.`]] },
                r`Charge doesn't move without a push. **Voltage** is the energy given to each coulomb of charge between two points. A 9 V battery gives every coulomb 9 joules on the way from minus to plus inside the battery, and the circuit uses up those 9 joules on the way around.`,
                { idea: r`Think of water in pipes. Voltage is a **pressure difference**, current is the **flow**, and resistance is a **narrow pipe**. Pressure is always between two points, flow is through one point. So we say voltage **across** a component and current **through** it.` },
                r`**Ground** (the symbol with three lines) is the point we choose to call 0 V. When someone says "the voltage at node A is 5 V" they mean 5 V compared with ground.`,
                { trap: r`Current direction is defined as the way **positive** charge would flow, from plus to minus outside the source. Electrons really move the opposite way. Always use the conventional direction in calculations.` },
                {
                    check: {
                        id: "dc-c1",
                        text: r`A charge of $0.6\,\text{C}$ passes a point in 2 minutes. What is the current in mA?`,
                        answer: 5, unit: "mA",
                        hint: "Time must be in seconds.",
                        traps: [{ value: 300, hint: "You divided by 2. Convert 2 minutes to 120 seconds first." }],
                        solution: r`$I = \dfrac{Q}{t} = \dfrac{0.6}{120} = 0.005\,\text{A} = 5\,\text{mA}$.`
                    }
                }
            ]
        },
        {
            title: "Resistance and Ohm's law",
            blocks: [
                r`A **resistor** limits current. For a resistor, voltage and current are proportional:`,
                {
                    formulas: [
                        [r`V = R\,I`, r`Ohm's law. Rearranged: $I = V/R$ and $R = V/I$.`],
                        [r`R = \rho\,\dfrac{l}{A}`, r`Resistance of a wire: resistivity $\rho$, length $l$, cross-section $A$. Longer means more resistance, thicker means less.`]
                    ]
                },
                { figure: simple, caption: "Current flows out of the plus pole and enters the resistor at its + end." },
                r`The end of the resistor where current **enters** has the higher voltage. This sign rule is used in everything that follows.`,
                { trap: r`$V$ in Ohm's law is the voltage across **that resistor**, not automatically the supply voltage. If a 12 V supply feeds two components in series, neither of them has all 12 V.` },
                {
                    check: {
                        id: "dc-c2",
                        text: r`A resistor has $10\,\text{V}$ at one end and $4\,\text{V}$ at the other, both measured from ground. $R = 2\,\text{k}\Omega$. Find the current in mA.`,
                        answer: 3, unit: "mA",
                        hint: "What is the voltage across the resistor?",
                        traps: [
                            { value: 5, hint: "You used 10 V. Ohm's law needs the difference between the two ends." },
                            { value: 7, hint: "You added the voltages. Voltage across something is the difference between its ends." }
                        ],
                        solution: r`The voltage across it is $10 - 4 = 6\,\text{V}$, so $I = 6/2000 = 3\,\text{mA}$, flowing from the 10 V end to the 4 V end.`
                    }
                }
            ]
        },
        {
            title: "Power",
            blocks: [
                r`Power is energy per second. In a resistor all of it becomes heat, so power decides whether a component survives.`,
                {
                    formulas: [
                        [r`P = V\,I`, r`Always true, for any component.`],
                        [r`P = R\,I^2`, r`For resistors, when you know the current.`],
                        [r`P = \dfrac{V^2}{R}`, r`For resistors, when you know the voltage across it.`]
                    ]
                },
                r`The last two are just $P = VI$ with Ohm's law inserted. A common small resistor tolerates $\tfrac14\,\text{W}$. In a design, choose a rating of about twice what you calculate.`,
                {
                    example: r`A $220\,\Omega$ resistor has $5\,\text{V}$ across it. Can it be a $\tfrac14\,\text{W}$ type?`,
                    steps: [
                        r`We know the voltage, so use $P = V^2/R$.`,
                        r`$P = \dfrac{5^2}{220} = 0.1136\,\text{W}$.`,
                        r`That is below $0.25\,\text{W}$, with a factor of two in margin. Yes.`
                    ]
                },
                { trap: r`Remember the square. If the voltage doubles, the power becomes **four** times as large.` }
            ]
        },
        {
            title: "Kirchhoff's laws",
            blocks: [
                r`Two simple laws solve every circuit in this course.`,
                r`**Kirchhoff's current law (KCL):** the current into a node equals the current out of it. Charge doesn't pile up. A **node** is all the wire joined together without passing through a component.`,
                { figure: kcl, caption: "What goes in must come out: I₁ + I₂ = I₃." },
                r`**Kirchhoff's voltage law (KVL):** if you walk around any closed loop and add up all the voltage rises and drops, you get zero. It is like walking in hilly terrain, you end at the height where you started.`,
                {
                    formulas: [
                        [r`\sum I_{\text{in}} = \sum I_{\text{out}}`, r`KCL, at a node.`],
                        [r`\sum V = 0`, r`KVL, around a loop.`]
                    ]
                },
                r`How to get the signs right in KVL:

                1. Choose a direction to walk, for example clockwise.
                2. If you go through a component from minus to plus, the voltage rises: write $+$.
                3. If you go from plus to minus, the voltage drops: write $-$.`,
                {
                    example: r`A 9 V battery feeds two resistors in series, $R_1 = 1\,\text{k}\Omega$ and $R_2 = 2\,\text{k}\Omega$. Find the current.`,
                    steps: [
                        r`Let $I$ flow clockwise, out of the plus pole. Walk the same way.`,
                        r`KVL: $+9 - R_1 I - R_2 I = 0$.`,
                        r`$I = \dfrac{9}{R_1 + R_2} = \dfrac{9}{3000} = 3\,\text{mA}$.`,
                        r`Check: drops are $3\,\text{V} + 6\,\text{V} = 9\,\text{V}$. It adds up.`
                    ]
                },
                { idea: r`If a current comes out **negative**, nothing is wrong. It only means the real direction is opposite to the arrow you drew. Don't turn the arrow halfway through, just keep the minus sign.` },
                {
                    check: {
                        id: "dc-c3",
                        text: r`In the node figure, $I_1 = 5\,\text{mA}$ goes in and $I_3 = 3\,\text{mA}$ goes out. The arrow for $I_2$ points **into** the node. Find $I_2$ in mA, with sign.`,
                        answer: -2, unit: "mA",
                        hint: r`$I_1 + I_2 = I_3$.`,
                        traps: [{ value: 8, hint: "You added all of them. Put currents in on one side and currents out on the other." }],
                        solution: r`$5 + I_2 = 3$ gives $I_2 = -2\,\text{mA}$. In reality 2 mA flows out of the node, opposite to the arrow.`
                    }
                }
            ]
        },
        {
            title: "Series and parallel",
            blocks: [
                r`**Series**: components follow each other with nothing connected in between. They have the **same current**. **Parallel**: components share both end nodes. They have the **same voltage**.`,
                { figure: parallel("V", "R_1", "R_2"), caption: "Parallel: both resistors are connected between the same two nodes." },
                {
                    formulas: [
                        [r`R_s = R_1 + R_2 + \dots`, r`Series. The total is **larger** than the largest.`],
                        [r`\dfrac{1}{R_p} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \dots`, r`Parallel. The total is **smaller** than the smallest.`],
                        [r`R_p = R_1 \parallel R_2 = \dfrac{R_1 R_2}{R_1 + R_2}`, r`Shortcut for exactly **two** in parallel.`]
                    ]
                },
                {
                    example: r`In the figure below, find the current delivered by the 12 V source.`,
                    steps: [
                        r`Start farthest from the source. $6\,\text{k}\Omega$ and $3\,\text{k}\Omega$ share both nodes: $\dfrac{6\cdot3}{6+3} = 2\,\text{k}\Omega$.`,
                        r`That is in series with $2\,\text{k}\Omega$: total $4\,\text{k}\Omega$.`,
                        r`$I = 12\,\text{V}/4\,\text{k}\Omega = 3\,\text{mA}$.`
                    ]
                },
                { figure: mixed, caption: "Combine from the far end and work back towards the source." },
                { trap: r`After $\frac{1}{R_1} + \frac{1}{R_2}$, many forget to turn the result upside down. Quick check: is the parallel result smaller than the smallest resistor? If not, it is wrong.` }
            ]
        },
        {
            title: "Voltage and current dividers",
            blocks: [
                r`Two resistors in series share the voltage in proportion to their size. This **voltage divider** is the most used building block in the course: it sets the bias of transistors and the gain of op-amps.`,
                { figure: series("V_in", "R_1", "R_2", "V_out"), caption: "Voltage divider. The output is taken across R₂." },
                {
                    formulas: [
                        [r`V_{out} = V_{in}\,\dfrac{R_2}{R_1 + R_2}`, r`Voltage divider. The resistor you measure **across** goes on top.`],
                        [r`I_1 = I\,\dfrac{R_2}{R_1 + R_2}`, r`Current divider for two parallel resistors. Here the **other** resistor goes on top, since most current takes the easiest path.`]
                    ]
                },
                { trap: r`The voltage divider formula only holds when nothing draws current from the output. If a load $R_L$ is connected, first replace $R_2$ with $R_2 \parallel R_L$.` },
                {
                    check: {
                        id: "dc-c4",
                        text: r`A divider has $V_{in} = 10\,\text{V}$, $R_1 = 3\,\text{k}\Omega$ (top) and $R_2 = 2\,\text{k}\Omega$ (bottom, output across it). Find $V_{out}$.`,
                        answer: 4, unit: "V",
                        traps: [
                            { value: 6, hint: "That is the voltage across R₁. The output is across R₂, so R₂ goes on top of the fraction." },
                            { value: 6.667, hint: "The denominator should be the sum R₁ + R₂, not only R₁." }
                        ],
                        solution: r`$V_{out} = 10\cdot\dfrac{2}{3+2} = 4\,\text{V}$. The remaining 6 V is across $R_1$.`
                    }
                }
            ]
        }
    ],
    quizzes: [
        {
            id: "dc-concepts",
            name: "Understand the ideas",
            description: "No calculator needed.",
            questions: [
                {
                    id: "dc-1",
                    text: "Two different resistors are connected in series. What do they always have in common?",
                    options: ["The current through them", "The voltage across them", "The power they use", "Nothing"],
                    why: ["", "Equal voltage is the rule for parallel. In series the larger resistor takes more voltage.", "Power is RI². The current is equal but R is different.", "There is only one path, so something has to be equal."],
                    solution: "There is only one path, so all charge that passes one resistor also passes the other."
                },
                {
                    id: "dc-2",
                    text: "You add one more resistor in parallel with an existing one. What happens to the total resistance?",
                    options: ["It decreases", "It increases", "It stays the same", "It depends on the size of the new resistor"],
                    why: ["", "That is what happens in series.", "The new resistor gives current an extra path, so something changes.", "The size decides how much it changes, but not in which direction."],
                    solution: "Another path makes it easier for current to flow, however large the new resistor is."
                },
                {
                    id: "dc-3",
                    text: r`The voltage across a fixed resistor is tripled. What happens to its power?`,
                    options: ["It becomes 9 times as large", "It becomes 3 times as large", "It becomes 6 times as large", "It stays the same"],
                    why: ["", "The current also triples, so power gets a factor 3 twice.", "The factors multiply, they don't add: 3 · 3.", "Both voltage and current increase."],
                    solution: r`$P = V^2/R$, so tripling $V$ gives $3^2 = 9$ times the power.`
                },
                {
                    id: "dc-4",
                    text: "What does it mean when you calculate a current of −4 mA?",
                    options: [
                        "4 mA flows opposite to the arrow you drew",
                        "You have made a calculation mistake",
                        "The current is too small to flow",
                        "The electrons move the wrong way in the source"
                    ],
                    solution: "The direction you draw is only a guess. The sign tells you whether the guess was right."
                },
                {
                    id: "dc-5",
                    text: r`$1\,\Omega$ and $1\,\text{M}\Omega$ are in parallel. About how large is the total resistance?`,
                    options: [r`Slightly less than $1\,\Omega$`, r`About $1\,\text{M}\Omega$`, r`About $500\,\text{k}\Omega$`, r`Slightly more than $1\,\Omega$`],
                    why: ["", "Almost no current takes that path.", "Averages don't apply to parallel resistors.", "A parallel combination is always smaller than the smallest."],
                    solution: r`Nearly all current goes through $1\,\Omega$. The big one adds a tiny extra path, so the total is just below $1\,\Omega$.`
                }
            ]
        },
        {
            id: "dc-calc",
            name: "Calculate",
            description: "Ohm's law, Kirchhoff, series, parallel and dividers.",
            questions: [
                {
                    id: "dc-6", figure: series("15 V", "1 kΩ", "4 kΩ"),
                    text: "Find the current in the circuit, in mA.", answer: 3, unit: "mA",
                    solution: r`Series: $R = 1 + 4 = 5\,\text{k}\Omega$, so $I = 15/5000 = 3\,\text{mA}$.`
                },
                {
                    id: "dc-7", figure: series("15 V", "1 kΩ", "4 kΩ"),
                    text: r`What is the voltage across the $4\,\text{k}\Omega$ resistor?`, answer: 12, unit: "V",
                    traps: [{ value: 3, hint: "That is the voltage across the 1 kΩ resistor." }],
                    solution: r`$V = RI = 4000\cdot0.003 = 12\,\text{V}$. The divider formula gives the same: $15\cdot\frac45 = 12\,\text{V}$.`
                },
                {
                    id: "dc-8",
                    text: r`Find the total resistance of $4\,\text{k}\Omega$ and $12\,\text{k}\Omega$ in parallel.`, answer: 3, unit: "kΩ",
                    traps: [
                        { value: 16, hint: "That is the series total. Parallel must be smaller than 4 kΩ." },
                        { value: 1 / 3, hint: "You have found 1/R. Turn it upside down." }
                    ],
                    solution: r`$\dfrac{4\cdot12}{4+12} = \dfrac{48}{16} = 3\,\text{k}\Omega$. It is smaller than 4, as it should be.`
                },
                {
                    id: "dc-9", figure: parallel("12 V", "4 kΩ", "12 kΩ"),
                    text: "Find the total current from the source, in mA.", answer: 4, unit: "mA",
                    hint: "Both resistors have the full 12 V across them.",
                    traps: [{ value: 0.75, hint: "You used the series total 16 kΩ. These are in parallel." }],
                    solution: r`$I_1 = 12/4000 = 3\,\text{mA}$ and $I_2 = 12/12000 = 1\,\text{mA}$. KCL: $3 + 1 = 4\,\text{mA}$.`
                },
                {
                    id: "dc-10", figure: mixed,
                    text: r`The source delivers 3 mA (from the walkthrough). How much of it flows through the $3\,\text{k}\Omega$ resistor, in mA?`, answer: 2, unit: "mA",
                    hint: "Current divider, or find the voltage over the parallel part first.",
                    traps: [
                        { value: 1, hint: "That is the current in the 6 kΩ resistor. The smaller resistor gets the larger current." },
                        { value: 1.5, hint: "The current only splits evenly when the resistors are equal." }
                    ],
                    solution: r`The parallel part has $3\,\text{mA}\cdot2\,\text{k}\Omega = 6\,\text{V}$ across it, so $I = 6/3000 = 2\,\text{mA}$.`
                },
                {
                    id: "dc-11",
                    text: r`A $470\,\Omega$ resistor carries $20\,\text{mA}$. How much power does it use, in mW?`, answer: 188, unit: "mW",
                    hint: r`$P = RI^2$`,
                    traps: [{ value: 9400, hint: "You forgot to square the current." }],
                    solution: r`$P = 470\cdot(0.02)^2 = 0.188\,\text{W} = 188\,\text{mW}$.`
                },
                {
                    id: "dc-12",
                    text: r`A divider with $R_1 = R_2 = 10\,\text{k}\Omega$ on 12 V gives 6 V with no load. What is the output when a load of $10\,\text{k}\Omega$ is connected across $R_2$?`,
                    answer: 4, unit: "V",
                    hint: r`Replace $R_2$ with $R_2 \parallel R_L$.`,
                    traps: [{ value: 6, hint: "That is without the load. The load is in parallel with R₂ and changes the divider." }],
                    solution: r`$R_2 \parallel R_L = 5\,\text{k}\Omega$, so $V_{out} = 12\cdot\dfrac{5}{10+5} = 4\,\text{V}$. The load pulls the output down.`
                }
            ]
        },
        {
            id: "dc-slips",
            name: "Avoid the slip",
            description: "Questions where the obvious answer is usually wrong.",
            questions: [
                {
                    id: "dc-13",
                    text: r`Three resistors of $3\,\text{k}\Omega$, $3\,\text{k}\Omega$ and $3\,\text{k}\Omega$ are in parallel. Find the total resistance.`, answer: 1, unit: "kΩ",
                    hint: "The product over sum shortcut only works for two at a time.",
                    traps: [{ value: 3, hint: "You used product over sum with three resistors. The shortcut only holds for two." }, { value: 9, hint: "That is the series total." }],
                    solution: r`$\dfrac{1}{R} = \dfrac13 + \dfrac13 + \dfrac13 = 1$, so $R = 1\,\text{k}\Omega$. In general, $n$ equal resistors give $R/n$.`
                },
                {
                    id: "dc-14",
                    text: r`A lamp marked 12 V, 6 W is lit normally. What is its resistance while lit?`, answer: 24, unit: "Ω",
                    traps: [{ value: 2, hint: "You calculated V/P. Use R = V²/P, or find the current first." }, { value: 0.5, hint: "That is the current in ampere. One more step: R = V/I." }],
                    solution: r`$R = \dfrac{V^2}{P} = \dfrac{144}{6} = 24\,\Omega$. Or: $I = 6/12 = 0.5\,\text{A}$ and $R = 12/0.5 = 24\,\Omega$.`
                },
                {
                    id: "dc-15",
                    text: r`A resistor is connected from a $+5\,\text{V}$ node to a $-5\,\text{V}$ node. $R = 5\,\text{k}\Omega$. Find the current in mA.`, answer: 2, unit: "mA",
                    traps: [{ value: 1, hint: "You used 5 V. The difference between +5 V and −5 V is 10 V." }, { value: 0, hint: "The voltages don't cancel. The difference is 5 − (−5)." }],
                    solution: r`$V = 5 - (-5) = 10\,\text{V}$, so $I = 10/5000 = 2\,\text{mA}$.`
                },
                {
                    id: "dc-16",
                    text: r`A resistor is short-circuited by a plain wire in parallel with it. What is the current through the resistor?`,
                    options: ["Zero", "The same as before", "Very large", "Half of what it was"],
                    why: ["", "The voltage across it has changed.", "The current in the wire may be large, but not in the resistor.", "A wire has 0 Ω, so the split isn't even."],
                    solution: r`An ideal wire has 0 V across it. The resistor shares its nodes, so it also has 0 V, and $I = 0/R = 0$.`
                }
            ]
        }
    ]
} satisfies Chapter;
