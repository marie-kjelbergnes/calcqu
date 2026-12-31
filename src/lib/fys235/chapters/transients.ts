import type { Chapter } from "$lib/course/types";
import { C, circuit, L, plot, R, V, W } from "$lib/course/draw";

const r = String.raw;

const rc = circuit(13, 8,
    V(2, 2, 2, 6, "V_S", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "R"), W(8, 1, 9, 1), C(9, 1, 9, 7, "C"), W(9, 7, 2, 7, 2, 6)
);
const rl = circuit(13, 8,
    V(2, 2, 2, 6, "V_S", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "R"), W(8, 1, 9, 1), L(9, 1, 9, 7, "L"), W(9, 7, 2, 7, 2, 6)
);
const curves = plot({
    x: [0, 5], y: [0, 1], xlabel: "time", ylabel: "voltage across C",
    xticks: [[0, "0"], [1, "τ"], [2, "2τ"], [3, "3τ"], [4, "4τ"], [5, "5τ"]],
    yticks: [[0, "0"], [0.37, "37 %"], [0.63, "63 %"], [1, "100 %"]],
    curves: [
        { f: (t) => 1 - Math.exp(-t), label: "charging", at: [2.3, 0.8] },
        { f: (t) => Math.exp(-t), label: "discharging", at: [2.3, 0.14], dashed: true }
    ]
});

