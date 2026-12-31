import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "midterm",
    name: "Midterm practice and checklist",
    summary: "Mixed questions from all the chapters without a calculator, and what you should know by heart.",
    sections: [
        {
            title: "What we know about the midterm",
            blocks: [
                r`According to the course page (2026/27) the midterm must be passed, and no calculator or aids are allowed. If you fail, you get a second attempt. The page doesn't say how long it is or what kind of questions it has, so ask the lecturer or look on Canvas.`,
                r`When there is no calculator, expect simple numbers and questions about understanding: **why** do we divide by $N-1$, **when** can you use quadrature, **what** does the result mean?`
            ]
        },
        {
            title: "Know by heart",
            blocks: [
                {
                    formulas: [
                        [r`\delta q = \sqrt{(\delta x)^2 + (\delta y)^2}`, r`$q = x \pm y$.`],
                        [r`\frac{\delta q}{|q|} = \sqrt{\left(\frac{\delta x}{x}\right)^2 + \left(\frac{\delta y}{y}\right)^2}`, r`$q = xy$ or $x/y$.`],
                        [r`\frac{\delta q}{|q|} = |n|\frac{\delta x}{|x|}`, r`$q = x^n$.`],
                        [r`\delta q = \sqrt{\left(\frac{\partial q}{\partial x}\delta x\right)^2 + \dots}`, r`Everything else.`],
                        [r`\sigma_x = \sqrt{\frac{\sum (x_i-\bar x)^2}{N-1}}, \quad \sigma_{\bar x} = \frac{\sigma_x}{\sqrt N}`, r`One measurement, and the mean.`],
                        [r`68 \;/\; 95 \;/\; 99.7\,\%`, r`Within 1, 2 and 3 $\sigma$.`],
                        [r`t = \frac{|x_1 - x_2|}{\sqrt{\sigma_1^2+\sigma_2^2}}`, r`Do two results agree?`],
                        [r`w = \frac{1}{\sigma^2}, \quad \sigma_{wav} = \frac{1}{\sqrt{\sum w}}`, r`Weighted average.`],
                        [r`\nu \pm \sqrt\nu`, r`Counting.`],
                        [r`\chi^2 = \sum\frac{(O-E)^2}{E}, \quad d = n - c`, r`Chi-squared.`]
                    ]
                }
            ]
        },
        {
            title: "Check before you hand in",
            blocks: [
                r`- Is the uncertainty rounded to **one** figure (two if it starts with 1)?
                - Does the result end in the **same decimal place**?
                - Is there a **unit** on both?
                - Absolute for sums, **relative** for products?
                - Have I converted back from per cent?
                - Did I use $N-1$, and $\sqrt N$ for the mean?
                - SD or SDOM: is it about one measurement or the mean?
                - One side or both sides of the bell curve?
                - Is the uncertainty reasonable, not smaller than the best measurement allows?`
            ]
        }
    ],
    quizzes: [
        {
            id: "mi-1",
            name: "Practice midterm 1",
            description: "12 questions. No calculator, no walkthroughs.",
            questions: [
                {
                    id: "mi-1-1", text: r`How should $L = 1.2468\,\text{m}$ with uncertainty $0.0312\,\text{m}$ be written?`,
                    options: [r`$1.25 \pm 0.03\,\text{m}$`, r`$1.247 \pm 0.03\,\text{m}$`, r`$1.2 \pm 0.03\,\text{m}$`, r`$1.2468 \pm 0.0312\,\text{m}$`],
                    solution: r`One figure: $0.03$. The result to two decimals: $1.25$.`
                },
                {
                    id: "mi-1-2", text: r`$x = 80 \pm 5$ and $y = 30 \pm 12$. Find the uncertainty in $x - y$.`, answer: 13, unit: "",
                    traps: [{ value: 7, hint: "Uncertainties are never subtracted." }, { value: 17, hint: "Use quadrature." }],
                    solution: r`$\sqrt{5^2+12^2} = 13$.`
                },
                {
                    id: "mi-1-3", text: r`$P = \dfrac{V^2}{R}$. $V$ is known to 4 % and $R$ to 6 %. Find the relative uncertainty in $P$, in %.`, answer: 10, unit: "%",
                    traps: [{ value: Math.sqrt(52), hint: "V is squared and contributes 8 %." }, { value: 14, hint: "Use quadrature." }],
                    solution: r`$\sqrt{(2\cdot4)^2 + 6^2} = \sqrt{64+36} = 10\,\%$.`
                },
                {
                    id: "mi-1-4", text: r`Find the standard deviation of 19, 19, 20, 21, 21.`, answer: 1, unit: "",
                    traps: [{ value: Math.sqrt(4 / 5), hint: "Use N − 1." }],
                    solution: r`Mean 20, sum of squares 4, $4/4 = 1$, $\sigma_x = 1$.`
                },
                {
                    id: "mi-1-5", text: r`25 measurements have $\sigma_x = 2\,\text{mm}$. What is the uncertainty in the mean, in mm?`, answer: 0.4, unit: "mm",
                    traps: [{ value: 0.08, hint: "Divide by √25, not 25." }],
                    solution: r`$2/\sqrt{25} = 0.4\,\text{mm}$.`
                },
                {
                    id: "mi-1-6", text: "Which statement about systematic errors is right?",
                    options: ["They are not reduced by repeating the measurement", "They are visible as large spread", "They are included in the standard deviation of the mean", "They go both ways and cancel"],
                    solution: "They push all the results the same way, so nothing in the data reveals them."
                },
                {
                    id: "mi-1-7", text: r`A normal distribution has $X = 10$ and $\sigma = 1$. What percentage of the measurements is **above** 11?`, answer: 16, unit: "%",
                    traps: [{ value: 32, hint: "That is both sides." }],
                    solution: r`32 % is outside $1\sigma$, and half is above: $16\,\%$.`
                },
                {
                    id: "mi-1-8", text: r`Two results: $5.0 \pm 0.6$ and $7.0 \pm 0.8$. Do they agree at the 5 % level?`,
                    options: [r`On the limit: $t = 2$`, r`Yes, clearly: $t = 0.5$`, r`No, clearly: $t = 5$`, r`Yes: $t = 1$`],
                    solution: r`Difference 2.0, uncertainty $\sqrt{0.6^2+0.8^2} = 1.0$, so $t = 2$.`
                },
                {
                    id: "mi-1-9", text: r`Combine $30 \pm 1$ and $40 \pm 3$ as a weighted average. What is $x_{wav}$? (Ignore that they disagree.)`, answer: 31, unit: "", tolerance: 0.004,
                    hint: "The weights are 9 to 1.",
                    traps: [{ value: 35, hint: "That is the ordinary mean." }, { value: 32.5, hint: "The weights are 1/σ², not 1/σ." }],
                    solution: r`$\dfrac{9\cdot30 + 40}{10} = \dfrac{310}{10} = 31$.`
                },
                {
                    id: "mi-1-10", text: r`A detector counts 1600 events in 20 s. What is the uncertainty in the rate, in counts per second?`, answer: 2, unit: "",
                    traps: [{ value: Math.sqrt(80), hint: "Take the root of the counts, not of the rate." }],
                    solution: r`$\sqrt{1600}/20 = 40/20 = 2$. The rate is $80 \pm 2$ per second.`
                },
                {
                    id: "mi-1-11", text: r`Which plot gives a straight line for $s = \tfrac12 a t^2$, and what is the slope?`,
                    options: [r`$s$ against $t^2$, slope $a/2$`, r`$s$ against $t$, slope $a$`, r`$s^2$ against $t$, slope $a/2$`, r`$\ln s$ against $t$, slope 2`],
                    solution: r`With $X = t^2$ it becomes $s = \tfrac{a}{2}X$, a line through the origin.`
                },
                {
                    id: "mi-1-12", text: r`A straight line is fitted to 8 points with $\chi^2 = 6$. Find $\tilde\chi^2$.`, answer: 1, unit: "",
                    traps: [{ value: 0.75, hint: "Subtract the two parameters A and B: d = 6." }],
                    solution: r`$d = 8 - 2 = 6$ and $6/6 = 1$. A good fit.`
                }
            ]
        },
        {
            id: "mi-2",
            name: "Practice midterm 2",
            description: "12 more, slightly harder. Write the steps on paper.",
            questions: [
                {
                    id: "mi-2-1", text: r`$q = x^2 y$ where $x = 10.0 \pm 0.2$ and $y = 5.0 \pm 0.15$. Find $\delta q$.`, answer: 25, unit: "",
                    hint: "Relative: x contributes 2 · 2 %, and y contributes 3 %.",
                    traps: [{ value: 5, hint: "That is in per cent. Convert back: 5 % of q = 500." }],
                    solution: r`$\sqrt{4^2+3^2} = 5\,\%$. $q = 500$, so $\delta q = 25$. $q = 500 \pm 25$, or $500 \pm 30$ with one figure.`
                },
                {
                    id: "mi-2-2", text: r`$q = \dfrac{x}{x+y}$. Why can't you calculate step by step with the simple rules?`,
                    options: [r`$x$ occurs twice, so the numerator and denominator aren't independent`, "Because it is a fraction", "Because the sum has absolute and the fraction relative uncertainty", r`Because $y$ may be negative`],
                    why: ["", "Fractions are fine when the parts are independent.", "You can convert between the two.", ""],
                    solution: "Use the general formula with partial derivatives."
                },
                {
                    id: "mi-2-3", text: r`$q = \ln x$ with $x = 50 \pm 1$. Find $\delta q$.`, answer: 0.02, unit: "",
                    solution: r`$\dfrac{dq}{dx} = \dfrac1x$, so $\delta q = \dfrac{1}{50} = 0.02$.`
                },
                {
                    id: "mi-2-4", text: r`Measurements: 30, 34, 34 and 34 s. Find the uncertainty in the mean, in s.`, answer: 1, unit: "s",
                    traps: [{ value: 2, hint: "That is the SD. Divide by √4." }],
                    solution: r`Mean 33, deviations $-3, 1, 1, 1$, sum 12, $\sigma_x = 2$, $\sigma_{\bar x} = 1\,\text{s}$.`
                },
                {
                    id: "mi-2-5", text: r`You want the uncertainty in the mean to be 5 times smaller. How many times as many measurements do you need?`, answer: 25, unit: "", tolerance: 0.001,
                    traps: [{ value: 5, hint: "It falls with √N." }],
                    solution: r`$\sqrt N$ must be 5 times larger, so $N$ is $5^2 = 25$ times larger.`
                },
                {
                    id: "mi-2-6", text: r`In 8 measurements, one is $2.5\sigma_x$ from the mean. The probability of being outside $2.5\sigma$ is 1.2 %. What does Chauvenet's criterion say?`,
                    options: ["Expected number is about 0.1, so it may be rejected", "Expected number is about 0.1, so it must be kept", "Expected number is about 1, so it must be kept", "Expected number is 7.9, so it may be rejected"],
                    solution: r`$8\cdot0.012 \approx 0.1$, which is less than 0.5.`
                },
                {
                    id: "mi-2-7", text: r`The points $(0, 2)$, $(1, 3)$ and $(2, 7)$ are fitted with a line. Find the slope $B$.`, answer: 2.5, unit: "",
                    hint: r`$\sum x = 3$, $\sum x^2 = 5$, $\sum y = 12$, $\sum xy = 17$`,
                    solution: r`$\Delta = 15 - 9 = 6$ and $B = \dfrac{3\cdot17 - 3\cdot12}{6} = \dfrac{15}{6} = 2.5$.`
                },
                {
                    id: "mi-2-8", text: r`A die is thrown 180 times. What is the standard deviation of the number of sixes?`, answer: 5, unit: "",
                    hint: r`$\sqrt{180\cdot\tfrac16\cdot\tfrac56}$`,
                    traps: [{ value: Math.sqrt(30), hint: "Remember to multiply by 1 − p = 5/6." }],
                    solution: r`$180\cdot\tfrac16 = 30$, $30\cdot\tfrac56 = 25$, $\sigma = \sqrt{25} = 5$.`
                },
                {
                    id: "mi-2-9", text: r`Source and background: 2500 counts in 10 min. Background only: 1440 counts in 10 min, that is about $38$ in uncertainty. Which uncertainty in the source **counts** is closest?`,
                    options: ["63", "33", "88", "12"],
                    why: ["", "That is the root of the difference.", "That is the direct sum.", "Uncertainties are never subtracted."],
                    solution: r`$\sqrt{2500} = 50$, and $\sqrt{50^2 + 38^2} = \sqrt{2500 + 1440} = \sqrt{3940} \approx 63$.`
                },
                {
                    id: "mi-2-10", text: r`$\sigma_x = 6$, $\sigma_y = 8$ and $\sigma_{xy} = 0$. What is $\sigma_q$ for $q = x + y$?`, answer: 10, unit: "",
                    solution: r`Without covariance it is ordinary quadrature: $\sqrt{36+64} = 10$.`
                },
                {
                    id: "mi-2-11", text: r`Three bins have expected numbers 25, 50 and 25, and observed 30, 40 and 30. Find $\chi^2$.`, answer: 4, unit: "",
                    solution: r`$\dfrac{25}{25} + \dfrac{100}{50} + \dfrac{25}{25} = 1 + 2 + 1 = 4$.`
                },
                {
                    id: "mi-2-12", text: "A student measures g to 9.3 ± 0.1 m/s². What is the best conclusion?",
                    options: ["The discrepancy from 9.8 is highly significant, so look for a systematic error", "The value of g in the book is wrong", "The result is fine, since it is only 5 % off", "The uncertainty should be increased to 0.5"],
                    why: ["", "It is far more likely that something is wrong with your experiment.", "It is the uncertainty that decides, not the per cent.", "You can't adjust the uncertainty to make it fit."],
                    solution: r`$t = 0.5/0.1 = 5$. It doesn't happen by chance. Something pushes the result down.`
                }
            ]
        }
    ]
} satisfies Chapter;
