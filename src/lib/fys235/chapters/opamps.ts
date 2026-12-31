import type { Chapter } from "$lib/course/types";
import { C, circuit, dot, gnd, opamp, plot, R, term, W } from "$lib/course/draw";

const r = String.raw;

const symbol = circuit(13, 7,
    opamp(4, 3.5), W(2, 2.5, 4, 2.5), W(2, 4.5, 4, 4.5), W(8, 3.5, 10, 3.5), term(2, 2.5, "V_−", "l"), term(2, 4.5, "V_+", "l"), term(10, 3.5, "V_out")
);
const inverting = circuit(18, 9,
    term(1.8, 4, "V_in", "l"), R(2, 4, 6, 4, "R_in"), W(6, 4, 8, 4), dot(6, 4), W(6, 4, 6, 1.5), R(6, 1.5, 13, 1.5, "R_f"), W(13, 1.5, 13, 5), dot(13, 5),
    opamp(8, 5), W(8, 6, 7, 6, 7, 7.5), gnd(7, 7.5), W(12, 5, 15, 5), term(15, 5, "V_out")
);
const non_inverting = circuit(18, 14,
    term(3, 4, "V_in", "l"), W(3, 4, 8, 4), opamp(8, 5, true), W(8, 6, 7, 6, 7, 8.5), dot(7, 8.5), R(7, 8.5, 13, 8.5, "R_f"), W(13, 8.5, 13, 5), dot(13, 5),
    R(7, 8.5, 7, 12.5, "R_g", "l"), gnd(7, 12.5), W(12, 5, 15, 5), term(15, 5, "V_out")
);
const follower = circuit(18, 9,
    term(3, 4, "V_in", "l"), W(3, 4, 8, 4), opamp(8, 5, true), W(8, 6, 7, 6, 7, 8, 13, 8, 13, 5), dot(13, 5), W(12, 5, 15, 5), term(15, 5, "V_out")
);
const summing = circuit(18, 11,
    term(1.8, 4, "V_1", "l"), R(2, 4, 6, 4, "R_1"), term(1.8, 6.6, "V_2", "l"), R(2, 6.6, 6, 6.6, "R_2"), W(6, 6.6, 6, 4), W(6, 4, 8, 4), dot(6, 4), W(6, 4, 6, 1.5),
    R(6, 1.5, 13, 1.5, "R_f"), W(13, 1.5, 13, 5), dot(13, 5), opamp(8, 5), W(8, 6, 7.2, 6, 7.2, 8.5), gnd(7.2, 8.5), W(12, 5, 15, 5), term(15, 5, "V_out")
);
const difference = circuit(18, 13,
    term(1.8, 4, "V_1", "l"), R(2, 4, 6, 4, "R_1"), W(6, 4, 8, 4), dot(6, 4), W(6, 4, 6, 1.5), R(6, 1.5, 13, 1.5, "R_2"), W(13, 1.5, 13, 5), dot(13, 5),
    opamp(8, 5), term(1.8, 7, "V_2", "l"), R(2, 7, 6, 7, "R_1"), W(6, 7, 7, 7, 7, 6, 8, 6), dot(6, 7), R(6, 7, 6, 11, "R_2", "l"), gnd(6, 11), W(12, 5, 15, 5), term(15, 5, "V_out")
);
const integrator = circuit(18, 9,
    term(1.8, 4, "V_in", "l"), R(2, 4, 6, 4, "R"), W(6, 4, 8, 4), dot(6, 4), W(6, 4, 6, 1.8), C(6, 1.8, 13, 1.8, "C"), W(13, 1.8, 13, 5), dot(13, 5),
    opamp(8, 5), W(8, 6, 7, 6, 7, 7.5), gnd(7, 7.5), W(12, 5, 15, 5), term(15, 5, "V_out")
);
const gbw = plot({
    x: [0, 7], y: [0, 110], xlabel: "frequency (Hz, logarithmic)", ylabel: "gain (dB)",
    xticks: [[0, "1"], [1, "10"], [2, "100"], [3, "1k"], [4, "10k"], [5, "100k"], [6, "1M"]], yticks: [[0, "0"], [20, "20"], [60, "60"], [100, "100"]],
    curves: [
        { f: (x) => 100 - 10 * Math.log10(1 + 10 ** (2 * (x - 1))), label: "op-amp alone", at: [2.5, 78], to: 6 },
        { f: (x) => 20 - 10 * Math.log10(1 + 10 ** (2 * (x - 5))), label: "with feedback, gain 10", at: [1.2, 27], dashed: true, to: 6 }
    ]
});

