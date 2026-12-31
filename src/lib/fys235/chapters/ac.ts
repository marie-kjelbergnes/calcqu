import type { Chapter } from "$lib/course/types";
import { AC, C, circuit, L, plot, R, W } from "$lib/course/draw";

const r = String.raw;

const rlc = circuit(17, 8,
    AC(2, 2, 2, 6, "V", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 7, 1, "R"), L(7, 1, 12, 1, "L"), W(12, 1, 14, 1), C(14, 1, 14, 7, "C"), W(14, 7, 2, 7, 2, 6)
);
const rc = circuit(13, 8,
    AC(2, 2, 2, 6, "V", "l"), W(2, 2, 2, 1, 3, 1), R(3, 1, 8, 1, "R"), W(8, 1, 9, 1), C(9, 1, 9, 7, "C"), W(9, 7, 2, 7, 2, 6)
);
const sine = plot({
    x: [0, 2], y: [-1.15, 1.15], xlabel: "time", ylabel: "voltage",
    xticks: [[0, "0"], [0.5, "T/2"], [1, "T"], [1.5, "3T/2"], [2, "2T"]],
    yticks: [[-1, "−Vp"], [0, "0"], [1, "Vp"]],
    curves: [
        { f: (t) => Math.sin(2 * Math.PI * t) },
        { f: () => Math.SQRT1_2, label: "RMS = 0.707 Vp", at: [0.5, 0.78], dashed: true }
    ]
});
const phase = plot({
    x: [0, 2], y: [-1.15, 1.15], xlabel: "time", ylabel: "voltage and current in a capacitor",
    xticks: [[0, "0"], [0.25, "T/4"], [1, "T"], [2, "2T"]],
    curves: [
        { f: (t) => Math.sin(2 * Math.PI * t), label: "v", at: [0.35, 0.92] },
        { f: (t) => 0.7 * Math.cos(2 * Math.PI * t), label: "i", at: [0.06, 0.78], dashed: true }
    ]
});
const resonance = plot({
    x: [0.2, 3], y: [0, 1.1], xlabel: "f / f₀", ylabel: "current",
    xticks: [[0.5, "0.5"], [1, "1"], [2, "2"], [3, "3"]],
    yticks: [[0, "0"], [1, "V/R"]],
    curves: [
        { f: (x) => 1 / Math.hypot(1, 1.5 * (x - 1 / x)), label: "low Q", at: [1.65, 0.6] },
        { f: (x) => 1 / Math.hypot(1, 8 * (x - 1 / x)), label: "high Q", at: [1.24, 0.42], dashed: true }
    ]
});

