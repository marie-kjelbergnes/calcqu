import type { Chapter } from "$lib/course/types";
import { circuit, txt, W } from "$lib/course/draw";

const r = String.raw;

const plain_box = (x: number, y: number, w: number, h: number) => W(x, y, x + w, y, x + w, y + h, x, y + h, x, y);

const bands = circuit(20, 9,
    txt(3.5, 1, "conductor"), plain_box(1, 2, 5, 2.8), plain_box(1, 4.2, 5, 3),
    txt(10, 1, "semiconductor"), plain_box(7.5, 2, 5, 2), plain_box(7.5, 5.2, 5, 2), txt(10, 4.6, "small gap"),
    txt(16.5, 1, "insulator"), plain_box(14, 1.7, 5, 1.6), plain_box(14, 6, 5, 1.2), txt(16.5, 4.6, "large gap"),
    txt(10, 8.3, "upper box: conduction band, lower box: valence band")
);

const junction = circuit(18, 8,
    plain_box(1, 2, 16, 3.6), W(7, 2, 7, 5.6), W(11, 2, 11, 5.6), W(9, 2, 9, 5.6),
    txt(4, 1.2, "P-type"), txt(14, 1.2, "N-type"), txt(9, 1.2, "depletion"),
    txt(4, 3.2, "free holes"), txt(4, 4.4, "○  ○  ○"), txt(14, 3.2, "free electrons"), txt(14, 4.4, "●  ●  ●"),
    txt(8, 3.2, "−"), txt(8, 4.4, "−"), txt(10, 3.2, "+"), txt(10, 4.4, "+"),
    W(10.6, 6.6, 7.4, 6.6), W(7.8, 6.3, 7.4, 6.6, 7.8, 6.9), txt(9, 7.4, "electric field")
);