export default {
    id: "transients",
    name: "Capacitors, inductors and time",
    summary: "Components that store energy, and how they behave when something is switched on or off.",
    sections: [
        {
            title: "The capacitor",
            blocks: [
                r`A **capacitor** is two conducting plates with an insulator between them. Push charge onto one plate, and equal charge leaves the other. The more charge stored, the higher the voltage.`,
                {
                    formulas: [
                        [r`Q = C\,V`, r`Charge stored at voltage $V$.`],
                        [r`i = C\,\dfrac{dv}{dt}`, r`Current flows only while the voltage is **changing**.`],
                        [r`W = \tfrac12 C V^2`, r`Energy stored, in joule.`]
                    ]
                },
                { idea: r`A capacitor is like a bucket: current is the flow of water, voltage is the water level. The level can't jump, it takes time to fill. So **the voltage across a capacitor can't change instantly**.` },
                r`Two consequences you will use all the time. With constant DC, after a long wait, $dv/dt = 0$ and no current flows: the capacitor acts as an **open circuit**. At the first moment after switching, an empty capacitor still has 0 V across it, so it acts as a **short circuit**.`,
                {
                    formulas: [
                        [r`C_p = C_1 + C_2`, r`Parallel: they add.`],
                        [r`\dfrac{1}{C_s} = \dfrac{1}{C_1} + \dfrac{1}{C_2}`, r`Series: smaller than the smallest.`]
                    ]
                },
                { trap: r`Capacitors combine the **opposite** way of resistors. Parallel adds, since the plate area gets larger.` }
            ]
        },
        {
            title: "The inductor",
            blocks: [
                r`An **inductor** is a coil of wire. Current through it makes a magnetic field, and changing that field takes a voltage.`,
                {
                    formulas: [
                        [r`v = L\,\dfrac{di}{dt}`, r`Voltage appears only while the current is **changing**.`],
                        [r`W = \tfrac12 L I^2`, r`Energy stored in the magnetic field.`],
                        [r`L_s = L_1 + L_2, \quad \dfrac{1}{L_p} = \dfrac{1}{L_1} + \dfrac{1}{L_2}`, r`Inductors combine like resistors (when their fields don't affect each other).`]
                    ]
                },
                { idea: r`An inductor is like a heavy wheel: it is slow to start and slow to stop. **The current through an inductor can't change instantly.** With constant DC, after a long wait, it acts as a plain wire.` },
                { trap: r`If you suddenly break the current in a coil, $di/dt$ becomes enormous and so does the voltage. That is why relays and motors need a protection diode (flyback diode) across them.` },
                {
                    check: {
                        id: "tr-c1",
                        text: "A capacitor and an inductor have been connected to a DC source for a long time. How do they act?",
                        options: [
                            "The capacitor as a gap, the inductor as a wire",
                            "The capacitor as a wire, the inductor as a gap",
                            "Both as gaps",
                            "Both as wires"
                        ],
                        solution: "Nothing changes any more. No change in voltage means no capacitor current (gap), and no change in current means no inductor voltage (wire)."
                    }
                }
            ]
        },
        {
            title: "Charging through a resistor",
            blocks: [
                { figure: rc, caption: "The resistor limits how fast the capacitor fills." },
                r`At first the capacitor is empty and the whole supply voltage is across $R$, so the current is large. As the capacitor fills, less voltage is left for $R$, so the current falls and charging slows down. The result is an exponential curve.`,
                { figure: curves, caption: "After one time constant, 63 % of the change is done. After five, it is practically finished." },
                {
                    formulas: [
                        [r`\tau = R\,C`, r`**Time constant** in seconds.`],
                        [r`v(t) = V_S\left(1 - e^{-t/\tau}\right)`, r`Charging from 0 V.`],
                        [r`v(t) = V_0\,e^{-t/\tau}`, r`Discharging from $V_0$ to 0 V.`],
                        [r`v(t) = V_\infty + (V_0 - V_\infty)\,e^{-t/\tau}`, r`Works for **every** case: $V_0$ is the start value, $V_\infty$ the final value.`]
                    ]
                },
                r`If you remember only one, remember the last. The same formula works for the current in an inductor.`,
                {
                    example: r`$R = 10\,\text{k}\Omega$, $C = 100\,\mu\text{F}$, $V_S = 5\,\text{V}$, and the capacitor is empty at $t = 0$. When does it reach 3 V?`,
                    steps: [
                        r`$\tau = 10\cdot10^{3}\cdot100\cdot10^{-6} = 1\,\text{s}$.`,
                        r`$3 = 5(1 - e^{-t/1})$, so $e^{-t} = 1 - 0.6 = 0.4$.`,
                        r`Take the natural logarithm: $t = -\ln 0.4 = 0.916\,\text{s}$.`,
                        r`Check: 3 V is 60 %, just under the 63 % reached at $\tau = 1\,\text{s}$. Reasonable.`
                    ]
                },
                { trap: r`Use $\ln$, not $\log$ (base 10), on the calculator.` }
            ]
        },
        {
            title: "Inductor with a resistor",
            blocks: [
                { figure: rl, caption: "The current builds up gradually." },
                {
                    formulas: [
                        [r`\tau = \dfrac{L}{R}`, r`Time constant. Note that $R$ is in the **denominator**.`],
                        [r`i(t) = \dfrac{V_S}{R}\left(1 - e^{-t/\tau}\right)`, r`Current after switch-on, from zero.`]
                    ]
                },
                r`Larger $R$ makes an RC circuit slower but an RL circuit faster.`,
                {
                    check: {
                        id: "tr-c2",
                        text: r`$L = 50\,\text{mH}$ and $R = 100\,\Omega$ in series. Find the time constant in ms.`,
                        answer: 0.5, unit: "ms",
                        traps: [{ value: 5000, hint: "You multiplied. For inductors τ = L/R." }, { value: 2e6, hint: "You have turned the fraction upside down." }],
                        solution: r`$\tau = \dfrac{50\cdot10^{-3}}{100} = 5\cdot10^{-4}\,\text{s} = 0.5\,\text{ms}$.`
                    }
                }
            ]
        }
    ],
    quizzes: [
        {
            id: "tr-concepts",
            name: "Understand the ideas",
            description: "What can and can't change suddenly.",
            questions: [
                {
                    id: "tr-1",
                    text: "Which of these can NOT jump instantly?",
                    options: ["The voltage across a capacitor", "The current through a capacitor", "The voltage across an inductor", "The voltage across a resistor"],
                    solution: r`$i = C\,dv/dt$: a voltage jump would need infinite current. The capacitor current itself may jump freely.`
                },
                {
                    id: "tr-2",
                    text: "An empty capacitor is connected to a battery through a resistor. When is the current largest?",
                    options: ["At the very start", "After one time constant", "When the capacitor is full", "It is constant the whole time"],
                    solution: r`At the start the capacitor has 0 V, so all the voltage is across $R$ and $I = V_S/R$.`
                },
                {
                    id: "tr-3",
                    text: "How far has a capacitor charged after one time constant?",
                    options: ["About 63 % of the way", "About 37 % of the way", "50 % of the way", "100 % of the way"],
                    why: ["", "37 % is what remains.", "Half is reached a bit earlier, at 0.69τ.", "That takes about 5τ."],
                    solution: r`$1 - e^{-1} = 0.632$.`
                },
                {
                    id: "tr-4",
                    text: r`You double both $R$ and $C$ in an RC circuit. What happens to the time constant?`,
                    options: ["It becomes 4 times as long", "It becomes twice as long", "It stays the same", "It is halved"],
                    solution: r`$\tau = (2R)(2C) = 4RC$.`
                }
            ]
        },
        {
            id: "tr-calc",
            name: "Calculate",
            description: "Combining, storing and charging.",
            questions: [
                {
                    id: "tr-5", text: r`Find the total capacitance of $3\,\mu\text{F}$ and $6\,\mu\text{F}$ in **series**.`, answer: 2, unit: "µF",
                    traps: [{ value: 9, hint: "That is for parallel. Capacitors combine the opposite way of resistors." }],
                    solution: r`$\dfrac{3\cdot6}{3+6} = 2\,\mu\text{F}$.`
                },
                {
                    id: "tr-6", text: r`How much energy is stored in $1000\,\mu\text{F}$ at $20\,\text{V}$, in J?`, answer: 0.2, unit: "J",
                    traps: [{ value: 0.4, hint: "You forgot the factor ½." }, { value: 0.01, hint: "You forgot to square the voltage." }],
                    solution: r`$W = \frac12\cdot10^{-3}\cdot20^2 = 0.2\,\text{J}$.`
                },
                {
                    id: "tr-7", text: r`$R = 47\,\text{k}\Omega$ and $C = 10\,\mu\text{F}$. Find the time constant in seconds.`, answer: 0.47, unit: "s",
                    solution: r`$\tau = 47\cdot10^{3}\cdot10\cdot10^{-6} = 0.47\,\text{s}$.`
                },
                {
                    id: "tr-8", figure: rc,
                    text: r`$V_S = 10\,\text{V}$, $\tau = 2\,\text{ms}$ and the capacitor starts empty. What is its voltage after 3 ms?`, answer: 10 * (1 - Math.exp(-1.5)), unit: "V",
                    traps: [{ value: 10 * Math.exp(-1.5), hint: "That is what remains to be charged (the voltage across R). Use 1 − e^(−t/τ)." }, { value: 10 * (1 - Math.exp(-2 / 3)), hint: "The exponent is t/τ, not τ/t." }],
                    solution: r`$v = 10(1 - e^{-3/2}) = 10(1 - 0.2231) = 7.769\,\text{V}$.`
                },
                {
                    id: "tr-9",
                    text: r`A capacitor at 12 V discharges with $\tau = 0.5\,\text{s}$. How long until it reaches 3 V, in seconds?`, answer: 0.5 * Math.log(4), unit: "s",
                    hint: r`$3 = 12\,e^{-t/0.5}$. Isolate the exponential, then take $\ln$.`,
                    traps: [{ value: 0.5 * Math.log10(4), hint: "You used log base 10. Use ln." }, { value: Math.log(4), hint: "You have t/τ. Multiply by τ." }],
                    solution: r`$e^{-t/0.5} = 0.25$, so $t = -0.5\ln 0.25 = 0.693\,\text{s}$.`
                },
                {
                    id: "tr-10",
                    text: r`A capacitor is already at 2 V when it is connected through a resistor to 10 V. What is its voltage after exactly one time constant?`, answer: 10 - 8 * Math.exp(-1), unit: "V",
                    hint: r`$v = V_\infty + (V_0 - V_\infty)e^{-t/\tau}$`,
                    traps: [{ value: 10 * (1 - Math.exp(-1)), hint: "That assumes it starts at 0 V. It starts at 2 V." }, { value: 8 * (1 - Math.exp(-1)), hint: "That is the change. Add the 2 V it started with." }],
                    solution: r`$v = 10 + (2 - 10)e^{-1} = 10 - 2.943 = 7.057\,\text{V}$.`
                },
                {
                    id: "tr-11", figure: rl,
                    text: r`$V_S = 12\,\text{V}$, $R = 60\,\Omega$, $L = 30\,\text{mH}$. What is the current after a long time, in mA?`, answer: 200, unit: "mA",
                    hint: "What does an inductor act like when nothing changes?",
                    solution: r`The inductor acts as a wire, so $I = 12/60 = 0.2\,\text{A} = 200\,\text{mA}$. The value of $L$ only decides how fast it gets there.`
                }
            ]
        }
    ]
} satisfies Chapter;