export default {
    id: "ac",
    name: "AC circuits and RLC",
    summary: "Sine waves, RMS, phase, impedance with complex numbers, resonance and AC power.",
    sections: [
        {
            title: "Describing a sine wave",
            blocks: [
                r`**AC** (alternating current) changes direction all the time, usually as a sine wave.`,
                { figure: sine, caption: "Two periods of a sine. Vp is the peak value and T is the period." },
                {
                    formulas: [
                        [r`v(t) = V_p \sin(\omega t + \varphi)`, r`Peak value $V_p$, angular frequency $\omega$, phase $\varphi$.`],
                        [r`f = \dfrac{1}{T}`, r`Frequency in Hz.`],
                        [r`\omega = 2\pi f`, r`Angular frequency in rad/s.`],
                        [r`V_{pp} = 2 V_p`, r`Peak-to-peak, from top to bottom. Easiest to read on an oscilloscope.`],
                        [r`V_{rms} = \dfrac{V_p}{\sqrt2} \approx 0.707\,V_p`, r`**RMS** (effective value), for a sine wave.`]
                    ]
                },
                { idea: r`RMS answers the question: which DC voltage would heat a resistor just as much? The 230 V in the wall socket is RMS. The peak is $230\cdot\sqrt2 = 325\,\text{V}$.` },
                { trap: r`Three ways to state the same sine: peak, peak-to-peak and RMS. A multimeter shows RMS, an oscilloscope shows peaks. Always write which one you use, for example $10\,\text{V}_{rms}$.` },
                {
                    check: {
                        id: "ac-c1", text: r`On the oscilloscope a sine wave goes from $-10\,\text{V}$ to $+10\,\text{V}$. What does a multimeter show (RMS)?`, answer: 10 / Math.SQRT2, unit: "V",
                        traps: [{ value: 10 * Math.SQRT2, hint: "Either you used the peak-to-peak value (20 V), or you multiplied by √2. Take the peak value, 10 V, and divide by √2." }],
                        solution: r`$V_p = 10\,\text{V}$, so $V_{rms} = 10/\sqrt2 = 7.07\,\text{V}$.`
                    }
                }
            ]
        },
        {
            title: "Reactance: resistance to change",
            blocks: [
                r`Capacitors and inductors also limit alternating current, but how much depends on frequency. This is called **reactance** and is measured in ohm.`,
                {
                    formulas: [
                        [r`X_L = \omega L = 2\pi f L`, r`Inductor: grows with frequency. Blocks fast changes.`],
                        [r`X_C = \dfrac{1}{\omega C} = \dfrac{1}{2\pi f C}`, r`Capacitor: falls with frequency. Blocks DC, lets fast changes through.`]
                    ]
                },
                r`They also shift voltage and current in time by a quarter period, 90°.`,
                { figure: phase, caption: "In a capacitor, the current reaches its top before the voltage does." },
                { idea: r`Memory rule: **ELI the ICE man**. In an inductor (L), voltage E comes before current I. In a capacitor (C), current I comes before voltage E.` }
            ]
        },
        {
            title: "Impedance and complex numbers",
            blocks: [
                r`Because of the time shift, 3 V over a resistor and 4 V over a capacitor don't add up to 7 V: they aren't at their peaks at the same time. Complex numbers keep track of this for us. We write $j$ for $\sqrt{-1}$, since $i$ is taken by current.`,
                {
                    formulas: [
                        [r`Z_R = R`, r`Resistor.`],
                        [r`Z_L = j\omega L`, r`Inductor.`],
                        [r`Z_C = \dfrac{1}{j\omega C} = -\dfrac{j}{\omega C}`, r`Capacitor. Note the minus sign.`],
                        [r`V = Z\,I`, r`Ohm's law, now with complex numbers.`]
                    ]
                },
                r`**Impedance** $Z$ follows exactly the same rules as resistance: series adds, parallel is product over sum, and voltage dividers and Thévenin work. All you learned for DC still applies.`,
                r`A complex number $Z = R + jX$ has a size and an angle:`,
                {
                    formulas: [
                        [r`|Z| = \sqrt{R^2 + X^2}`, r`Size, used to find how large the current is.`],
                        [r`\varphi = \arctan\dfrac{X}{R}`, r`Phase angle. Positive: inductive, current is late. Negative: capacitive, current is early.`]
                    ]
                },
                {
                    example: r`$R = 300\,\Omega$ in series with a capacitor that has $X_C = 400\,\Omega$, connected to $10\,\text{V}_{rms}$. Find the current and the phase.`,
                    steps: [
                        r`$Z = 300 - j400\,\Omega$.`,
                        r`$|Z| = \sqrt{300^2 + 400^2} = 500\,\Omega$.`,
                        r`$I = 10/500 = 20\,\text{mA}_{rms}$.`,
                        r`$\varphi = \arctan(-400/300) = -53.1^\circ$, so the current is ahead of the voltage.`,
                        r`Check: $V_R = 6\,\text{V}$ and $V_C = 8\,\text{V}$. $\sqrt{6^2+8^2} = 10\,\text{V}$. Correct.`
                    ]
                },
                { trap: r`Never add $R$ and $X$ directly. $300 + 400 = 700$ is wrong, it is $\sqrt{300^2 + 400^2} = 500$. Also check that the calculator is set to degrees or radians as you intend.` }
            ]
        },
        {
            title: "Series RLC and resonance",
            blocks: [
                { figure: rlc, caption: "Series RLC circuit." },
                { formulas: [[r`Z = R + j\left(\omega L - \dfrac{1}{\omega C}\right)`, r`The two reactances have opposite signs and work against each other.`]] },
                r`At one frequency they are equally large and cancel. Then only $R$ is left, and the current is at its maximum. This is **resonance**.`,
                { figure: resonance, caption: "Current in a series RLC circuit. A small R gives a high, narrow peak (high Q)." },
                {
                    formulas: [
                        [r`f_0 = \dfrac{1}{2\pi\sqrt{LC}}`, r`Resonance frequency.`],
                        [r`Q = \dfrac{\omega_0 L}{R} = \dfrac{1}{R}\sqrt{\dfrac{L}{C}}`, r`Quality factor for **series** RLC: how sharp the peak is.`],
                        [r`B = \dfrac{f_0}{Q}`, r`Bandwidth in Hz.`]
                    ]
                },
                { trap: r`In $f_0$ it is the square root of the **product** $LC$. Multiply first (with powers of ten), then take the root, then multiply by $2\pi$, then invert.` }
            ]
        },
        {
            title: "Power in AC circuits",
            blocks: [
                r`Only resistors turn electrical energy into heat. Capacitors and inductors borrow energy and give it back twice per period, so on average they use nothing.`,
                {
                    formulas: [
                        [r`P = V_{rms} I_{rms} \cos\varphi`, r`Real (average) power in W.`],
                        [r`P = R\,I_{rms}^2`, r`The same, from the resistor alone.`],
                        [r`S = V_{rms} I_{rms}`, r`Apparent power in VA.`],
                        [r`Q = V_{rms} I_{rms} \sin\varphi`, r`Reactive power in var, the part that swings back and forth.`],
                        [r`\cos\varphi = \dfrac{P}{S}`, r`Power factor. 1 is best.`]
                    ]
                },
                { trap: r`Power formulas need **RMS** values. If you use peak values you get twice the real power, since $\sqrt2\cdot\sqrt2 = 2$.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "ac-concepts",
            name: "Understand the ideas",
            description: "Frequency behaviour and phase.",
            questions: [
                {
                    id: "ac-1", text: "The frequency goes up. What happens to the reactance of a capacitor?",
                    options: ["It decreases", "It increases", "It stays the same", "It becomes negative and then positive"],
                    solution: r`$X_C = \dfrac{1}{2\pi f C}$: $f$ is in the denominator.`
                },
                {
                    id: "ac-2", text: "How do voltage and current relate in an ideal inductor?",
                    options: ["The voltage is 90° ahead of the current", "The current is 90° ahead of the voltage", "They are in phase", "They are 180° apart"],
                    why: ["", "That is the capacitor (ICE).", "That is the resistor.", "The shift is a quarter period, not a half."],
                    solution: "ELI: voltage (E) before current (I) in an inductor (L)."
                },
                {
                    id: "ac-3", text: "What is true for a series RLC circuit at resonance?",
                    options: ["The impedance equals R and the current is largest", "The impedance is infinite and the current is zero", "The voltage across the capacitor is zero", "R doesn't affect the current"],
                    why: ["", "That describes an ideal parallel LC circuit.", "The capacitor and inductor voltages can be large. They cancel each other.", "R is the only thing that limits the current here."],
                    solution: r`$\omega L = 1/(\omega C)$, so the imaginary part is zero and $Z = R$.`
                },
                {
                    id: "ac-4", text: r`In a series RC circuit you measure $V_R = 3\,\text{V}$ and $V_C = 4\,\text{V}$ (RMS). What is the source voltage?`,
                    options: ["5 V", "7 V", "1 V", "3.5 V"],
                    why: ["", "They don't peak at the same time, so you can't add them directly.", "They are 90° apart, not opposite.", "It isn't an average."],
                    solution: r`They are 90° apart: $\sqrt{3^2 + 4^2} = 5\,\text{V}$.`
                },
                {
                    id: "ac-5", text: "How much average power does an ideal capacitor use on AC?",
                    options: ["None", r`$V_{rms} I_{rms}$`, r`$\tfrac12 C V^2$`, "It depends on the frequency"],
                    solution: r`$\varphi = -90^\circ$ and $\cos(-90^\circ) = 0$. Energy goes in and out again.`
                }
            ]
        },
        {
            id: "ac-calc",
            name: "Calculate",
            description: "From sine waves to resonance.",
            questions: [
                {
                    id: "ac-6", text: r`A signal has period $T = 20\,\text{ms}$. Find the frequency in Hz.`, answer: 50, unit: "Hz",
                    traps: [{ value: 100 * Math.PI, hint: "That is ω in rad/s. f = 1/T." }],
                    solution: r`$f = 1/0.02 = 50\,\text{Hz}$.`
                },
                {
                    id: "ac-7", text: r`Find $X_L$ for $L = 10\,\text{mH}$ at $f = 1\,\text{kHz}$.`, answer: 20 * Math.PI, unit: "Ω",
                    traps: [{ value: 10, hint: "You forgot 2π. ω = 2πf." }],
                    solution: r`$X_L = 2\pi\cdot1000\cdot0.01 = 62.8\,\Omega$.`
                },
                {
                    id: "ac-8", text: r`Find $X_C$ for $C = 100\,\text{nF}$ at $f = 1\,\text{kHz}$, in $\Omega$.`, answer: 1 / (2 * Math.PI * 1e3 * 1e-7), unit: "Ω",
                    traps: [{ value: 1e4, hint: "You forgot 2π." }, { value: 2 * Math.PI * 1e-4, hint: "You have found ωC. Turn it upside down." }],
                    solution: r`$X_C = \dfrac{1}{2\pi\cdot10^{3}\cdot100\cdot10^{-9}} = 1592\,\Omega$.`
                },
                {
                    id: "ac-9", figure: rc,
                    text: r`$R = 600\,\Omega$, $X_C = 800\,\Omega$ and the source is $20\,\text{V}_{rms}$. Find the current in $\text{mA}_{rms}$.`, answer: 20, unit: "mA",
                    traps: [{ value: 20 / 1.4, hint: "You added R and X directly. Use √(R² + X²)." }],
                    solution: r`$|Z| = \sqrt{600^2+800^2} = 1000\,\Omega$, so $I = 20/1000 = 20\,\text{mA}$.`
                },
                {
                    id: "ac-10", text: r`Find the phase angle of $Z = 600 - j800\,\Omega$, in degrees with sign.`, answer: -Math.atan(4 / 3) * 180 / Math.PI, unit: "°",
                    traps: [{ value: -Math.atan(3 / 4) * 180 / Math.PI, hint: "The imaginary part goes on top: arctan(X/R)." }, { value: -Math.atan(4 / 3), hint: "Your calculator is in radians." }],
                    solution: r`$\varphi = \arctan(-800/600) = -53.13^\circ$. Negative because the circuit is capacitive.`
                },
                {
                    id: "ac-11", figure: rlc, text: r`$L = 1\,\text{mH}$ and $C = 100\,\text{nF}$. Find the resonance frequency in kHz.`, answer: 1 / (2 * Math.PI * 1e-5) / 1e3, unit: "kHz",
                    hint: r`$LC = 10^{-3}\cdot10^{-7} = 10^{-10}$`,
                    traps: [{ value: 100, hint: "That is ω₀ in thousands of rad/s. Divide by 2π." }],
                    solution: r`$\sqrt{LC} = \sqrt{10^{-10}} = 10^{-5}$, so $f_0 = \dfrac{1}{2\pi\cdot10^{-5}} = 15915\,\text{Hz} = 15.9\,\text{kHz}$.`
                },
                {
                    id: "ac-12", text: r`The same circuit ($L = 1\,\text{mH}$, $C = 100\,\text{nF}$) has $R = 10\,\Omega$ in series. Find $Q$.`, answer: 10, unit: "",
                    traps: [{ value: 0.1, hint: "That is the formula for a parallel circuit, or an inverted fraction. Series: Q = (1/R)·√(L/C)." }],
                    solution: r`$\sqrt{L/C} = \sqrt{10^{-3}/10^{-7}} = 100\,\Omega$, so $Q = 100/10 = 10$.`
                }
            ]
        },
        {
            id: "ac-slips",
            name: "Avoid the slip",
            description: "RMS, peak, and power.",
            questions: [
                {
                    id: "ac-13", text: r`A sine wave with **peak** value 10 V is across a $50\,\Omega$ resistor. Find the average power in W.`, answer: 1, unit: "W",
                    traps: [{ value: 2, hint: "You used the peak value. Power needs RMS, which gives half." }],
                    solution: r`$V_{rms} = 7.07\,\text{V}$, so $P = 7.07^2/50 = 50/50 = 1\,\text{W}$.`
                },
                {
                    id: "ac-14", text: r`A transformer is marked $12\,\text{V}$ (RMS). What is the peak voltage?`, answer: 12 * Math.SQRT2, unit: "V",
                    traps: [{ value: 12 / Math.SQRT2, hint: "The peak is larger than RMS. Multiply by √2." }, { value: 24 * Math.SQRT2, hint: "That is peak-to-peak." }],
                    solution: r`$V_p = 12\sqrt2 = 16.97\,\text{V}$. You need this in the power supply chapter.`
                },
                {
                    id: "ac-15", text: r`A motor draws $5\,\text{A}_{rms}$ from $230\,\text{V}_{rms}$ with $\cos\varphi = 0.8$. Find the real power in W.`, answer: 920, unit: "W",
                    traps: [{ value: 1150, hint: "That is the apparent power S in VA. Multiply by the power factor." }, { value: 690, hint: "You used sin φ = 0.6. That gives the reactive power." }],
                    solution: r`$P = 230\cdot5\cdot0.8 = 920\,\text{W}$.`
                },
                {
                    id: "ac-16", text: r`$v(t) = 6\sin(628t)$ volt. Find the frequency in Hz.`, answer: 628 / (2 * Math.PI), unit: "Hz",
                    traps: [{ value: 628, hint: "628 is ω. f = ω/(2π)." }],
                    solution: r`$f = \dfrac{628}{2\pi} = 99.9\,\text{Hz} \approx 100\,\text{Hz}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