export default {
    id: "semiconductors",
    name: "Semiconductor physics",
    summary: "Electrons and holes, doping, and the PN junction that diodes and transistors are built from.",
    sections: [
        {
            title: "Between conductor and insulator",
            blocks: [
                r`In a solid, electrons can only have energies within certain **bands**. The **valence band** holds the electrons that bind the atoms together. In the **conduction band**, electrons are free to move and carry current. Between them there may be a **band gap** $E_g$ where no electron can be.`,
                { figure: bands, caption: "The size of the gap decides how well the material conducts." },
                {
                    formulas: [
                        [r`E_g \approx 1.1\,\text{eV}`, r`Silicon, the most used material.`],
                        [r`E_g \approx 0.67\,\text{eV}`, r`Germanium.`],
                        [r`E_g \approx 1.4\,\text{eV}`, r`Gallium arsenide, used for infrared LEDs.`]
                    ]
                },
                r`One **electronvolt** (eV) is the energy an electron gets from 1 volt: $1\,\text{eV} = 1.6\cdot10^{-19}\,\text{J}$.`,
                { idea: r`In a metal, heating gives **more** resistance because the atoms shake more. In a pure semiconductor, heating gives **less** resistance because more electrons get enough energy to cross the gap.` }
            ]
        },
        {
            title: "Electrons and holes",
            blocks: [
                r`Silicon has 4 outer electrons and shares them with 4 neighbours. When heat tears one electron loose, it leaves an empty place, a **hole**. A neighbour electron can jump into the hole, which moves the hole the other way. So a hole acts as a **positive charge that can move**.`,
                { idea: r`Think of a full row of seats in a cinema with one empty seat. When people move one seat to the left, one by one, the empty seat travels to the right.` },
                r`Pure silicon is called **intrinsic**. It has equally many electrons ($n$) and holes ($p$), and very few of either.`,
                {
                    formulas: [
                        [r`n = p = n_i`, r`Pure silicon. At room temperature $n_i \approx 1.5\cdot10^{10}\,\text{cm}^{-3}$ (some books use $1.0\cdot10^{10}$).`],
                        [r`n\,p = n_i^2`, r`**Mass action law**. Holds also for doped silicon in equilibrium.`]
                    ]
                }
            ]
        },
        {
            title: "Doping",
            blocks: [
                r`We get far better control by replacing about one in a million silicon atoms with another element.`,
                r`- **N-type**: add atoms with **5** outer electrons (phosphorus, arsenic), called **donors**. The fifth electron is left over and becomes free. Electrons are in the majority.
                - **P-type**: add atoms with **3** outer electrons (boron, gallium), called **acceptors**. One bond lacks an electron, which makes a hole. Holes are in the majority.`,
                {
                    formulas: [
                        [r`n \approx N_D, \quad p = \dfrac{n_i^2}{N_D}`, r`N-type with donor concentration $N_D$.`],
                        [r`p \approx N_A, \quad n = \dfrac{n_i^2}{N_A}`, r`P-type with acceptor concentration $N_A$.`]
                    ]
                },
                { trap: r`N-type material is **not** negatively charged. Each donor brings one extra electron but also one extra proton. The material as a whole is neutral. N and P describe the free carriers.` },
                {
                    example: r`Silicon is doped with $N_D = 10^{16}\,\text{cm}^{-3}$. Find $n$ and $p$ with $n_i = 1.5\cdot10^{10}\,\text{cm}^{-3}$.`,
                    steps: [
                        r`Donors give N-type: $n \approx 10^{16}\,\text{cm}^{-3}$.`,
                        r`$p = \dfrac{(1.5\cdot10^{10})^2}{10^{16}} = \dfrac{2.25\cdot10^{20}}{10^{16}} = 2.25\cdot10^{4}\,\text{cm}^{-3}$.`,
                        r`There are almost $10^{12}$ times more electrons than holes.`
                    ]
                },
                {
                    check: {
                        id: "se-c1", text: "Silicon is doped with boron, which has 3 outer electrons. What do you get?",
                        options: ["P-type, with holes in the majority", "N-type, with electrons in the majority", "P-type, with a positive total charge", "An insulator"],
                        why: ["", "That needs 5 outer electrons.", "The carriers are positive, but the material as a whole is neutral.", "Doping makes it conduct better."],
                        solution: "One missing electron per boron atom gives one hole each."
                    }
                }
            ]
        },
        {
            title: "Drift and diffusion",
            blocks: [
                r`Carriers move for two reasons:`,
                r`- **Drift**: an electric field pushes them. This is ordinary current, as in a resistor.
                - **Diffusion**: they spread from where there are many to where there are few, like a drop of ink in water. No field is needed.`,
                {
                    formulas: [
                        [r`\sigma = q\,(n\mu_n + p\mu_p)`, r`Conductivity. $\mu$ is mobility, how easily the carrier moves. $q = 1.6\cdot10^{-19}\,\text{C}$.`],
                        [r`\rho = \dfrac{1}{\sigma}`, r`Resistivity.`]
                    ]
                },
                r`In silicon $\mu_n$ is about 2 to 3 times $\mu_p$: electrons move more easily than holes. This is why NPN and N-channel transistors are most common.`,
                { trap: r`$\mu$ is used both for mobility and for the prefix micro. The context decides.` }
            ]
        },
        {
            title: "The PN junction",
            blocks: [
                r`Now put P-type and N-type together. This is the most important structure in the course.`,
                r`1. Electrons diffuse from N to P, and holes from P to N, since there are few of them on the other side.
                2. Near the border they meet and disappear in pairs (**recombination**).
                3. Left behind are atoms that can't move: negative ones on the P side and positive ones on the N side.
                4. These create an electric field that pushes back, until diffusion and drift balance.`,
                { figure: junction, caption: "The depletion region has no free carriers. The field points from N to P." },
                r`The region without free carriers is the **depletion region**, and the voltage across it is the **built-in potential**, about 0.6 to 0.8 V in silicon.`,
                {
                    formulas: [
                        [r`V_{bi} = V_T \ln\dfrac{N_A N_D}{n_i^2}`, r`Built-in potential.`],
                        [r`V_T = \dfrac{kT}{q} \approx 26\,\text{mV}`, r`**Thermal voltage** at room temperature (300 K). Used again for diodes and transistors.`]
                    ]
                },
                r`Applying a voltage changes the balance:`,
                r`- **Forward bias** (plus on P): the external voltage works against the barrier. The depletion region shrinks, and from about 0.7 V large currents flow.
                - **Reverse bias** (plus on N): the barrier and depletion region grow. Only a tiny leakage current flows.`,
                { idea: r`**P** to **P**ositive gives forward bias. The junction is a one-way valve, and that is what a diode is.` },
                { trap: r`You can't measure the built-in potential with a voltmeter, or use the junction as a battery. The contacts at the ends cancel it.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "se-concepts",
            name: "Understand the ideas",
            description: "Carriers, doping and the junction. Typical short exam questions.",
            questions: [
                {
                    id: "se-1", text: "What is a hole?",
                    options: ["A missing electron in a bond, which acts as a mobile positive charge", "A free proton moving through the crystal", "A missing atom in the crystal", "An electron with positive energy"],
                    why: ["", "Protons stay in the nuclei.", "The atom is there, only a bond electron is missing.", "It is the absence of an electron."],
                    solution: "When neighbouring electrons fill the hole one after another, the hole moves the opposite way."
                },
                {
                    id: "se-2", text: "What is the total charge of a piece of N-type silicon?",
                    options: ["Zero", "Negative", "Positive", "It depends on the doping level"],
                    solution: "Each donor atom arrives with as many protons as electrons."
                },
                {
                    id: "se-3", text: "What happens to the resistance of pure silicon when it gets warmer?",
                    options: ["It decreases, since more carriers are released", "It increases, as in metals", "It stays constant", "It becomes zero"],
                    solution: "More electrons get enough energy to cross the band gap, and that outweighs the increased vibration."
                },
                {
                    id: "se-4", text: "Why are there no free carriers in the depletion region?",
                    options: ["Electrons and holes have recombined, and the field sweeps out new ones", "The material there is not doped", "The atoms there have been removed", "It is too cold there"],
                    solution: "What remains are the charged donor and acceptor atoms, which are fixed in the crystal and make the field."
                },
                {
                    id: "se-5", text: "You connect plus to the N side and minus to the P side. What happens?",
                    options: ["The depletion region widens and almost no current flows", "The depletion region shrinks and a large current flows", "Nothing changes in the depletion region", "The current grows exponentially with the voltage"],
                    why: ["", "That is forward bias, plus on P.", "The external voltage adds to the barrier.", "That applies in the forward direction."],
                    solution: "This is reverse bias. Carriers are pulled away from the junction."
                },
                {
                    id: "se-6", text: "What drives electrons from the N side to the P side when a junction is formed?",
                    options: ["Diffusion, from high to low concentration", "Drift in the built-in field", "Gravity", "An external battery"],
                    why: ["", "The field works the other way and pushes electrons back to N.", "", "No source is connected."],
                    solution: "Diffusion starts it, and the field that builds up stops it."
                }
            ]
        },
        {
            id: "se-calc",
            name: "Calculate",
            description: "Concentrations and built-in potential. Write for example 2.25e4 for large numbers.",
            questions: [
                {
                    id: "se-7", text: r`Silicon has $N_A = 10^{15}\,\text{cm}^{-3}$ acceptors. Use $n_i = 1.5\cdot10^{10}\,\text{cm}^{-3}$. What is the **electron** concentration in $\text{cm}^{-3}$?`, answer: 2.25e5, unit: "cm^-3",
                    hint: "Acceptors make P-type, so electrons are the minority.",
                    traps: [{ value: 1e15, hint: "That is the hole concentration. Electrons are the minority here." }, { value: 1.5e-5, hint: "You forgot to square n_i." }],
                    solution: r`$n = \dfrac{n_i^2}{N_A} = \dfrac{2.25\cdot10^{20}}{10^{15}} = 2.25\cdot10^{5}\,\text{cm}^{-3}$.`
                },
                {
                    id: "se-8", text: r`A junction has $N_A = 10^{17}$ and $N_D = 10^{16}\,\text{cm}^{-3}$. Use $n_i = 1.5\cdot10^{10}\,\text{cm}^{-3}$ and $V_T = 26\,\text{mV}$. Find $V_{bi}$ in V.`,
                    answer: 0.026 * Math.log(1e33 / 2.25e20), unit: "V",
                    traps: [{ value: 0.026 * Math.log10(1e33 / 2.25e20), hint: "You used log base 10. Use ln." }],
                    solution: r`$\dfrac{N_A N_D}{n_i^2} = \dfrac{10^{33}}{2.25\cdot10^{20}} = 4.444\cdot10^{12}$. $\ln$ of that is $29.12$, so $V_{bi} = 0.026\cdot29.12 = 0.757\,\text{V}$.`
                },
                {
                    id: "se-9", text: r`Find the thermal voltage $V_T = kT/q$ at $27^\circ\text{C}$, in mV. Use $k = 1.38\cdot10^{-23}\,\text{J/K}$ and $q = 1.6\cdot10^{-19}\,\text{C}$.`, answer: 1.38e-23 * 300 / 1.6e-19 * 1e3, unit: "mV",
                    traps: [{ value: 1.38e-23 * 27 / 1.6e-19 * 1e3, hint: "Temperature must be in kelvin: 27 + 273 = 300 K." }],
                    solution: r`$V_T = \dfrac{1.38\cdot10^{-23}\cdot300}{1.6\cdot10^{-19}} = 0.0259\,\text{V} = 25.9\,\text{mV}$.`
                },
                {
                    id: "se-10", text: r`N-type silicon has $n = 10^{16}\,\text{cm}^{-3}$ and $\mu_n = 1350\,\text{cm}^2/(\text{V s})$. Ignore the holes. Find the resistivity in $\Omega\,\text{cm}$.`, answer: 1 / (1.6e-19 * 1e16 * 1350), unit: "Ωcm",
                    traps: [{ value: 2.16, hint: "That is the conductivity. The resistivity is one divided by it." }],
                    solution: r`$\sigma = 1.6\cdot10^{-19}\cdot10^{16}\cdot1350 = 2.16\,(\Omega\,\text{cm})^{-1}$, so $\rho = 1/2.16 = 0.463\,\Omega\,\text{cm}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
