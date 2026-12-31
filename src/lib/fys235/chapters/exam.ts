import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "exam",
    name: "Mixed practice and checklist",
    summary: "Questions from all chapters, without telling you which method to use. Like on an exam or assignment.",
    sections: [
        {
            title: "Before you hand it in",
            blocks: [
                r`The FYS235 course page (2026/27) lists a 3.5 hour written exam with only a handed-out calculator. So the formulas have to be in your head, or you must be able to derive them. Go through this list for every answer:`,
                r`- Is the **prefix** right? k, m and µ are the most common mistakes.
                - Is the **unit** right, and written down?
                - Is the **sign** right? Inverting stages give a minus.
                - **RMS or peak?** Power needs RMS, diodes see the peak.
                - Are the diode's or transistor's **0.7 V** subtracted?
                - Did I check the **region** (active, saturation, triode) after assuming it?
                - Is the output **within the supply voltage**?
                - Is the **load** included in parallel?
                - Did I answer **what was asked**, for example $V_{CE}$ and not $V_C$?`
            ]
        },
        {
            title: "What to know by heart",
            blocks: [
                {
                    formulas: [
                        [r`V = RI, \quad P = VI`, r`Together with KCL and KVL, the basis for everything.`],
                        [r`V_{out} = V_{in}\frac{R_2}{R_1+R_2}`, r`Voltage divider.`],
                        [r`Z_C = \frac{1}{j\omega C}, \quad Z_L = j\omega L`, r`AC. Rules from DC still apply.`],
                        [r`v = V_\infty + (V_0 - V_\infty)e^{-t/\tau}`, r`All charging and discharging.`],
                        [r`V_{BE} = 0.7, \quad I_C = \beta I_B`, r`BJT in the active region.`],
                        [r`I_D = k(V_{GS}-V_{TH})^2`, r`MOSFET in saturation.`],
                        [r`A_v = -g_m R_{out}`, r`Shared by common emitter ($g_m = I_C/26\,\text{mV}$) and common source, where $R_{out}$ is all resistance at the output in parallel.`],
                        [r`V_+ = V_-, \quad I_\pm = 0`, r`Op-amp with negative feedback.`],
                        [r`f_c = \frac{1}{2\pi RC}`, r`Filters.`]
                    ]
                },
                { idea: r`Notice how few there are. Most other formulas in the course can be derived from these with KCL and KVL.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "ex-1",
            name: "Mixed set 1",
            description: "10 questions. Try without looking back at the walkthroughs.",
            questions: [
                {
                    id: "ex-1-1", text: r`$6\,\text{k}\Omega$ is in parallel with $12\,\text{k}\Omega$, and this is in series with $2\,\text{k}\Omega$. Everything is connected to 18 V. Find the current from the source in mA.`, answer: 3, unit: "mA",
                    traps: [{ value: 0.9, hint: "You added all of them in series. Two of them are in parallel." }],
                    solution: r`$6\parallel12 = 4\,\text{k}\Omega$. Total $6\,\text{k}\Omega$. $I = 18/6000 = 3\,\text{mA}$.`
                },
                {
                    id: "ex-1-2", text: r`Which statement about P-type silicon is correct?`,
                    options: ["It is neutral, and holes are the majority carriers", "It is positively charged, since holes are positive", "It is made by adding atoms with five outer electrons", "It contains no free electrons at all"],
                    why: ["", "The material as a whole has equally many protons and electrons.", "That gives N-type.", "There are a few, the minority carriers."],
                    solution: r`Acceptors with three outer electrons make holes, but no net charge. A few electrons remain: $n = n_i^2/N_A$.`
                },
                {
                    id: "ex-1-3", text: r`A half-wave rectifier (one silicon diode) gets $9\,\text{V}_{rms}$. What is the peak output voltage?`, answer: 9 * Math.SQRT2 - 0.7, unit: "V", tolerance: 0.01,
                    traps: [{ value: 8.3, hint: "Convert RMS to peak first." }, { value: 9 * Math.SQRT2 - 1.4, hint: "Half-wave has only one diode." }, { value: 9 * Math.SQRT2, hint: "Subtract the diode voltage." }],
                    solution: r`$9\sqrt2 - 0.7 = 12.73 - 0.7 = 12.03\,\text{V}$.`
                },
                {
                    id: "ex-1-4", text: r`An NPN transistor has $V_B = 2.7\,\text{V}$, $R_E = 500\,\Omega$ to ground, $R_C = 1\,\text{k}\Omega$ to $V_{CC} = 12\,\text{V}$ and high $\beta$. Find $V_{CE}$.`, answer: 6, unit: "V",
                    traps: [{ value: 8, hint: "That is V_C. Subtract V_E = 2 V." }],
                    solution: r`$V_E = 2\,\text{V}$, $I_C \approx I_E = 4\,\text{mA}$, $V_C = 12 - 4 = 8\,\text{V}$, $V_{CE} = 8 - 2 = 6\,\text{V}$.`
                },
                {
                    id: "ex-1-5", text: r`A series circuit has $R = 40\,\Omega$, $X_L = 80\,\Omega$ and $X_C = 50\,\Omega$. Find $|Z|$ in $\Omega$.`, answer: 50, unit: "Ω",
                    traps: [{ value: 170, hint: "You added everything directly." }, { value: Math.hypot(40, 130), hint: "The reactances have opposite signs. Subtract them." }, { value: 70, hint: "R and X can't be added directly. Use Pythagoras." }],
                    solution: r`$X = 80 - 50 = 30\,\Omega$ and $|Z| = \sqrt{40^2+30^2} = 50\,\Omega$.`
                },
                {
                    id: "ex-1-6", text: r`A non-inverting op-amp has $R_f = 30\,\text{k}\Omega$ and $R_g = 10\,\text{k}\Omega$. The input is $-0.5\,\text{V}$. Find the output, with sign.`, answer: -2, unit: "V",
                    traps: [{ value: 1.5, hint: "That is the inverting formula." }, { value: -1.5, hint: "You forgot the 1 +." }],
                    solution: r`$A_v = 1 + 3 = 4$, so $V_{out} = 4\cdot(-0.5) = -2\,\text{V}$.`
                },
                {
                    id: "ex-1-7", text: r`A MOSFET has $k = 2\,\text{mA/V}^2$, $V_{TH} = 1.5\,\text{V}$ and $V_{GS} = 3\,\text{V}$. $V_{DS} = 6\,\text{V}$. Find $I_D$ in mA.`, answer: 4.5, unit: "mA",
                    traps: [{ value: 18, hint: "You forgot to subtract the threshold voltage." }, { value: 3, hint: "You forgot to square." }],
                    solution: r`$6 \geq 1.5$, so saturation. $I_D = 2\cdot1.5^2 = 4.5\,\text{mA}$.`
                },
                {
                    id: "ex-1-8", text: r`An RC high-pass filter should have $f_c = 100\,\text{Hz}$ with $R = 16\,\text{k}\Omega$. Find $C$ in nF.`, answer: 1 / (2 * Math.PI * 100 * 16e3) * 1e9, unit: "nF",
                    traps: [{ value: 625, hint: "You forgot 2π." }],
                    solution: r`$C = \dfrac{1}{2\pi\cdot100\cdot16\cdot10^{3}} = 99.5\,\text{nF}$. Choose the standard value 100 nF.`
                },
                {
                    id: "ex-1-9", text: r`A $100\,\mu\text{F}$ capacitor is charged to 10 V and discharges through $20\,\text{k}\Omega$. What is the voltage after 4 s?`, answer: 10 * Math.exp(-2), unit: "V",
                    traps: [{ value: 10 * (1 - Math.exp(-2)), hint: "That is the formula for charging." }],
                    solution: r`$\tau = 2\,\text{s}$, so $v = 10e^{-2} = 1.353\,\text{V}$.`
                },
                {
                    id: "ex-1-10", text: "An amplifier stage should drive a loudspeaker with low resistance without losing voltage. Which one do you put last?",
                    options: ["Emitter follower", "Common emitter", "Voltage divider", "RC low-pass filter"],
                    solution: "An emitter follower has low output resistance. It doesn't amplify voltage, but it delivers current."
                }
            ]
        },
        {
            id: "ex-2",
            name: "Mixed set 2",
            description: "10 more, slightly longer. Write the steps on paper.",
            questions: [
                {
                    id: "ex-2-1", text: r`A network has open-circuit voltage 15 V. When $1\,\text{k}\Omega$ is connected, the voltage falls to 10 V. Find $R_{Th}$ in $\Omega$.`, answer: 500, unit: "Ω",
                    traps: [{ value: 1500, hint: "That is the total resistance, R_Th + R_L." }],
                    solution: r`$I = 10/1000 = 10\,\text{mA}$. $R_{Th}$ has $15 - 10 = 5\,\text{V}$ across it: $5/0.01 = 500\,\Omega$.`
                },
                {
                    id: "ex-2-2", text: r`A full-wave bridge has peak output 16 V, $C = 2200\,\mu\text{F}$, load 330 mA and 50 Hz mains. What is the **lowest** voltage across the capacitor?`, answer: 16 - 0.33 / (100 * 2200e-6), unit: "V", tolerance: 0.01,
                    hint: "Find the ripple, and subtract all of it from the peak.",
                    traps: [{ value: 16 - 0.33 / (50 * 2200e-6), hint: "The ripple frequency for full-wave is 100 Hz." }, { value: 15.25, hint: "That is the average. The lowest point is the full ripple below the peak." }],
                    solution: r`$V_r = \dfrac{0.33}{100\cdot2200\cdot10^{-6}} = 1.5\,\text{V}$, so the lowest is $16 - 1.5 = 14.5\,\text{V}$. Enough for a 12 V regulator with 2 V dropout.`
                },
                {
                    id: "ex-2-3", text: r`A BJT switch controls a 50 mA load. $\beta_{min} = 80$ and the control voltage is 3.3 V. You want 4 times more base current than the minimum. Find $R_B$ in $\text{k}\Omega$.`, answer: 2.6 / (4 * 0.05 / 80) / 1e3, unit: "kΩ",
                    traps: [{ value: 3.3 / 0.0025 / 1e3, hint: "Subtract 0.7 V for the base-emitter junction." }, { value: 4.16, hint: "You forgot the factor of 4 in base current." }],
                    solution: r`$I_{B,min} = 50/80 = 0.625\,\text{mA}$, four times is $2.5\,\text{mA}$. $R_B = \dfrac{3.3-0.7}{0.0025} = 1040\,\Omega = 1.04\,\text{k}\Omega$. Choose $1\,\text{k}\Omega$.`
                },
                {
                    id: "ex-2-4", text: r`A common emitter has $I_C = 1.3\,\text{mA}$, $R_C = 4\,\text{k}\Omega$ and load $R_L = 4\,\text{k}\Omega$. $R_E$ is bypassed. Find $A_v$, with sign.`, answer: -100, unit: "",
                    traps: [{ value: -200, hint: "Include the load in parallel with R_C." }],
                    solution: r`$r_e = 26/1.3 = 20\,\Omega$, $R_C\parallel R_L = 2\,\text{k}\Omega$, $A_v = -2000/20 = -100$.`
                },
                {
                    id: "ex-2-5", text: r`An inverting stage with gain $-10$ is followed by a non-inverting stage with gain 5. The input is a sine with peak value 40 mV. What is the peak-to-peak value of the output, in V?`, answer: 4, unit: "V",
                    traps: [{ value: 2, hint: "That is the peak value. Peak-to-peak is twice as much." }, { value: 0.6, hint: "Gains in a chain are multiplied, not added." }],
                    solution: r`$|A| = 50$, peak $50\cdot0.04 = 2\,\text{V}$, and peak-to-peak $4\,\text{V}$. The sign only means that it is inverted.`
                },
                {
                    id: "ex-2-6", text: r`A Zener regulator has $V_S = 15\,\text{V}$, $V_Z = 9\,\text{V}$ and $R_S = 200\,\Omega$. What is the largest load current before it stops regulating, in mA?`, answer: 30, unit: "mA",
                    hint: r`At the limit, $I_Z = 0$.`,
                    traps: [{ value: 75, hint: "The voltage across R_S is 15 − 9 V." }, { value: 45, hint: "You used 9 V across R_S. It has 15 − 9 V." }],
                    solution: r`$I_S = (15-9)/200 = 30\,\text{mA}$. When the load takes all of it, nothing is left for the Zener.`
                },
                {
                    id: "ex-2-7", text: r`$R_1 = 10\,\text{k}\Omega$ from 5 V to the plus input, $R_2 = 10\,\text{k}\Omega$ from there to ground. A signal of 2 V is on the minus input. There is no feedback and the supply is 0 to 5 V. What is the output?`,
                    options: ["High, close to 5 V", "Low, close to 0 V", "2.5 V", "0.5 V"],
                    why: ["", "That would happen if the minus input were the highest.", "That is the reference voltage at the plus input.", "Without feedback it doesn't subtract with gain 1."],
                    solution: r`$V_+ = 2.5\,\text{V}$ is larger than $V_- = 2\,\text{V}$, so the comparator goes high.`
                },
                {
                    id: "ex-2-8", text: r`$20\,\text{V}_{rms}$ is applied to $Z = 30 + j40\,\Omega$. Find the real power in W.`, answer: 4.8, unit: "W",
                    traps: [{ value: 8, hint: "That is the apparent power, V²/|Z|. Only R uses power." }, { value: 400 / 30, hint: "R doesn't have all 20 V across it. Find the current first." }],
                    solution: r`$|Z| = 50\,\Omega$, $I = 0.4\,\text{A}$, $P = 30\cdot0.4^2 = 4.8\,\text{W}$.`
                },
                {
                    id: "ex-2-9", text: r`A common-source amplifier has $k = 1\,\text{mA/V}^2$, $V_{GS} - V_{TH} = 1.5\,\text{V}$ and $R_D = 2\,\text{k}\Omega$, no load. Find $A_v$, with sign.`, answer: -6, unit: "",
                    traps: [{ value: -3, hint: "Remember the factor 2 in g_m = 2k(V_GS − V_TH)." }, { value: -4.5, hint: "You used I_D instead of g_m." }],
                    solution: r`$g_m = 2\cdot1\cdot1.5 = 3\,\text{mS}$, so $A_v = -3\cdot2 = -6$.`
                },
                {
                    id: "ex-2-10", text: r`A low-pass filter has gain $-40\,\text{dB}$ at 100 kHz and is first order. Roughly what is the cut-off frequency in kHz?`, answer: 1, unit: "kHz",
                    hint: "First order falls 20 dB per decade.",
                    traps: [{ value: 10, hint: "That is one decade, which is only 20 dB. You need two." }],
                    solution: r`40 dB is two decades, that is a factor of 100. $100/100 = 1\,\text{kHz}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
