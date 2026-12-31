import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "units",
    name: "Units, prefixes and a safe method",
    summary: "The habits that prevent most lost marks: prefixes, powers of ten, and how to set up a calculation.",
    sections: [
        {
            title: "The quantities you will meet",
            blocks: [
                r`Electronics uses a handful of quantities again and again. You don't need to understand them all yet, each one gets its own explanation later. Use this as a lookup table.`,
                {
                    formulas: [
                        [r`V \text{ or } U`, r`**Voltage**, measured in volt (V). How hard charge is being pushed.`],
                        [r`I`, r`**Current**, measured in ampere (A). How much charge flows per second.`],
                        [r`R`, r`**Resistance**, measured in ohm ($\Omega$). How much something resists current.`],
                        [r`P`, r`**Power**, measured in watt (W). Energy used per second.`],
                        [r`C`, r`**Capacitance**, measured in farad (F). Ability to store charge.`],
                        [r`L`, r`**Inductance**, measured in henry (H). Ability to store energy in a magnetic field.`],
                        [r`f`, r`**Frequency**, measured in hertz (Hz). Repetitions per second.`]
                    ]
                },
                r`Norwegian texts often write $U$ for voltage where English ones write $V$. They mean the same. This walkthrough uses $V$.`,
                { trap: r`$C$ is capacitance, but C is also the unit coulomb. $V$ is a voltage, but V is also the unit volt. In print, quantities are slanted and units are upright.` }
            ]
        },
        {
            title: "Prefixes",
            blocks: [
                r`Currents are often thousandths of an ampere and resistors are often thousands of ohms. Instead of writing all the zeros we use prefixes.`,
                {
                    formulas: [
                        [r`\text{M (mega)} = 10^{6}`, r`$1\,\text{M}\Omega = 1\,000\,000\,\Omega$`],
                        [r`\text{k (kilo)} = 10^{3}`, r`$1\,\text{k}\Omega = 1000\,\Omega$`],
                        [r`\text{m (milli)} = 10^{-3}`, r`$1\,\text{mA} = 0.001\,\text{A}$`],
                        [r`\mu\text{ (micro)} = 10^{-6}`, r`$1\,\mu\text{F} = 0.000001\,\text{F}$`],
                        [r`\text{n (nano)} = 10^{-9}`, r`$1\,\text{nF} = 0.001\,\mu\text{F}$`],
                        [r`\text{p (pico)} = 10^{-12}`, r`$1\,\text{pF} = 0.001\,\text{nF}$`]
                    ]
                },
                r`The safe rule: **replace every prefix with its power of ten before you calculate**, and put a prefix back on the final answer.`,
                {
                    example: r`A voltage of $6\,\text{V}$ is across $3\,\text{k}\Omega$. The current is voltage divided by resistance. Find it in mA.`,
                    steps: [
                        r`Replace the prefix: $3\,\text{k}\Omega = 3\cdot10^{3}\,\Omega$.`,
                        r`Calculate: $I = \dfrac{6}{3\cdot10^{3}} = 2\cdot10^{-3}\,\text{A}$.`,
                        r`Put a prefix back: $2\cdot10^{-3}\,\text{A} = 2\,\text{mA}$.`
                    ]
                },
                { idea: r`A useful shortcut: $\text{V} / \text{k}\Omega = \text{mA}$ and $\text{mA}\cdot\text{k}\Omega = \text{V}$. The $10^3$ and $10^{-3}$ cancel. So $6\,\text{V}/3\,\text{k}\Omega = 2\,\text{mA}$ directly.` },
                {
                    check: {
                        id: "units-c1",
                        text: r`Write $0.00047\,\text{A}$ in $\mu\text{A}$.`,
                        answer: 470,
                        unit: "µA",
                        hint: r`$1\,\mu\text{A} = 10^{-6}\,\text{A}$, so divide by $10^{-6}$ (move the decimal point six places to the right).`,
                        traps: [{ value: 0.47, hint: "That is the value in mA. Micro is another factor 1000 smaller, so the number gets 1000 times bigger." }],
                        solution: r`$0.00047 / 10^{-6} = 470$, so the current is $470\,\mu\text{A}$. The same current is $0.47\,\text{mA}$.`
                    }
                }
            ]
        },
        {
            title: "A method that catches mistakes",
            blocks: [
                r`Most wrong answers in circuit problems come from small slips, not from missing theory. Work in the same order each time:`,
                r`1. **Draw** the circuit and write every known value on it, with units.
                2. **Mark** a direction for each current and a plus and minus for each voltage you will use. A guess is fine.
                3. **Write the formula with symbols** before you insert numbers.
                4. **Insert numbers** with prefixes turned into powers of ten.
                5. **Keep at least four digits** in intermediate results and round only the final answer.
                6. **Check**: is the unit right, is the size reasonable, and does it answer what was asked?`,
                { trap: r`$\dfrac{1}{a} + \dfrac{1}{b}$ is not $\dfrac{1}{a+b}$. And on a calculator, $1/2\pi RC$ must be typed as $1/(2\pi RC)$ with parentheses, otherwise you multiply by $\pi RC$ instead of dividing.` },
                { idea: r`**Reasonable sizes** in this course: signal currents from $\mu\text{A}$ to tens of mA, resistors from $100\,\Omega$ to $1\,\text{M}\Omega$, supplies of 5 to 30 V. If you get 400 A through a small resistor, a prefix is missing.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "units-prefix",
            name: "Prefix drill",
            description: "Quick conversions. These should become automatic.",
            questions: [
                {
                    id: "units-1", text: r`Write $4700\,\Omega$ in $\text{k}\Omega$.`, answer: 4.7, unit: "kΩ",
                    solution: r`$4700 / 1000 = 4.7\,\text{k}\Omega$.`
                },
                {
                    id: "units-2", text: r`Write $0.025\,\text{A}$ in mA.`, answer: 25, unit: "mA",
                    solution: r`$0.025 / 10^{-3} = 25\,\text{mA}$.`
                },
                {
                    id: "units-3", text: r`Write $100\,\text{nF}$ in $\mu\text{F}$.`, answer: 0.1, unit: "µF",
                    solution: r`$1000\,\text{nF} = 1\,\mu\text{F}$, so $100\,\text{nF} = 0.1\,\mu\text{F}$.`
                },
                {
                    id: "units-4", text: r`Write $2.2\,\text{M}\Omega$ in $\text{k}\Omega$.`, answer: 2200, unit: "kΩ",
                    solution: r`$1\,\text{M}\Omega = 1000\,\text{k}\Omega$, so the answer is $2200\,\text{k}\Omega$.`
                },
                {
                    id: "units-5", text: r`A voltage of $9\,\text{V}$ is across $4.5\,\text{k}\Omega$. Calculate $I = V/R$ in mA.`, answer: 2, unit: "mA",
                    solution: r`$I = \dfrac{9}{4.5\cdot10^{3}} = 2\cdot10^{-3}\,\text{A} = 2\,\text{mA}$.`
                },
                {
                    id: "units-6", text: r`A current of $50\,\mu\text{A}$ flows through $20\,\text{k}\Omega$. Calculate $V = RI$ in volt.`, answer: 1, unit: "V",
                    hint: r`$V = 20\cdot10^{3}\cdot 50\cdot10^{-6}$.`,
                    solution: r`$V = 20\cdot10^{3}\cdot50\cdot10^{-6} = 1000\cdot10^{-3} = 1\,\text{V}$.`
                }
            ]
        },
        {
            id: "units-slips",
            name: "Avoid the slip",
            description: "Calculator and algebra traps that show up in every later chapter.",
            questions: [
                {
                    id: "units-7",
                    text: r`Calculate $\dfrac{1}{\frac{1}{2} + \frac{1}{6}}$.`,
                    answer: 1.5, unit: "",
                    traps: [
                        { value: 8, hint: "You added the denominators. Add the fractions first, then turn the result upside down." },
                        { value: 0.6667, hint: "That is 1/2 + 1/6. You still have to take one divided by it." }
                    ],
                    solution: r`$\frac12 + \frac16 = \frac46 = 0.6667$, and $1/0.6667 = 1.5$. This is exactly what you do for resistors in parallel.`
                },
                {
                    id: "units-8",
                    text: r`Calculate $f = \dfrac{1}{2\pi RC}$ for $R = 1\,\text{k}\Omega$ and $C = 1\,\mu\text{F}$. Answer in Hz.`,
                    answer: 1 / (2 * Math.PI * 1e-3), unit: "Hz",
                    traps: [
                        { value: Math.PI * 1e-3 / 2, hint: "You typed 1/2·π·R·C without parentheses, so the calculator multiplied by π, R and C. Use 1/(2πRC)." },
                        { value: 1000, hint: "You left out 2π. 1/(RC) is an angular frequency in rad/s, not Hz." }
                    ],
                    solution: r`$RC = 10^{3}\cdot10^{-6} = 10^{-3}\,\text{s}$, so $f = \dfrac{1}{2\pi\cdot10^{-3}} = 159.2\,\text{Hz}$.`
                },
                {
                    id: "units-9",
                    text: r`Which result is most likely wrong because of a lost prefix?`,
                    options: [
                        r`A $1\,\text{k}\Omega$ resistor on a 5 V supply carries 5 A`,
                        r`A $1\,\text{k}\Omega$ resistor on a 5 V supply carries 5 mA`,
                        r`A $1\,\text{M}\Omega$ resistor on a 5 V supply carries $5\,\mu\text{A}$`,
                        r`A $100\,\Omega$ resistor on a 5 V supply carries 50 mA`
                    ],
                    solution: r`$5/1000 = 0.005\,\text{A} = 5\,\text{mA}$. The answer 5 A comes from using 1 instead of 1000 for the resistor.`
                },
                {
                    id: "units-10",
                    text: r`You need a current for a later step. Your calculator shows $I = 0.0036666...\,\text{A}$. What should you do?`,
                    options: [
                        "Keep at least four digits and round only the final answer",
                        "Round to 0.004 A now, so the numbers stay simple",
                        "Round to 0.0036 A, since you should always round down",
                        "Write 3.67 A, since the zeros don't matter"
                    ],
                    solution: r`Rounding $3.667\,\text{mA}$ to $4\,\text{mA}$ is a 9 % error, and it follows you through every later step.`
                }
            ]
        }
    ]
} satisfies Chapter;
