import type { Chapter } from "$lib/course/types";
import { arrow, box, C, circuit, dot, gnd, opamp, plot, R, term, W } from "$lib/course/draw";

const r = String.raw;

const supply = circuit(26, 5,
    box(1, 1.2, 5, 2.6, "transformer"), arrow(6.1, 2.5, 7.3, 2.5), box(7.5, 1.2, 5, 2.6, "rectifier"), arrow(12.6, 2.5, 13.8, 2.5),
    box(14, 1.2, 5, 2.6, "capacitor"), arrow(19.1, 2.5, 20.3, 2.5), box(20.5, 1.2, 5, 2.6, "regulator")
);
const low_pass = circuit(15, 8,
    term(2.8, 2, "V_in", "l"), R(3, 2, 8, 2, "R"), W(8, 2, 11, 2), term(11, 2, "V_out"), C(9, 2, 9, 6, "C"), gnd(9, 6), dot(9, 2)
);
const high_pass = circuit(15, 8,
    term(2.8, 2, "V_in", "l"), C(3, 2, 8, 2, "C"), W(8, 2, 11, 2), term(11, 2, "V_out"), R(9, 2, 9, 6, "R"), gnd(9, 6), dot(9, 2)
);
const wien = circuit(20, 15,
    opamp(9, 5, true), W(13, 5, 17, 5), term(17, 5, "V_out"), dot(14, 5), dot(15.5, 5),
    W(9, 6, 8, 6, 8, 8.5), dot(8, 8.5), R(8, 8.5, 14, 8.5, "R_f"), W(14, 8.5, 14, 5), R(8, 8.5, 8, 13, "R_g"), gnd(8, 13),
    W(9, 4, 5, 4), dot(5, 4), W(5, 4, 5, 1.8), R(5, 1.8, 10, 1.8, "R"), C(10, 1.8, 15.5, 1.8, "C"), W(15.5, 1.8, 15.5, 5),
    R(5, 4, 5, 9, "R"), dot(5, 4), W(5, 4, 2.5, 4), C(2.5, 4, 2.5, 9, "C", "l"), gnd(5, 9), gnd(2.5, 9)
);
const bode = plot({
    x: [-2, 2], y: [-45, 5], xlabel: "f / f_c (logarithmic)", ylabel: "gain (dB)",
    xticks: [[-2, "0.01"], [-1, "0.1"], [0, "1"], [1, "10"], [2, "100"]], yticks: [[0, "0"], [-3, "−3"], [-20, "−20"], [-40, "−40"]],
    curves: [
        { f: (x) => -10 * Math.log10(1 + 10 ** (2 * x)), label: "low-pass", at: [1.1, -14] },
        { f: (x) => -10 * Math.log10(1 + 10 ** (-2 * x)), label: "high-pass", at: [-1.75, -14], dashed: true }
    ]
});

