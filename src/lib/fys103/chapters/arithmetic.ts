import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "arithmetic",
    name: "Calculating without a calculator",
    summary: "Square roots, percentages and powers of ten by hand. The midterm has no calculator, so this is worth an hour.",
    sections: [
        {
            title: "You rarely need many digits",
            blocks: [
                r`An uncertainty is rounded to **one** figure. So $\sqrt{0.0013}$ doesn't need four decimals, you only need to know that it is about $0.04$. This makes error analysis well suited to doing by hand.`,
                { idea: r`Calculate the **uncertainty** roughly (two figures are enough). Calculate the **result** more carefully.` }
            ]
        },
        {
            title: "Square roots",
            blocks: [
                r`You will take the square root of a sum of squares all the time. Two methods:`,
                r`**Known triples.** Some sums give whole numbers. Recognise them, also when they are scaled ($0.3$ and $0.4$ give $0.5$):`,
                {
                    formulas: [
                        [r`\sqrt{3^2+4^2} = 5`, r`The most common. Also 6, 8, 10.`],
                        [r`\sqrt{5^2+12^2} = 13`, r`Next most common.`],
                        [r`\sqrt{1^2+2^2+2^2} = 3`, r`For three terms.`],
                        [r`\sqrt{2^2+3^2+6^2} = 7`, r`For three terms.`]
                    ]
                },
                r`**Squeeze it between squares.** $\sqrt{20}$: $4^2 = 16$ and $5^2 = 25$. 20 is almost halfway, so about $4.5$ (exact: $4.47$).`,
                {
                    formulas: [
                        [r`\sqrt2 \approx 1.4 \quad \sqrt3 \approx 1.7 \quad \sqrt5 \approx 2.2`, r`Worth knowing by heart.`],
                        [r`\sqrt{10} \approx 3.2`, r`You need this one for powers of ten.`]
                    ]
                },
                r`**Powers of ten: make the exponent even first.** $\sqrt{1.6\cdot10^{-3}} = \sqrt{16\cdot10^{-4}} = 4\cdot10^{-2}$.`,
                { trap: r`$\sqrt{a^2 + b^2}$ is not $a + b$. And $\sqrt{0.09} = 0.3$, not $0.03$. Check by squaring: $0.03^2 = 0.0009$.` },
                {
                    check: {
                        id: "ar-c1", text: r`Calculate $\sqrt{0.03^2 + 0.04^2}$ without a calculator.`, answer: 0.05, unit: "",
                        traps: [{ value: 0.07, hint: "You added them directly. Square, add, then take the root." }, { value: 0.0025, hint: "You are almost done: take the square root." }],
                        solution: r`It is the 3-4-5 triple divided by 100: $0.05$.`
                    }
                }
            ]
        },
        {
            title: "The largest term wins",
            blocks: [
                r`With squares, large terms dominate. $\sqrt{10^2 + 3^2} = \sqrt{109} \approx 10.4$. The 3 hardly matters.`,
                { idea: r`If one term is less than about **a third** of the largest, you can ignore it. That gives an error of only about 5 %, which disappears when you round to one figure.` },
                r`This also tells you what to improve in an experiment: only the **largest** uncertainty is worth working on.`
            ]
        },
        {
            title: "Percentages and fractions",
            blocks: [
                r`- 1 %: move the decimal point two places. 1 % of 340 is 3.4.
                - Build the rest from 1 %, 5 % (half of 10 %) and 10 %.
                - From a fraction: make the denominator 100. $\dfrac{3}{20} = \dfrac{15}{100} = 15\,\%$.`,
                r`**For small changes** you can use a very useful approximation:`,
                {
                    formulas: [
                        [r`(1 + x)^n \approx 1 + nx`, r`When $x$ is much smaller than 1.`],
                        [r`1.02^3 \approx 1.06`, r`Example. Exact is 1.0612.`],
                        [r`\dfrac{1}{1.03} \approx 0.97`, r`Example with $n = -1$.`],
                        [r`\sqrt{1.04} \approx 1.02`, r`Example with $n = \tfrac12$.`]
                    ]
                },
                r`Remember it. It is the reason that relative uncertainties are multiplied by the exponent in the next chapter.`,
                { trap: r`$x$ must be written as a decimal number, not in per cent: 2 % is $0.02$.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "ar-drill",
            name: "Mental arithmetic drill",
            description: "Put the calculator away. A few per cent off is accepted where the answer isn't a round number.",
            questions: [
                {
                    id: "ar-1", text: r`$\sqrt{6^2 + 8^2}$`, answer: 10, unit: "",
                    solution: r`$\sqrt{36+64} = \sqrt{100} = 10$.`
                },
                {
                    id: "ar-2", text: r`$\sqrt{0.5^2 + 1.2^2}$`, answer: 1.3, unit: "",
                    traps: [{ value: 1.7, hint: "You added them directly." }],
                    solution: r`5-12-13 divided by 10: $1.3$.`
                },
                {
                    id: "ar-3", text: r`$\sqrt{0.0004}$`, answer: 0.02, unit: "",
                    solution: r`$\sqrt{4\cdot10^{-4}} = 2\cdot10^{-2} = 0.02$.`
                },
                {
                    id: "ar-4", text: r`Estimate $\sqrt{30}$ to one decimal.`, answer: Math.sqrt(30), unit: "",
                    solution: r`$5.5^2 = 30.25$, so just below: $5.48 \approx 5.5$.`
                },
                {
                    id: "ar-5", text: r`$\sqrt{2.5\cdot10^{-5}}$. Write it as a decimal number or like 5e-3.`, answer: 0.005, unit: "",
                    hint: r`Make the exponent even: $25\cdot10^{-6}$.`,
                    solution: r`$\sqrt{25\cdot10^{-6}} = 5\cdot10^{-3} = 0.005$.`
                },
                {
                    id: "ar-6", text: r`What is 4 % of 250?`, answer: 10, unit: "",
                    solution: r`1 % is 2.5, so 4 % is $10$.`
                },
                {
                    id: "ar-7", text: r`Write $\dfrac{0.3}{12}$ in per cent.`, answer: 2.5, unit: "%",
                    solution: r`$\dfrac{0.3}{12} = \dfrac{3}{120} = \dfrac{1}{40} = 0.025 = 2.5\,\%$.`
                },
                {
                    id: "ar-8", text: r`Use $(1+x)^n \approx 1 + nx$ to estimate $1.01^5$.`, answer: 1.05, unit: "", tolerance: 0.002,
                    solution: r`$1 + 5\cdot0.01 = 1.05$. Exact is $1.0510$.`
                },
                {
                    id: "ar-9", text: r`Three uncertainties are 10, 1 and 2. Which is closest to $\sqrt{10^2 + 1^2 + 2^2}$?`,
                    options: ["10", "13", "11.5", "105"],
                    why: ["", "That is the direct sum.", "", "That is before you take the root."],
                    solution: r`$\sqrt{105} \approx 10.2$. The two small ones barely count.`
                }
            ]
        }
    ]
} satisfies Chapter;
