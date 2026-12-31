import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "statistics",
    name: "Repeated measurements",
    summary: "Mean, standard deviation and standard deviation of the mean, and when to use which one.",
    sections: [
        {
            title: "The mean is the best estimate",
            blocks: [
                r`When you repeat a measurement $N$ times, you get slightly different results $x_1, x_2, \dots, x_N$. The random errors go both ways, so the best estimate is the **mean** (gjennomsnitt):`,
                { formulas: [[r`\bar x = \dfrac{x_1 + x_2 + \dots + x_N}{N} = \dfrac{1}{N}\sum x_i`, r`Best estimate of the true value.`]] },
                { idea: r`By hand: choose a round number close to all of them, and take the mean of the **differences**. For 71, 72, 72, 73, 72: relative to 72 the differences are $-1, 0, 0, 1, 0$, with mean 0. So $\bar x = 72$.` }
            ]
        },
        {
            title: "Standard deviation: how large is the spread?",
            blocks: [
                r`The **deviation** (avvik) of one measurement is $d_i = x_i - \bar x$. The mean of the deviations is always zero, since plus and minus cancel. So we square them first:`,
                { formulas: [[r`\sigma_x = \sqrt{\dfrac{1}{N-1}\sum (x_i - \bar x)^2}`, r`**Standard deviation** (standardavvik, SD). The typical uncertainty in **one single** measurement.`]] },
                r`**Why $N-1$?** With one measurement you know nothing about the spread, and the formula gives $0/0$, undefined, as it should. We have used one piece of information from the data to find $\bar x$, so $N-1$ remain.`,
                {
                    example: r`Find the mean and SD of 9, 9, 10, 11, 11.`,
                    steps: [
                        r`Mean: $50/5 = 10$.`,
                        r`Deviations: $-1, -1, 0, 1, 1$. Check that the sum is 0.`,
                        r`Squares: $1 + 1 + 0 + 1 + 1 = 4$.`,
                        r`Divide by $N - 1 = 4$: gives 1.`,
                        r`Take the root: $\sigma_x = 1$.`
                    ]
                },
                r`About **68 %** of the measurements normally lie within $\bar x \pm \sigma_x$.`,
                { trap: r`Order: deviation, **square**, sum, divide by $N-1$, **root**. Checking that the deviations add up to 0 catches most arithmetic mistakes.` },
                {
                    check: {
                        id: "st-c1", text: r`Find the standard deviation of 8, 10, 12.`, answer: 2, unit: "",
                        traps: [{ value: Math.sqrt(8 / 3), hint: "You divided by N = 3. Use N − 1 = 2." }, { value: 4, hint: "That is the variance. Take the square root." }],
                        solution: r`Mean 10, deviations $-2, 0, 2$, sum of squares 8, $8/2 = 4$, $\sigma_x = \sqrt4 = 2$.`
                    }
                }
            ]
        },
        {
            title: "The mean is more certain than each measurement",
            blocks: [
                r`The mean of many measurements varies less than a single one. By error propagation (all $N$ measurements have the same uncertainty $\sigma_x$, and they are added in quadrature and divided by $N$) you get:`,
                { formulas: [[r`\sigma_{\bar x} = \dfrac{\sigma_x}{\sqrt N}`, r`**Standard deviation of the mean** (standardfeil, SDOM). The uncertainty in $\bar x$.`]] },
                r`The final result of repeated measurements is written

                $$x = \bar x \pm \sigma_{\bar x}$$`,
                {
                    example: r`Four measurements give 17, 21, 21 and 21 mm. What is the result?`,
                    steps: [
                        r`Mean: $80/4 = 20$.`,
                        r`Deviations $-3, 1, 1, 1$, sum of squares $9 + 3 = 12$, $12/3 = 4$, $\sigma_x = 2\,\text{mm}$.`,
                        r`$\sigma_{\bar x} = 2/\sqrt4 = 1\,\text{mm}$.`,
                        r`Result: $20 \pm 1\,\text{mm}$.`
                    ]
                },
                { idea: r`**SD or SDOM?** SD answers "how far off might my **next** measurement be?". SDOM answers "how far off might my **mean** be?". More measurements don't make the SD smaller, only better known. The SDOM falls.` },
                { trap: r`Because of the square root, you need **4 times** as many measurements to halve the uncertainty, and 100 times as many for one more digit. At some point it is better to improve the method.` }
            ]
        },
        {
            title: "Remember the systematic errors",
            blocks: [
                r`The SDOM only counts the random errors. With enough measurements it gets as small as you like, but a wrong ruler is still wrong. If you can estimate the systematic uncertainty, for example from the manual, you combine them:`,
                { formulas: [[r`\delta x_{tot} = \sqrt{(\delta x_{ran})^2 + (\delta x_{sys})^2}`, r`Random part $\delta x_{ran} = \sigma_{\bar x}$ and systematic part $\delta x_{sys}$.`]] },
                r`When $\sigma_{\bar x}$ is much smaller than $\delta x_{sys}$, there is no point in measuring more times.`
            ]
        }
    ],
    quizzes: [
        {
            id: "st-concepts",
            name: "Understand the ideas",
            description: "SD, SDOM and what more measurements help with.",
            questions: [
                {
                    id: "st-1", text: "You go from 10 to 1000 measurements of the same thing. What happens to the standard deviation (SD)?",
                    options: ["It stays about the same", "It becomes 10 times smaller", "It becomes 100 times smaller", "It becomes larger"],
                    why: ["", "That applies to the standard deviation of the mean.", "", ""],
                    solution: "SD describes the spread of single measurements, and the method hasn't changed. The SDOM becomes 10 times smaller."
                },
                {
                    id: "st-2", text: r`You have measured a length 20 times and want to give the best value with uncertainty. Which uncertainty do you use?`,
                    options: [r`$\sigma_x/\sqrt{20}$`, r`$\sigma_x$`, r`$\sigma_x/20$`, r`$\sigma_x\cdot\sqrt{20}$`],
                    solution: "It is the mean you report, so you need the uncertainty in the mean, the SDOM."
                },
                {
                    id: "st-3", text: "Why do we square the deviations?",
                    options: ["Otherwise the positive and negative cancel to zero", "To make small deviations count more", "To get the same unit as the measurements", "Because there are N − 1 of them"],
                    why: ["", "Squaring makes large ones count more.", "Squaring changes the unit. The root brings it back.", ""],
                    solution: "The sum of the deviations from the mean is always exactly 0."
                },
                {
                    id: "st-4", text: "Your SDOM is 0.01 mm, and the instrument has a systematic uncertainty of 0.1 mm. What helps most?",
                    options: ["A better or calibrated instrument", "Ten times as many measurements", "Leaving out the systematic uncertainty", "Rounding the result less"],
                    solution: r`$\sqrt{0.01^2 + 0.1^2} \approx 0.1$. The random part no longer matters.`
                },
                {
                    id: "st-5", text: r`Approximately how many of the measurements do you expect within $\bar x \pm \sigma_x$?`,
                    options: ["68 %", "50 %", "95 %", "100 %"],
                    solution: r`68 % for a normal distribution. 95 % is within $2\sigma$.`
                }
            ]
        },
        {
            id: "st-calc",
            name: "Calculate",
            description: "By hand. Check that the deviations add up to zero.",
            questions: [
                {
                    id: "st-6", text: r`Find the mean of 24.1, 24.3, 24.2, 24.4 and 24.0.`, answer: 24.2, unit: "", tolerance: 0.001,
                    hint: "Use 24 as a starting point and take the mean of 0.1, 0.3, 0.2, 0.4 and 0.",
                    solution: r`The extra is $1.0/5 = 0.2$, so $\bar x = 24.2$.`
                },
                {
                    id: "st-7", text: r`Find the standard deviation of 4, 4, 6, 8, 8.`, answer: 2, unit: "",
                    traps: [{ value: Math.sqrt(16 / 5), hint: "You divided by N. Use N − 1 = 4." }, { value: 4, hint: "Take the square root." }],
                    solution: r`Mean 6, deviations $-2, -2, 0, 2, 2$, sum of squares 16, $16/4 = 4$, $\sigma_x = 2$.`
                },
                {
                    id: "st-8", text: r`$\sigma_x = 0.6\,\text{s}$ after 9 measurements. Find $\sigma_{\bar x}$ in s.`, answer: 0.2, unit: "s",
                    traps: [{ value: 0.6 / 9, hint: "Divide by √N, not by N." }],
                    solution: r`$0.6/\sqrt9 = 0.2\,\text{s}$.`
                },
                {
                    id: "st-9", text: r`Four measurements of a time: 10, 14, 14 and 14 s. Find the uncertainty in the **mean**, in s.`, answer: 1, unit: "s",
                    traps: [{ value: 2, hint: "That is the SD, for one measurement. Divide by √4." }],
                    solution: r`Mean 13, deviations $-3, 1, 1, 1$, sum 12, $\sigma_x = \sqrt{12/3} = 2$, $\sigma_{\bar x} = 2/2 = 1\,\text{s}$. The result is $13 \pm 1\,\text{s}$.`
                },
                {
                    id: "st-10", text: r`One measurement has $\sigma_x = 12\,\text{mm}$. How many measurements do you need for the mean to have an uncertainty of 2 mm?`, answer: 36, unit: "", tolerance: 0.001,
                    traps: [{ value: 6, hint: "√N = 6. Square it to find N." }],
                    solution: r`$12/\sqrt N = 2$ gives $\sqrt N = 6$ and $N = 36$.`
                },
                {
                    id: "st-11", text: r`10 measurements give an SDOM of 3 mm. How many do you need in total to get 1 mm with the same method?`, answer: 90, unit: "", tolerance: 0.001,
                    traps: [{ value: 30, hint: "The uncertainty falls with the square root. Three times better takes 3² as many." }],
                    solution: r`Three times smaller requires $3^2 = 9$ times as many: $90$.`
                },
                {
                    id: "st-12", text: r`The SDOM is 0.3 g and the scale has a systematic uncertainty of 0.4 g. Find the total uncertainty in g.`, answer: 0.5, unit: "g",
                    traps: [{ value: 0.7, hint: "Combine them in quadrature." }],
                    solution: r`$\sqrt{0.3^2+0.4^2} = 0.5\,\text{g}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
