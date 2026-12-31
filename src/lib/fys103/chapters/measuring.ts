import type { Chapter } from "$lib/course/types";
import { circuit, txt, W } from "$lib/course/draw";

const r = String.raw;

// two results drawn as a point with an error bar along a horizontal axis
const result = (y: number, centre: number, half: number, label: string) =>
    W(centre - half, y, centre + half, y) + W(centre - half, y - 0.35, centre - half, y + 0.35) + W(centre + half, y - 0.35, centre + half, y + 0.35) +
    `<circle class="fill" cx="${centre * 20}" cy="${y * 20}" r="4"/>` + txt(centre, y - 0.9, label);

const overlap = circuit(20, 7,
    result(1.6, 5, 2.2, "A"), result(3.6, 8, 2, "B"), result(1.6, 16, 1.4, "C"),
    W(1, 5.2, 19, 5.2), txt(10, 6.2, "measured value")
);

export default {
    id: "measuring",
    name: "Measurements and uncertainty",
    summary: "What an uncertainty means, how to write a result correctly, and how to compare two results.",
    sections: [
        {
            title: "No measurement is exact",
            blocks: [
                r`Measure a table with a ruler and you might get 74.3 cm. But is it 74.30 or 74.34? You can't tell, and a better ruler only moves the problem one digit further. Every measurement has an **uncertainty** (usikkerhet), also called **error** (feil).`,
                { idea: r`In this course "error" doesn't mean a mistake. It means the unavoidable uncertainty that comes with every measurement. The job isn't to remove it, but to know how large it is.` },
                r`We write a result as

                $$x = x_{best} \pm \delta x$$`,
                r`- $x_{best}$ is the **best estimate**.
                - $\delta x$ is the **uncertainty**, always positive.
                - It means: we are reasonably confident that the true value is between $x_{best} - \delta x$ and $x_{best} + \delta x$.`,
                r`**Why bother?** Suppose a theory predicts 9.8 and you measure 9.5. Is the theory wrong? With an uncertainty of 0.5, no. With 0.01, probably yes. Without the uncertainty the number tells you nothing.`,
                {
                    check: {
                        id: "me-c1", text: r`A length is between 14.6 cm and 15.0 cm. How large is $\delta x$ in cm when you write it as $x_{best} \pm \delta x$?`, answer: 0.2, unit: "cm",
                        traps: [{ value: 0.4, hint: "That is the full width of the interval. The uncertainty goes half of it to each side." }],
                        solution: r`The middle is 14.8 cm and it is 0.2 cm to each end: $14.8 \pm 0.2\,\text{cm}$.`
                    }
                }
            ]
        },
        {
            title: "Estimating from an instrument",
            blocks: [
                r`- **Scale** (ruler, analogue meter): often about **half** of the smallest division. If the marks are far apart you may do better, and if the object has blurry edges you do worse.
                - **Digital display**: at least the last digit. If the numbers jump around, use how much they jump. Also check the manual, since the instrument itself can be off by more.
                - **Repeated measurements**: the spread shows the uncertainty. Best when it is possible.`,
                {
                    example: r`A pendulum is timed with a stopwatch showing hundredths of a second. The results are 2.3, 2.4, 2.5 and 2.4 s. Is the uncertainty 0.01 s?`,
                    steps: [
                        r`No. The watch shows 0.01 s, but you don't start and stop it that precisely.`,
                        r`The spread is from 2.3 to 2.5 s, so $2.4 \pm 0.1\,\text{s}$ is reasonable.`
                    ]
                },
                { trap: r`A display with many digits isn't the same as an accurate measurement. **What is being measured** is often the limit, not the instrument.` }
            ]
        },
        {
            title: "Random and systematic errors",
            blocks: [
                r`- **Random errors** (tilfeldige feil) go both ways and differ each time. They show up as spread, and get smaller when you repeat and take the average.
                - **Systematic errors** (systematiske feil) push every result the same way: a ruler that has stretched, a scale that isn't zeroed, a clock that runs slow. Repeating does **not** help.`,
                { idea: r`Think of darts. Random error: the darts are spread around the centre. Systematic error: the darts are close together, but in the wrong place. **Precise** (presis) means small spread, **accurate** (nøyaktig) means close to the true value.` },
                { trap: r`You can't see systematic errors in your own data, since nothing looks strange. You find them by calibrating against something known, or by measuring in a completely different way.` },
                {
                    check: {
                        id: "me-c2", text: "A scale shows 5 g when it is empty, and you don't notice. What happens if you weigh the object 100 times and take the average?",
                        options: ["The average is still about 5 g too high", "The error is divided by 100", "The error is divided by 10", "The error becomes random"],
                        solution: "All 100 results are shifted the same way, so the average is too. This is a systematic error. Zero the scale first."
                    }
                }
            ]
        },
        {
            title: "Writing the result",
            blocks: [
                r`Two rules, and they are asked about often:`,
                r`1. **Round the uncertainty to one significant figure.** Exception: if the first digit is 1 (some also say 2), keep two.
                2. **The last digit of the result must be in the same decimal place as the uncertainty.**`,
                {
                    example: r`You get $g = 9.8234\,\text{m/s}^2$ with uncertainty $0.02385\,\text{m/s}^2$. Write it correctly.`,
                    steps: [
                        r`Uncertainty to one figure: $0.02$.`,
                        r`That is the second decimal place, so round the result there: $9.82$.`,
                        r`$g = 9.82 \pm 0.02\,\text{m/s}^2$.`
                    ]
                },
                {
                    table: [
                        ["Wrong", "Right", "Why"],
                        [r`$92.81 \pm 0.3$`, r`$92.8 \pm 0.3$`, "Too many digits in the result"],
                        [r`$6051.78 \pm 30$`, r`$6050 \pm 30$`, "The uncertainty is in the tens place"],
                        [r`$3.5 \pm 0.02$`, r`$3.50 \pm 0.02$`, "The zero carries information"],
                        [r`$1.6\cdot10^{-19} \pm 5\cdot10^{-21}$`, r`$(1.60 \pm 0.05)\cdot10^{-19}$`, "Same power of ten is easier to read"]
                    ]
                },
                r`The uncertainty has the **same unit** as the result. **Significant figures** (gjeldende siffer) are counted from the first digit that isn't zero: $0.0304$ has three.`,
                { trap: r`Round **only the final answer**. In intermediate steps, keep at least one extra digit.` }
            ]
        },
        {
            title: "Absolute and relative uncertainty",
            blocks: [
                r`1 cm uncertainty is good for a kilometre and poor for a pencil. **Relative uncertainty** (relativ usikkerhet) compares with the size of what you measure:`,
                {
                    formulas: [
                        [r`\dfrac{\delta x}{|x_{best}|}`, r`Relative (fractional) uncertainty. Has no unit, often given in %.`],
                        [r`\delta x = \text{relative} \cdot |x_{best}|`, r`Back to absolute.`]
                    ]
                },
                r`Rough guide: 10 % is a simple measurement, 1 to 2 % is careful student work, and below that takes good equipment.`,
                {
                    check: {
                        id: "me-c3", text: r`$L = 50 \pm 2\,\text{cm}$. What is the relative uncertainty in %?`, answer: 4, unit: "%",
                        traps: [{ value: 0.04, hint: "That is as a decimal number. Multiply by 100 for per cent." }, { value: 25, hint: "You divided the wrong way. Uncertainty over value." }],
                        solution: r`$2/50 = 0.04 = 4\,\%$.`
                    }
                }
            ]
        },
        {
            title: "Comparing results",
            blocks: [
                r`The difference between two results is called the **discrepancy** (avvik). It is only **significant** if it is large compared with the uncertainties.`,
                { figure: overlap, caption: "A and B overlap, so they agree. C is far from both, so something is different." },
                r`To compare with an accepted value: is it inside your interval, or close to it? To compare two measurements: do the intervals overlap? A better test comes when you know how to calculate the uncertainty of the difference.`,
                { trap: r`Write "the results agree within the uncertainties", not "the experiment was successful". And never adjust the uncertainty afterwards to make it fit.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "me-concepts",
            name: "Understand the ideas",
            description: "Random or systematic, precise or accurate, and what an uncertainty tells you.",
            questions: [
                {
                    id: "me-1", text: "What does \"error\" mean in error analysis?",
                    options: ["The unavoidable uncertainty in a measurement", "A mistake made by the person measuring", "The difference from the answer in the book", "A fault in the instrument"],
                    solution: "Mistakes should be corrected. Uncertainty is always there, even when all is done right."
                },
                {
                    id: "me-2", text: "Which of these is a random error?",
                    options: ["Your reaction time varies when you use a stopwatch", "The stopwatch runs 1 % slow", "The ruler starts at 1 mm instead of 0", "The thermometer always shows 0.5 degrees too much"],
                    why: ["", "Every time is shifted the same way.", "Every length is shifted the same way.", "Every temperature is shifted the same way."],
                    solution: "Sometimes you are early, sometimes late. The others push the result the same way each time."
                },
                {
                    id: "me-3", text: "Five measurements of a 100.0 g mass give 97.1, 97.2, 97.1, 97.0 and 97.1 g. How do you describe them?",
                    options: ["Precise but not accurate", "Accurate but not precise", "Both precise and accurate", "Neither precise nor accurate"],
                    solution: "The spread is only about 0.1 g, but they are all 3 g too low. This points to a systematic error."
                },
                {
                    id: "me-4", text: "How do you reduce the effect of a systematic error?",
                    options: ["Calibrate, or measure with a different method", "Repeat the measurement many times", "Use more digits in the calculation", "Remove the results that differ the most"],
                    solution: "Repetition only averages out random errors."
                },
                {
                    id: "me-5", text: r`A student finds $15 \pm 1$ and the accepted value is 14.2. What is a good conclusion?`,
                    options: ["The result agrees with the accepted value within the uncertainty", "The result is wrong, since 15 is not 14.2", "The accepted value has been disproved", "The uncertainty should be changed to 0.8"],
                    solution: r`The interval is 14 to 16 and contains 14.2. The discrepancy 0.8 is less than the uncertainty 1.`
                }
            ]
        },
        {
            id: "me-writing",
            name: "Writing results",
            description: "Rounding and significant figures. Easy marks when it is a habit.",
            questions: [
                {
                    id: "me-6", text: r`How should $x = 5.03\,\text{m}$ with uncertainty $0.04329\,\text{m}$ be written?`,
                    options: [r`$5.03 \pm 0.04\,\text{m}$`, r`$5.03 \pm 0.04329\,\text{m}$`, r`$5.0 \pm 0.04\,\text{m}$`, r`$5.03 \pm 0.4\,\text{m}$`],
                    solution: r`One figure in the uncertainty: $0.04$. The result ends in the same decimal place: $5.03$.`
                },
                {
                    id: "me-7", text: r`How should $t = 19.5432\,\text{s}$ with uncertainty $1\,\text{s}$ be written?`,
                    options: [r`$20 \pm 1\,\text{s}$`, r`$19 \pm 1\,\text{s}$`, r`$19.5 \pm 1\,\text{s}$`, r`$19.5432 \pm 1\,\text{s}$`],
                    why: ["", "19.54 is closer to 20 than to 19.", "The result has one digit more than the uncertainty.", "Only the first digits mean anything here."],
                    solution: r`The uncertainty is in whole seconds, so round to whole seconds: 20.`
                },
                {
                    id: "me-8", text: r`How should $q = 1.21\cdot10^{-19}\,\text{C}$ with uncertainty $2.67\cdot10^{-20}\,\text{C}$ be written?`,
                    options: [r`$(1.2 \pm 0.3)\cdot10^{-19}\,\text{C}$`, r`$(1.21 \pm 2.67)\cdot10^{-19}\,\text{C}$`, r`$(1.21 \pm 0.03)\cdot10^{-19}\,\text{C}$`, r`$(1 \pm 3)\cdot10^{-19}\,\text{C}$`],
                    solution: r`$2.67\cdot10^{-20} = 0.267\cdot10^{-19} \approx 0.3\cdot10^{-19}$, so the result is rounded to one decimal.`
                },
                {
                    id: "me-9", text: r`How many significant figures does $0.00520$ have?`, answer: 3, unit: "", tolerance: 0.001,
                    traps: [{ value: 5, hint: "Zeros in front don't count. They only place the decimal point." }, { value: 2, hint: "The last zero counts, since it tells how precise the number is." }],
                    solution: r`5, 2 and the last 0: that is 3.`
                },
                {
                    id: "me-10", text: r`$m = 200\,\text{g}$ is known to 3 %. What is the absolute uncertainty in g?`, answer: 6, unit: "g",
                    solution: r`$0.03\cdot200 = 6\,\text{g}$, so $m = 200 \pm 6\,\text{g}$.`
                },
                {
                    id: "me-11", text: "Which measurement has the smallest relative uncertainty?",
                    options: [r`$1000 \pm 5\,\text{m}$`, r`$10 \pm 0.1\,\text{m}$`, r`$2.0 \pm 0.1\,\text{m}$`, r`$0.50 \pm 0.01\,\text{m}$`],
                    why: ["", "This is 1 %.", "This is 5 %.", "This is 2 %. The smallest absolute uncertainty isn't the smallest relative one."],
                    solution: r`$5/1000 = 0.5\,\%$. The others are 1 %, 5 % and 2 %.`
                }
            ]
        }
    ]
} satisfies Chapter;