export default {
    id: "opamps",
    name: "Operational amplifiers",
    summary: "Two golden rules solve nearly everything: amplifiers, summing, integration and comparators.",
    sections: [
        {
            title: "What an op-amp is",
            blocks: [
                r`An **operational amplifier** is a ready-made chip with many transistors inside. It measures the difference between its two inputs and amplifies it enormously:`,
                { figure: symbol, caption: "Inverting input (−), non-inverting input (+) and output. The supply pins are usually not drawn." },
                { formulas: [[r`V_{out} = A_{OL}\,(V_+ - V_-)`, r`Open-loop gain $A_{OL}$ is about $10^5$ or more.`]] },
                r`The output can't go outside the supply voltages. With $\pm12\,\text{V}$ supply it stops at about $\pm11\,\text{V}$. This is **saturation** (clipping). A difference of just 0.1 mV may be enough, so the op-amp alone is useless as an amplifier. The trick is **negative feedback**: send some of the output back to the minus input.`,
                {
                    formulas: [
                        [r`R_{in} = \infty`, r`Ideal: no current into the inputs.`],
                        [r`R_{out} = 0`, r`Ideal: the output delivers whatever current is needed.`],
                        [r`A_{OL} = \infty`, r`Ideal: the smallest difference is amplified infinitely.`]
                    ]
                }
            ]
        },
        {
            title: "The two golden rules",
            blocks: [
                { idea: r`**Rule 1:** No current flows into the inputs. $I_+ = I_- = 0$. **Rule 2:** With negative feedback, the output adjusts itself until the inputs are equal. $V_+ = V_-$.` },
                r`Why rule 2? If $V_-$ is slightly too low, the output rises, and the feedback pulls $V_-$ up with it. It stops only when they are equal.`,
                r`Recipe for **any** op-amp circuit with negative feedback:

                1. Find $V_+$.
                2. Set $V_- = V_+$.
                3. Write KCL at the minus input. Remember that no current goes into the op-amp.
                4. Solve for $V_{out}$.
                5. Check that $V_{out}$ is within the supply voltages.`,
                { trap: r`Rule 2 holds **only with negative feedback**, meaning a path from the output to the **minus** input. In a comparator, or with feedback to plus, it doesn't apply.` }
            ]
        },
        {
            title: "Inverting and non-inverting amplifiers",
            blocks: [
                { figure: inverting, caption: "Inverting amplifier." },
                {
                    example: r`Derive the gain of the inverting amplifier.`,
                    steps: [
                        r`$V_+$ is connected to ground: $V_+ = 0$.`,
                        r`Then $V_- = 0$ too. It is called a **virtual ground**: 0 V without being connected to ground.`,
                        r`Current through $R_{in}$: $I = \dfrac{V_{in} - 0}{R_{in}}$. None goes into the op-amp, so all of it continues through $R_f$.`,
                        r`$V_{out} = 0 - R_f I = -\dfrac{R_f}{R_{in}}V_{in}$.`
                    ]
                },
                { figure: non_inverting, caption: "Non-inverting amplifier. The signal goes to the plus input." },
                r`Here $V_- = V_{in}$, and $R_f$ and $R_g$ are a voltage divider from the output: $V_{in} = V_{out}\frac{R_g}{R_g+R_f}$.`,
                {
                    formulas: [
                        [r`A_v = -\dfrac{R_f}{R_{in}}`, r`Inverting. Input resistance is $R_{in}$.`],
                        [r`A_v = 1 + \dfrac{R_f}{R_g}`, r`Non-inverting. Never less than 1. Very high input resistance.`],
                        [r`A_v = 1`, r`**Voltage follower** (buffer): output connected directly to minus.`]
                    ]
                },
                { figure: follower, caption: "Voltage follower. Same voltage out, but without loading the source." },
                { trap: r`Don't forget the $1 +$ in the non-inverting formula, or the minus sign in the inverting one. Look first at which input the signal goes to.` },
                {
                    check: {
                        id: "op-c1", figure: non_inverting, text: r`$R_f = 90\,\text{k}\Omega$, $R_g = 10\,\text{k}\Omega$, $V_{in} = 0.5\,\text{V}$. Find $V_{out}$.`, answer: 5, unit: "V",
                        traps: [{ value: 4.5, hint: "You forgot the 1 + in the gain." }, { value: -4.5, hint: "That is the inverting formula. Here the signal goes to the plus input." }],
                        solution: r`$A_v = 1 + 90/10 = 10$, so $V_{out} = 5\,\text{V}$.`
                    }
                }
            ]
        },
        {
            title: "Doing maths with voltages",
            blocks: [
                { figure: summing, caption: "Summing amplifier. All currents meet at the virtual ground." },
                { figure: difference, caption: "Difference amplifier with two equal pairs of resistors." },
                { figure: integrator, caption: "Integrator. Swap R and C and you get a differentiator." },
                {
                    formulas: [
                        [r`V_{out} = -R_f\left(\dfrac{V_1}{R_1} + \dfrac{V_2}{R_2}\right)`, r`Summing amplifier.`],
                        [r`V_{out} = \dfrac{R_2}{R_1}(V_2 - V_1)`, r`Difference amplifier. Removes noise that is equal on both inputs.`],
                        [r`V_{out}(t) = -\dfrac{1}{RC}\int V_{in}\,dt`, r`Integrator. A constant input gives a ramp.`],
                        [r`V_{out} = -RC\,\dfrac{dV_{in}}{dt}`, r`Differentiator.`]
                    ]
                },
                { trap: r`In the difference amplifier, the voltage on the **plus** side is the one that counts positive.` }
            ]
        },
        {
            title: "Comparator and Schmitt trigger",
            blocks: [
                r`Without feedback, the op-amp only answers yes or no. If $V_+ > V_-$ the output goes to the top, otherwise to the bottom. This is a **comparator**, used for example to turn on a fan when it gets too hot.`,
                r`With noise near the limit the output flickers back and forth. A **Schmitt trigger** solves this with **positive** feedback: it has two limits, one going up and one going down. The distance between them is called **hysteresis**.`,
                { formulas: [[r`V_{\text{limit}} = \pm V_{sat}\,\dfrac{R_1}{R_1 + R_2}`, r`Inverting Schmitt trigger, where $R_1$ goes from the plus input to ground and $R_2$ from the output to the plus input.`]] }
            ]
        },
        {
            title: "Real op-amps",
            blocks: [
                { figure: gbw, caption: "Lower gain gives larger bandwidth. The product is constant." },
                {
                    formulas: [
                        [r`GBW = |A| \cdot f_{c}`, r`**Gain-bandwidth product**. For example 1 MHz for the classic 741. Use the non-inverting gain $1 + R_f/R_{in}$ also for an inverting circuit.`],
                        [r`SR = \left.\dfrac{dV}{dt}\right|_{max}`, r`**Slew rate**, the fastest the output can change, in $\text{V}/\mu\text{s}$.`],
                        [r`f_{max} = \dfrac{SR}{2\pi V_p}`, r`Highest frequency for an undistorted sine with peak value $V_p$ at the **output**.`],
                        [r`CMRR = 20\log\dfrac{A_d}{|A_{cm}|}`, r`How well common signals are suppressed, in dB.`]
                    ]
                },
                r`There is also a small **offset voltage** (a few mV) between the inputs, which gets amplified along with the signal.`
            ]
        }
    ],
    quizzes: [
        {
            id: "op-concepts",
            name: "Understand the ideas",
            description: "The golden rules and when they apply.",
            questions: [
                {
                    id: "op-1", text: r`When can you assume $V_+ = V_-$?`,
                    options: ["When there is negative feedback and the output isn't saturated", "Always", "Only when both inputs are grounded", "When the op-amp is used as a comparator"],
                    solution: "It is the feedback that makes the inputs equal. Without it, or when the output has hit the supply, nothing keeps them together."
                },
                {
                    id: "op-2", text: "What does virtual ground mean?",
                    options: ["The minus input is held at 0 V without being connected to ground", "The minus input is connected to ground with a wire", "The output is 0 V", "The supply has no ground connection"],
                    solution: "Since the plus input is at 0 V and the feedback makes them equal, the minus input is at 0 V too. But no current flows from it to ground."
                },
                {
                    id: "op-3", text: "Why use a voltage follower when the gain is only 1?",
                    options: ["It draws almost no current from the source, but can drive a load", "It turns the signal upside down", "It removes the DC part of the signal", "It increases the voltage slightly"],
                    solution: "It isolates the source from the load, so a voltage divider keeps its voltage even when something is connected."
                },
                {
                    id: "op-4", text: r`A comparator has $V_+ = 2.01\,\text{V}$, $V_- = 2.00\,\text{V}$ and $\pm12\,\text{V}$ supply. What is the output?`,
                    options: ["Close to +12 V", "Close to −12 V", "0.01 V", "0 V"],
                    solution: r`$V_+ > V_-$, and a gain of $10^5$ times 0.01 V is far more than the supply. It stops at the top.`
                },
                {
                    id: "op-5", text: "A constant positive voltage is put on the input of an integrator. What does the output do?",
                    options: ["Falls in a straight line until it saturates", "Stays constant", "Rises exponentially", "Becomes a sine wave"],
                    solution: r`The integral of a constant is a straight line, and the minus sign makes it fall.`
                }
            ]
        },
        {
            id: "op-calc",
            name: "Calculate",
            description: "Remember signs. Assume ideal op-amps unless told otherwise.",
            questions: [
                {
                    id: "op-6", figure: inverting, text: r`$R_{in} = 2\,\text{k}\Omega$, $R_f = 10\,\text{k}\Omega$, $V_{in} = 0.8\,\text{V}$. Find $V_{out}$, with sign.`, answer: -4, unit: "V",
                    traps: [{ value: 4.8, hint: "That is the non-inverting formula." }, { value: -0.16, hint: "The fraction is upside down. R_f goes on top." }],
                    solution: r`$A_v = -10/2 = -5$, so $V_{out} = -5\cdot0.8 = -4\,\text{V}$.`
                },
                {
                    id: "op-7", figure: inverting, text: r`An inverting amplifier should have gain $-20$ and $R_{in} = 4.7\,\text{k}\Omega$. Find $R_f$ in $\text{k}\Omega$.`, answer: 94, unit: "kΩ",
                    solution: r`$R_f = 20\cdot4.7 = 94\,\text{k}\Omega$.`
                },
                {
                    id: "op-8", figure: non_inverting, text: r`A non-inverting amplifier should have gain 11 and $R_g = 2\,\text{k}\Omega$. Find $R_f$ in $\text{k}\Omega$.`, answer: 20, unit: "kΩ",
                    traps: [{ value: 22, hint: "Remember the 1 +. R_f/R_g should be 10, not 11." }],
                    solution: r`$1 + R_f/R_g = 11$ gives $R_f = 10\cdot2 = 20\,\text{k}\Omega$.`
                },
                {
                    id: "op-9", figure: summing, text: r`$R_1 = 10\,\text{k}\Omega$, $R_2 = 5\,\text{k}\Omega$, $R_f = 10\,\text{k}\Omega$, $V_1 = 1\,\text{V}$, $V_2 = 2\,\text{V}$. Find $V_{out}$, with sign.`, answer: -5, unit: "V",
                    traps: [{ value: -3, hint: "The inputs have different resistors, so they are weighted differently." }],
                    solution: r`$V_{out} = -\left(\frac{10}{10}\cdot1 + \frac{10}{5}\cdot2\right) = -(1 + 4) = -5\,\text{V}$.`
                },
                {
                    id: "op-10", figure: difference, text: r`$R_1 = 10\,\text{k}\Omega$, $R_2 = 50\,\text{k}\Omega$, $V_1 = 2.0\,\text{V}$, $V_2 = 2.3\,\text{V}$. Find $V_{out}$, with sign.`, answer: 1.5, unit: "V",
                    solution: r`$V_{out} = \frac{50}{10}(2.3 - 2.0) = 5\cdot0.3 = 1.5\,\text{V}$.`
                },
                {
                    id: "op-11", text: r`A non-inverting amplifier has gain 20, and $V_{in} = 1\,\text{V}$. The output saturates at $\pm11\,\text{V}$. What is $V_{out}$?`, answer: 11, unit: "V",
                    traps: [{ value: 20, hint: "The output can't get higher than its saturation voltage." }],
                    solution: r`$20\cdot1 = 20\,\text{V}$ is not possible. The output stops at $11\,\text{V}$.`
                },
                {
                    id: "op-12", text: r`An op-amp has $GBW = 1\,\text{MHz}$ and is used with non-inverting gain 50. What is the bandwidth in kHz?`, answer: 20, unit: "kHz",
                    solution: r`$f_c = \dfrac{10^6}{50} = 20\,000\,\text{Hz} = 20\,\text{kHz}$.`
                },
                {
                    id: "op-13", text: r`Slew rate is $0.5\,\text{V}/\mu\text{s}$ and the output is a sine with peak value 5 V. What is the highest frequency without distortion, in kHz?`, answer: 0.5e6 / (2 * Math.PI * 5) / 1e3, unit: "kHz",
                    hint: r`$0.5\,\text{V}/\mu\text{s} = 0.5\cdot10^{6}\,\text{V/s}$`,
                    traps: [{ value: 100, hint: "You forgot 2π." }],
                    solution: r`$f = \dfrac{0.5\cdot10^{6}}{2\pi\cdot5} = 15.9\,\text{kHz}$.`
                },
                {
                    id: "op-14", figure: integrator, text: r`$R = 100\,\text{k}\Omega$, $C = 1\,\mu\text{F}$ and the capacitor is empty. $V_{in} = 0.5\,\text{V}$ is constant. What is $V_{out}$ after 0.4 s, with sign?`, answer: -2, unit: "V",
                    traps: [{ value: -0.02, hint: "You multiplied by RC instead of dividing." }],
                    solution: r`$RC = 0.1\,\text{s}$. $V_{out} = -\dfrac{0.5\cdot0.4}{0.1} = -2\,\text{V}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
