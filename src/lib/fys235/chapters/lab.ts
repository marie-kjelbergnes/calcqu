import type { Chapter } from "$lib/course/types";
import { circuit, dot, R, V, W } from "$lib/course/draw";

const r = String.raw;

// voltmeter and ammeter drawn as circles with a letter
const meter = (x: number, y: number, letter: string) =>
    `<circle class="meter" cx="${x * 20}" cy="${y * 20}" r="14"/><text x="${x * 20}" y="${y * 20 + 5}" text-anchor="middle">${letter}</text>`;

const meters = circuit(16, 9,
    V(2, 3, 2, 7, "V_S", "l"), W(2, 3, 2, 1.5, 9, 1.5, 9, 3), R(9, 3, 9, 7, "R", "l"), W(9, 7, 9, 8, 2, 8, 2, 7),
    W(9, 2.5, 13, 2.5, 13, 7.5, 9, 7.5), dot(9, 2.5), dot(9, 7.5), meter(5.5, 1.5, "A"), meter(13, 5, "V")
);

export default {
    id: "lab",
    name: "Lab, simulation and datasheets",
    summary: "Measuring correctly, comparing with theory and simulation, and finding what matters in a datasheet.",
    sections: [
        {
            title: "The multimeter",
            blocks: [
                { figure: meters, caption: "The ammeter sits in the path of the current. The voltmeter is connected across the component." },
                r`- **Voltage**: connect **in parallel**, across the component. The meter has very high resistance (about $10\,\text{M}\Omega$).
                - **Current**: connect **in series**, by breaking the circuit. The meter has almost no resistance.
                - **Resistance**: turn off the power and take the component out of the circuit first.`,
                { trap: r`An ammeter in parallel with a voltage source is a **short circuit**. The fuse blows, or worse. After measuring current, always move the red lead back to the voltage socket.` },
                r`On AC, a multimeter shows RMS. Cheap ones are only right for sine waves. Look for "True RMS".`,
                {
                    check: {
                        id: "la-c1", text: "You want to measure the current through a resistor. What do you do?",
                        options: ["Break the circuit and put the meter in series", "Put the leads on each side of the resistor", "Connect the meter across the battery", "Turn off the power and measure"],
                        why: ["", "That is how you measure voltage. In current mode you would short the resistor.", "That is a short circuit.", "Without power there is no current."],
                        solution: "All the current has to pass through the meter."
                    }
                }
            ]
        },
        {
            title: "Oscilloscope and function generator",
            blocks: [
                r`An **oscilloscope** draws voltage as a function of time. The screen is divided into squares, called **divisions**.`,
                {
                    formulas: [
                        [r`V_{pp} = \text{divisions (vertical)} \times \text{V/div}`, r`Reading the voltage.`],
                        [r`T = \text{divisions (horizontal)} \times \text{time/div}`, r`Reading the period, then $f = 1/T$.`],
                        [r`\varphi = 360^\circ\cdot\dfrac{\Delta t}{T}`, r`Phase shift between two signals.`]
                    ]
                },
                r`- **Trigger** decides where the picture starts. If it runs across the screen, the trigger level is wrong.
                - **DC coupling** shows everything. **AC coupling** removes the DC part, useful for viewing small ripple.
                - **×10 probe** divides the signal by 10 and loads the circuit less. The oscilloscope must be set to ×10 as well.`,
                { trap: r`The ground clip on the probe is connected to **earth** through the mains plug. If you clip it to a point that isn't ground, you short that point. To measure across a component in the middle of a circuit, use two channels and subtract.` },
                r`A **function generator** makes sine, square and triangle waves. It usually has $50\,\Omega$ output resistance, and many show the voltage for a $50\,\Omega$ load. With a high-resistance circuit you then get twice what the display shows. So always measure with the oscilloscope.`
            ]
        },
        {
            title: "Tolerances and comparing with theory",
            blocks: [
                r`A resistor marked $1\,\text{k}\Omega \pm 5\,\%$ can be anywhere from 950 to $1050\,\Omega$. So measured values never match exactly, and that isn't a mistake.`,
                {
                    formulas: [
                        [r`\text{deviation} = \dfrac{\text{measured} - \text{theory}}{\text{theory}}\cdot100\,\%`, r`Deviation in per cent.`]
                    ]
                },
                r`In a lab report, compare three values: **calculated**, **simulated** and **measured**. Then explain the differences:`,
                r`- Tolerances in resistors (1 to 5 %) and capacitors (often 10 to 20 %).
                - Diodes don't have exactly 0.7 V, and $\beta$ varies.
                - The instrument loads the circuit.
                - Large deviations (over about 20 %) are usually a wiring mistake or a wrong prefix.`
            ]
        },
        {
            title: "Simulation",
            blocks: [
                r`Programs like **LTspice** and **Multisim** calculate node voltages for you. The four analyses you need:`,
                r`- **Operating point** (\`.op\`): DC values. Use it to check bias.
                - **Transient** (\`.tran\`): voltage over time, as on an oscilloscope.
                - **AC sweep** (\`.ac\`): gain against frequency, a Bode plot.
                - **DC sweep** (\`.dc\`): vary a voltage, for example to draw a diode curve.`.replaceAll("\\`", "`"),
                { trap: r`In LTspice, \`M\` and \`m\` both mean **milli**. Mega is written \`Meg\`. A resistor of \`1M\` becomes $1\,\text{m}\Omega$. And every circuit must have a ground node, otherwise it won't run.`.replaceAll("\\`", "`") }
            ]
        },
        {
            title: "Reading a datasheet",
            blocks: [
                r`A datasheet can be 30 pages. You usually need only four things:`,
                r`1. **Absolute maximum ratings**: limits that destroy the component. Never design close to them.
                2. **Electrical characteristics**: typical, minimum and maximum values. Design with the **worst** case, not the typical one.
                3. **Pinout**: which leg is which. Varies between manufacturers.
                4. **Graphs**: how values change with current and temperature.`,
                {
                    formulas: [
                        [r`h_{FE}`, r`$\beta$ for a BJT.`],
                        [r`V_{CEO}, \; V_{DSS}`, r`Highest voltage for a BJT and a MOSFET.`],
                        [r`I_{C(max)}, \; I_{D(max)}`, r`Highest current.`],
                        [r`P_D`, r`Highest power, at a given temperature. Falls when it gets warmer (**derating**).`],
                        [r`V_{RRM}`, r`Highest repeated reverse voltage for a diode.`]
                    ]
                },
                { idea: r`Always check four limits before you choose a component: **voltage, current, power and temperature**.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "la-quiz",
            name: "In the lab",
            description: "Measuring, reading and choosing safely.",
            questions: [
                {
                    id: "la-1", text: "Why should a voltmeter have very high resistance?",
                    options: ["So it draws almost no current and doesn't change the circuit", "So it can withstand high voltage", "So the current through it becomes large", "So it can also measure current"],
                    solution: "It is in parallel with what you measure. Low resistance would pull the voltage down."
                },
                {
                    id: "la-2", text: r`A sine wave is 6 divisions high at $2\,\text{V/div}$. What is the **peak** value in V?`, answer: 6, unit: "V",
                    traps: [{ value: 12, hint: "That is peak-to-peak. The peak is half." }, { value: 6 / Math.SQRT2, hint: "That is RMS." }],
                    solution: r`$V_{pp} = 6\cdot2 = 12\,\text{V}$, so $V_p = 6\,\text{V}$.`
                },
                {
                    id: "la-3", text: r`One period takes 4 divisions at $0.5\,\text{ms/div}$. Find the frequency in Hz.`, answer: 500, unit: "Hz",
                    traps: [{ value: 2, hint: "That is the period in ms. f = 1/T." }, { value: 2000, hint: "You used the time for one division. The period is four." }],
                    solution: r`$T = 4\cdot0.5 = 2\,\text{ms}$ and $f = 1/0.002 = 500\,\text{Hz}$.`
                },
                {
                    id: "la-4", text: r`Two sines with period 2 ms are shifted 0.25 ms in time. What is the phase shift in degrees?`, answer: 45, unit: "°",
                    solution: r`$\varphi = 360\cdot\dfrac{0.25}{2} = 45^\circ$.`
                },
                {
                    id: "la-5", text: r`Theory gives 4.00 V and you measure 3.88 V. What is the deviation in %, with sign?`, answer: -3, unit: "%",
                    traps: [{ value: -3.0928, hint: "You divided by the measured value. Divide by the theoretical one." }], tolerance: 0.01,
                    solution: r`$\dfrac{3.88 - 4.00}{4.00}\cdot100\,\% = -3\,\%$. Well within normal tolerances.`
                },
                {
                    id: "la-6", text: r`A voltmeter with $10\,\text{M}\Omega$ is put across the lower resistor of a divider with two $10\,\text{M}\Omega$ resistors on 9 V. What does it show, in V?`, answer: 3, unit: "V",
                    hint: "The voltmeter is in parallel with the lower resistor.",
                    traps: [{ value: 4.5, hint: "That is without the meter. The meter's own resistance is as large as the resistor here." }],
                    solution: r`$10 \parallel 10 = 5\,\text{M}\Omega$, so $9\cdot\dfrac{5}{10+5} = 3\,\text{V}$. The meter changes what it measures.`
                },
                {
                    id: "la-7", text: "A datasheet says β is min. 100, typ. 200, max. 300. Which value do you use to be sure that a switch saturates?",
                    options: ["100", "200", "300", "The average of all three"],
                    solution: r`The lowest $\beta$ needs the most base current. If it works for 100, it works for all.`
                },
                {
                    id: "la-8", text: "You want to see 20 mV ripple on top of 12 V DC. Which oscilloscope setting is best?",
                    options: ["AC coupling", "DC coupling", "Ground coupling", "X-Y mode"],
                    solution: "AC coupling removes the 12 V, so you can zoom in on the 20 mV."
                }
            ]
        }
    ]
} satisfies Chapter;