export default {
    id: "applications",
    name: "Power supplies, filters, amplifiers and oscillators",
    summary: "The building blocks put together into complete, useful circuits.",
    sections: [
        {
            title: "The power supply",
            blocks: [
                r`Nearly all electronics needs steady DC, but the wall socket gives $230\,\text{V}_{rms}$ AC. A classic (linear) power supply has four stages:`,
                { figure: supply, caption: "From mains voltage to steady DC." },
                r`1. **Transformer**: lowers the voltage, for example to 12 V RMS. $\dfrac{V_2}{V_1} = \dfrac{N_2}{N_1}$.
                2. **Rectifier**: turns AC into pulsing DC.
                3. **Smoothing capacitor**: fills the gaps between the pulses.
                4. **Regulator**: removes the last ripple and holds the voltage constant.`,
                r`The regulator can be a Zener diode, or a ready-made chip such as **7805** (5 V) or the adjustable **LM317**. It needs a higher voltage in than out, typically at least 2 to 3 V more (**dropout**).`,
                {
                    formulas: [
                        [r`P = (V_{in} - V_{out})\,I_L`, r`Heat in a linear regulator.`],
                        [r`\eta = \dfrac{P_{out}}{P_{in}} \approx \dfrac{V_{out}}{V_{in}}`, r`Efficiency of a linear regulator.`],
                        [r`V_{out} = 1.25\left(1 + \dfrac{R_2}{R_1}\right)`, r`LM317, where $R_1$ is from output to ADJ and $R_2$ from ADJ to ground.`],
                        [r`T_J = T_A + P\,\theta_{JA}`, r`Temperature inside the chip. $T_A$ is the ambient temperature and $\theta_{JA}$ is thermal resistance in °C/W.`]
                    ]
                },
                r`A **switching supply** turns a transistor fully on and off very fast instead of burning off the excess. It is more complicated but far more efficient.`,
                { trap: r`Dropout must be checked at the **bottom** of the ripple, not at the average.` },
                {
                    check: {
                        id: "ap-c1", text: r`A 7805 gets 12 V in and delivers 5 V at 0.5 A. How much heat is produced in the regulator, in W?`, answer: 3.5, unit: "W",
                        traps: [{ value: 2.5, hint: "That is the power to the load. The heat comes from the voltage difference, 12 − 5 V." }, { value: 6, hint: "That is the total power in." }],
                        solution: r`$P = (12-5)\cdot0.5 = 3.5\,\text{W}$. More than reaches the load. It needs a heat sink.`
                    }
                }
            ]
        },
        {
            title: "Decibels",
            blocks: [
                r`Gain can be anything from 0.001 to 1 000 000. **Decibel** (dB) makes the numbers manageable, and turns multiplication into addition.`,
                {
                    formulas: [
                        [r`A_{dB} = 20\log_{10}\dfrac{V_{out}}{V_{in}}`, r`For **voltage** (and current).`],
                        [r`A_{dB} = 10\log_{10}\dfrac{P_{out}}{P_{in}}`, r`For **power**.`],
                        [r`\dfrac{V_{out}}{V_{in}} = 10^{A_{dB}/20}`, r`Back again.`]
                    ]
                },
                r`Worth remembering for voltage:

                - $0\,\text{dB}$ is a factor of 1
                - $6\,\text{dB}$ is about a factor of 2
                - $20\,\text{dB}$ is a factor of 10
                - $-3\,\text{dB}$ is a factor of $0.707$, which is **half the power**`,
                { trap: r`20 for voltage, 10 for power. The reason is $P = V^2/R$, and the square moves outside the logarithm as a factor of 2.` }
            ]
        },
        {
            title: "Filters",
            blocks: [
                r`A filter lets some frequencies through and stops others. The simplest is a voltage divider where one part depends on frequency.`,
                { figure: low_pass, caption: "Low-pass: at high frequencies the capacitor short-circuits the output." },
                { figure: high_pass, caption: "High-pass: at low frequencies the capacitor is a gap that blocks the signal." },
                { idea: r`You never need to memorise which is which. Ask two questions: what does the capacitor do at $f = 0$ (gap) and at very high $f$ (wire)? Then look at whether the signal reaches the output.` },
                {
                    formulas: [
                        [r`f_c = \dfrac{1}{2\pi RC}`, r`**Cut-off frequency**, for both. Here the gain is $-3\,\text{dB}$.`],
                        [r`|H| = \dfrac{1}{\sqrt{1 + (f/f_c)^2}}`, r`Low-pass.`],
                        [r`|H| = \dfrac{1}{\sqrt{1 + (f_c/f)^2}}`, r`High-pass.`],
                        [r`f_c = \dfrac{R}{2\pi L}`, r`For filters with R and L.`]
                    ]
                },
                { figure: bode, caption: "Bode plot. Outside the passband, the gain falls 20 dB per decade (factor of 10 in frequency)." },
                r`- **Order**: each independent capacitor or inductor adds 20 dB per decade. A second-order filter falls 40 dB per decade.
                - **Band-pass**: lets a range through. **Band-stop**: removes a range.
                - **Active filter**: with an op-amp. Can amplify, and isn't affected by the load.`,
                { trap: r`At the cut-off frequency the output is **70.7 %**, not 50 % and not 0. The filter works gradually.` }
            ]
        },
        {
            title: "Amplifiers in practice",
            blocks: [
                r`One stage rarely has enough gain, so several are connected in a chain. The gains are **multiplied** (or added in dB). But each stage loads the previous one:`,
                {
                    formulas: [
                        [r`A_{tot} = A_1 \cdot A_2 \cdots`, r`Total gain, when each $A$ includes the load from the next stage.`],
                        [r`V_{in} = V_s\,\dfrac{R_{in}}{R_{in} + R_s}`, r`Lost at the input: source resistance and input resistance form a voltage divider.`],
                        [r`V_{load} = A V_{in}\,\dfrac{R_L}{R_L + R_{out}}`, r`Lost at the output.`]
                    ]
                },
                r`So a good voltage amplifier has **high input resistance** and **low output resistance**.`,
                r`**Power amplifiers** drive loudspeakers and motors, and are divided into classes:`,
                r`- **Class A**: the transistor always conducts. Clean sound, but at most 25 % efficiency (50 % with a transformer).
                - **Class B**: two transistors take one half each. At most 78.5 %. Gives **crossover distortion**, since neither conducts below 0.7 V.
                - **Class AB**: both conduct slightly at rest. Removes most of the distortion. The most common type.
                - **Class D**: switches fully on and off. Often over 90 %.`
            ]
        },
        {
            title: "Oscillators",
            blocks: [
                r`An oscillator makes a signal on its own, without any input. It is an amplifier that feeds itself: part of the output is sent back **in phase** and keeps the oscillation going. The start comes from noise.`,
                {
                    formulas: [
                        [r`|A\beta| = 1`, r`**Barkhausen 1**: the loop gain is exactly 1. (Slightly above 1 to start.) Here $\beta$ is the feedback fraction, not the transistor's.`],
                        [r`\angle A\beta = 0^\circ \text{ or } 360^\circ`, r`**Barkhausen 2**: the signal comes back in phase.`]
                    ]
                },
                { figure: wien, caption: "Wien bridge oscillator. Makes a clean sine wave." },
                {
                    formulas: [
                        [r`f = \dfrac{1}{2\pi RC}, \quad A = 1 + \dfrac{R_f}{R_g} = 3`, r`**Wien bridge**. The network passes $\tfrac13$, so the gain must be 3, that is $R_f = 2R_g$.`],
                        [r`f = \dfrac{1}{2\pi RC\sqrt6}, \quad |A| = 29`, r`**RC phase shift** oscillator: three RC stages give 180°, an inverting amplifier the rest.`],
                        [r`f = \dfrac{1}{2\pi\sqrt{L C_T}}, \quad C_T = \dfrac{C_1C_2}{C_1+C_2}`, r`**Colpitts**: LC circuit with a split capacitor. For high frequencies.`],
                        [r`f = \dfrac{1.44}{(R_1 + 2R_2)C}`, r`**555 timer** as a square wave generator.`]
                    ]
                },
                r`When the frequency must be very precise, a **quartz crystal** is used, as in watches and computers.`
            ]
        }
    ],
    quizzes: [
        {
            id: "ap-concepts",
            name: "Understand the ideas",
            description: "What each block does.",
            questions: [
                {
                    id: "ap-1", text: "What is the correct order in a linear power supply?",
                    options: ["Transformer, rectifier, capacitor, regulator", "Rectifier, transformer, capacitor, regulator", "Transformer, capacitor, rectifier, regulator", "Regulator, transformer, rectifier, capacitor"],
                    why: ["", "A transformer needs AC, so it must be before the rectifier.", "The capacitor needs pulses that only go one way.", "The regulator comes last."],
                    solution: "Lower the voltage, make it go one way, smooth it, and hold it constant."
                },
                {
                    id: "ap-2", figure: low_pass, text: "Why is this a low-pass filter?",
                    options: ["The capacitor leads high frequencies to ground", "The capacitor blocks high frequencies", "The resistor blocks low frequencies", "The capacitor leads DC to ground"],
                    solution: r`$X_C$ becomes small at high frequency, so the output is almost short-circuited. At DC, the capacitor is a gap and the output equals the input.`
                },
                {
                    id: "ap-3", text: "What is the output of a first-order filter at the cut-off frequency?",
                    options: ["About 70.7 % of the input", "Exactly 50 % of the input", "0", "100 % of the input"],
                    why: ["", "It is the power that is halved, not the voltage.", "", ""],
                    solution: r`$1/\sqrt2 = 0.707$, which is $-3\,\text{dB}$.`
                },
                {
                    id: "ap-4", text: "What is needed for an oscillator to keep a steady oscillation?",
                    options: ["Loop gain of 1 and a signal that comes back in phase", "Loop gain of 0 and negative feedback", "A sine wave at the input", "Loop gain below 1 and a phase shift of 180°"],
                    solution: "These are the Barkhausen criteria. Below 1 it dies out, and well above 1 it grows until it is clipped."
                },
                {
                    id: "ap-5", text: "What causes crossover distortion in a class B amplifier?",
                    options: ["Neither transistor conducts when the signal is below about 0.7 V", "The supply voltage is too low", "Both transistors conduct at the same time", "The gain is too high"],
                    solution: "Near zero there is a dead zone. Class AB keeps both transistors slightly on to avoid it."
                }
            ]
        },
        {
            id: "ap-calc",
            name: "Calculate",
            description: "Decibels, filters, supplies and oscillators.",
            questions: [
                {
                    id: "ap-6", text: r`An amplifier has a voltage gain of 200. What is that in dB?`, answer: 20 * Math.log10(200), unit: "dB",
                    traps: [{ value: 10 * Math.log10(200), hint: "10·log is for power. For voltage it is 20·log." }, { value: 20 * Math.log(200), hint: "You used ln. Decibels use log base 10." }],
                    solution: r`$20\log_{10}200 = 20\cdot2.301 = 46.0\,\text{dB}$.`
                },
                {
                    id: "ap-7", text: r`A filter has a gain of $-12\,\text{dB}$. The input is 2 V. What is the output voltage?`, answer: 2 * 10 ** (-12 / 20), unit: "V",
                    traps: [{ value: 2 * 10 ** -1.2, hint: "You divided by 10. For voltage, divide by 20 in the exponent." }],
                    solution: r`$10^{-12/20} = 0.2512$, so $V_{out} = 2\cdot0.2512 = 0.502\,\text{V}$. ($-12\,\text{dB}$ is two halvings.)`
                },
                {
                    id: "ap-8", figure: low_pass, text: r`$R = 10\,\text{k}\Omega$, $C = 10\,\text{nF}$. Find the cut-off frequency in kHz.`, answer: 1 / (2 * Math.PI * 1e-4) / 1e3, unit: "kHz",
                    traps: [{ value: 10, hint: "You forgot 2π." }],
                    solution: r`$RC = 10^{-4}\,\text{s}$, so $f_c = \dfrac{1}{2\pi\cdot10^{-4}} = 1592\,\text{Hz} = 1.59\,\text{kHz}$.`
                },
                {
                    id: "ap-9", text: r`A filter should have $f_c = 1\,\text{kHz}$ with $C = 100\,\text{nF}$. Find $R$ in $\text{k}\Omega$.`, answer: 1 / (2 * Math.PI * 1e3 * 1e-7) / 1e3, unit: "kΩ",
                    traps: [{ value: 10, hint: "You forgot 2π." }],
                    solution: r`$R = \dfrac{1}{2\pi f_c C} = \dfrac{1}{2\pi\cdot10^{3}\cdot10^{-7}} = 1592\,\Omega = 1.59\,\text{k}\Omega$.`
                },
                {
                    id: "ap-10", figure: low_pass, text: r`A first-order low-pass filter has $f_c = 1\,\text{kHz}$. The input is a 10 V sine at 3 kHz. What is the output amplitude in V?`, answer: 10 / Math.sqrt(10), unit: "V",
                    traps: [{ value: 10 / 4, hint: "It is √(1 + 3²), not 1 + 3." }, { value: 1, hint: "You forgot the square root." }, { value: 10 * 3 / Math.sqrt(10), hint: "That is the high-pass formula." }],
                    solution: r`$|H| = \dfrac{1}{\sqrt{1+3^2}} = 0.3162$, so the output is $3.16\,\text{V}$.`
                },
                {
                    id: "ap-11", text: r`An LM317 has $R_1 = 240\,\Omega$ and $R_2 = 720\,\Omega$. Find $V_{out}$.`, answer: 5, unit: "V",
                    traps: [{ value: 3.75, hint: "You forgot the 1 + in the parenthesis." }],
                    solution: r`$V_{out} = 1.25\,(1 + 720/240) = 1.25\cdot4 = 5\,\text{V}$.`
                },
                {
                    id: "ap-12", text: r`A regulator uses 1.2 W, $\theta_{JA} = 65\,^\circ\text{C/W}$ and the ambient temperature is $25^\circ\text{C}$. What is the temperature inside, in °C?`, answer: 103, unit: "°C",
                    traps: [{ value: 78, hint: "That is the rise. Add the ambient temperature." }],
                    solution: r`$T_J = 25 + 1.2\cdot65 = 25 + 78 = 103\,^\circ\text{C}$. Below the common limit of 125 °C, but hot.`
                },
                {
                    id: "ap-13", figure: wien, text: r`A Wien bridge oscillator has $R = 10\,\text{k}\Omega$, $C = 16\,\text{nF}$ and $R_g = 5\,\text{k}\Omega$. What is the **smallest** $R_f$ (in $\text{k}\Omega$) that keeps it oscillating?`, answer: 10, unit: "kΩ",
                    hint: "The gain must be 3. The frequency doesn't matter here.",
                    traps: [{ value: 15, hint: "Remember the 1 +. R_f/R_g should be 2, not 3." }],
                    solution: r`$1 + R_f/R_g = 3$ gives $R_f = 2R_g = 10\,\text{k}\Omega$. In practice slightly more, so it starts.`
                },
                {
                    id: "ap-14", text: r`A sensor with $R_s = 10\,\text{k}\Omega$ gives 100 mV. It is connected to an amplifier with $R_{in} = 40\,\text{k}\Omega$ and gain 25 (no load). What is the output voltage in V?`, answer: 2, unit: "V",
                    traps: [{ value: 2.5, hint: "Not all of the 100 mV reaches the amplifier. R_s and R_in form a voltage divider." }],
                    solution: r`$V_{in} = 100\cdot\dfrac{40}{50} = 80\,\text{mV}$, and $25\cdot80\,\text{mV} = 2\,\text{V}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
