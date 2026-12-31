import type { Chapter } from "$lib/course/types";
import { plot } from "$lib/course/draw";

const r = String.raw;

const gauss = (s: number, m = 0) => (x: number) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

const histogram = plot({
    x: [22, 30], y: [0, 0.4], xlabel: "measured value", ylabel: "fraction per unit",
    xticks: [[23, "23"], [24, "24"], [25, "25"], [26, "26"], [27, "27"], [28, "28"], [29, "29"]], yticks: [[0, "0"], [0.1, "0.1"], [0.2, "0.2"], [0.3, "0.3"], [0.4, "0.4"]],
    bars: [[22.5, 23.5, 0.03], [23.5, 24.5, 0.11], [24.5, 25.5, 0.22], [25.5, 26.5, 0.29], [26.5, 27.5, 0.2], [27.5, 28.5, 0.12], [28.5, 29.5, 0.03]],
    curves: []
});
const sigma = plot({
    x: [-3.6, 3.6], y: [0, 0.45], xlabel: "distance from the centre", ylabel: "f(x)",
    xticks: [[-3, "−3σ"], [-2, "−2σ"], [-1, "−σ"], [0, "X"], [1, "σ"], [2, "2σ"], [3, "3σ"]],
    curves: [{ f: gauss(1), label: "68 %", at: [-0.4, 0.15] }], areas: [{ f: gauss(1), from: -1, to: 1 }]
});
const widths = plot({
    x: [-6, 6], y: [0, 0.45], xlabel: "x", ylabel: "f(x)", xticks: [[0, "X"]],
    curves: [{ f: gauss(1), label: "small σ: precise", at: [1, 0.3] }, { f: gauss(2.2), label: "large σ: imprecise", at: [2.6, 0.12], dashed: true }]
});
const outside = plot({
    x: [-3.6, 3.6], y: [0, 0.45], xlabel: "distance from the expected value", ylabel: "f(x)",
    xticks: [[-2, "−tσ"], [0, "X"], [2, "tσ"]],
    curves: [{ f: gauss(1) }], areas: [{ f: gauss(1), from: -3.6, to: -2 }, { f: gauss(1), from: 2, to: 3.6 }]
});

const probabilities = [
    ["t (number of σ)", "0.5", "1", "1.5", "2", "2.5", "3"],
    ["inside", "38 %", "68 %", "87 %", "95 %", "98.8 %", "99.7 %"],
    ["outside", "62 %", "32 %", "13 %", "5 %", "1.2 %", "0.3 %"]
];

export default {
    id: "normal",
    name: "The normal distribution",
    summary: "Histograms, the bell curve, and how to decide whether a deviation is significant.",
    sections: [
        {
            title: "Histograms and distributions",
            blocks: [
                r`With many measurements, a list is hard to read. Divide the axis into intervals (**bins**) and count how many land in each: a **histogram** (histogram).`,
                { figure: histogram, caption: "Histogram where the area of each bar is the fraction of the measurements." },
                r`When you make more and more measurements with narrower bins, the histogram approaches a smooth curve, the **limiting distribution** (grensefordeling) $f(x)$.`,
                {
                    formulas: [
                        [r`\int_a^b f(x)\,dx`, r`The probability that a measurement lands between $a$ and $b$. **Area is probability.**`],
                        [r`\int_{-\infty}^{\infty} f(x)\,dx = 1`, r`**Normalised**: it has to land somewhere.`]
                    ]
                },
                { trap: r`The height $f(x)$ isn't a probability. Only area is. The probability of getting exactly one given value is zero.` }
            ]
        },
        {
            title: "The bell curve",
            blocks: [
                r`When a measurement is affected by **many small, independent, random** errors, the distribution becomes a **normal distribution** (normalfordeling), also called a Gauss curve:`,
                { formulas: [[r`f(x) = \dfrac{1}{\sigma\sqrt{2\pi}}\,e^{-(x-X)^2/2\sigma^2}`, r`$X$ is the centre (the true value, with no systematic errors) and $\sigma$ is the width.`]] },
                r`The fraction in front makes the area 1. So a narrow curve must be tall:`,
                { figure: widths, caption: "Same centre and same area, different width." },
                r`With a finite number of measurements, $\bar x$ is the best estimate of $X$, and the standard deviation $\sigma_x$ (with $N-1$) is the best estimate of $\sigma$.`
            ]
        },
        {
            title: "68, 95 and 99.7",
            blocks: [
                { figure: sigma, caption: "The shaded area within one standard deviation is 68 % of the total." },
                { table: probabilities, caption: "Probability of being within or outside t standard deviations. Learn 68, 95 and 99.7." },
                r`The curve is symmetric. So if 32 % is outside $\pm1\sigma$, then 16 % is **above** $+1\sigma$ and 16 % is below $-1\sigma$.`,
                {
                    check: {
                        id: "no-c1", text: r`A normal distribution has $X = 50$ and $\sigma = 5$. What percentage of the measurements is **above** 60?`, answer: 2.5, unit: "%", tolerance: 0.1,
                        hint: "How many σ is 60 from the centre? And only one side counts.",
                        traps: [{ value: 5, hint: "5 % is outside on both sides together. Only half of it is above." }, { value: 95, hint: "That is the fraction inside 40 to 60." }],
                        solution: r`60 is $2\sigma$ above. 5 % is outside $2\sigma$, half of it on each side: $2.5\,\%$.`
                    }
                }
            ]
        },
        {
            title: "Is the deviation significant?",
            blocks: [
                r`You measure $x_{best} \pm \sigma$ and expect $x_{exp}$. How surprised should you be? Count the distance in standard deviations:`,
                { formulas: [[r`t = \dfrac{|x_{best} - x_{exp}|}{\sigma}`, r`Here $\sigma$ is the uncertainty in $x_{best}$. If you have a mean, it is the SDOM.`]] },
                { figure: outside, caption: "The shaded area is the probability of being at least this far off by pure chance." },
                r`- **$t < 2$**: more than 5 % chance. Acceptable, no reason to doubt.
                - **$t > 2$**: less than 5 %. **Significant** (signifikant) discrepancy.
                - **$t > 2.6$**: less than 1 %. **Highly significant.**`,
                r`To compare **two measurements**, look at the difference. It should be zero:`,
                { formulas: [[r`t = \dfrac{|x_1 - x_2|}{\sqrt{\sigma_1^2 + \sigma_2^2}}`, r`The denominator is the uncertainty in the difference, from error propagation.`]] },
                {
                    example: r`Two groups measure $g$: $9.9 \pm 0.3$ and $9.4 \pm 0.4\,\text{m/s}^2$. Do they agree?`,
                    steps: [
                        r`Difference: $0.5$.`,
                        r`Its uncertainty: $\sqrt{0.3^2 + 0.4^2} = 0.5$.`,
                        r`$t = 0.5/0.5 = 1$. There is a 32 % chance of a difference at least this large by chance.`,
                        r`They agree.`
                    ]
                },
                { trap: r`Acceptable doesn't mean **proven**. A large uncertainty makes almost everything agree. And at the 5 % level, 1 in 20 correct experiments will look significant by chance.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "no-concepts",
            name: "Understand the ideas",
            description: "Curves, areas and significance.",
            questions: [
                {
                    id: "no-1", text: "What gives a normal distribution?",
                    options: ["Many small, independent, random errors", "One large systematic error", "Exactly N − 1 measurements", "An instrument with a digital display"],
                    solution: "Some push up and some push down, and extreme results require that almost all push the same way."
                },
                {
                    id: "no-2", text: r`What happens to the bell curve if $\sigma$ is halved?`,
                    options: ["It becomes half as wide and twice as tall", "It becomes half as wide and half as tall", "It becomes half as wide with the same height", "It moves to the left"],
                    solution: r`The area must still be 1, and the height is $1/(\sigma\sqrt{2\pi})$.`
                },
                {
                    id: "no-3", text: "How is a systematic error seen in a normal distribution?",
                    options: ["The centre is shifted away from the true value", "The curve becomes wider", "The curve gets two peaks", "The area becomes larger than 1"],
                    solution: "All results move the same way. The width is unchanged, so you can't see it from the data alone."
                },
                {
                    id: "no-4", text: r`You find $t = 1.2$ when you compare with an accepted value. What do you conclude?`,
                    options: ["The discrepancy is not significant", "The discrepancy is significant", "The accepted value is proven to be right", "Your measurement is 1.2 % off"],
                    why: ["", "The usual limit is about 2.", "Agreement isn't proof.", "t is a number of standard deviations, not per cent."],
                    solution: "Deviations of 1.2 standard deviations or more happen by chance in more than one of five experiments."
                },
                {
                    id: "no-5", text: "In a histogram where the area shows fractions, what is the sum of the areas of all the bars?",
                    options: ["1", "The number of measurements", "The standard deviation", "The number of bins"],
                    solution: "All the measurements are in one of the bins, so the fractions add up to 1 (100 %)."
                }
            ]
        },
        {
            id: "no-calc",
            name: "Calculate",
            description: "Use 68 % within 1σ, 95 % within 2σ and 99.7 % within 3σ.",
            questions: [
                {
                    id: "no-6", text: r`$X = 100$ and $\sigma = 4$. What percentage of the measurements is between 96 and 104?`, answer: 68, unit: "%",
                    solution: r`That is $X \pm 1\sigma$: $68\,\%$.`
                },
                {
                    id: "no-7", text: r`$X = 20$ and $\sigma = 2$. What percentage is **below** 18?`, answer: 16, unit: "%",
                    traps: [{ value: 32, hint: "32 % is outside on both sides together. Take half." }, { value: 34, hint: "That is between 18 and 20." }],
                    solution: r`18 is $1\sigma$ below. Outside $1\sigma$ is 32 %, half of it on each side: $16\,\%$.`
                },
                {
                    id: "no-8", text: r`$X = 20$ and $\sigma = 2$. What percentage is between 20 and 24?`, answer: 47.5, unit: "%", tolerance: 0.015,
                    traps: [{ value: 95, hint: "That is from 16 to 24. You only want the upper half." }],
                    solution: r`Within $2\sigma$ is 95 %. The upper half is $47.5\,\%$.`
                },
                {
                    id: "no-9", text: r`You measure $9.5 \pm 0.1\,\text{m/s}^2$ and expect 9.8. Find $t$.`, answer: 3, unit: "",
                    solution: r`$t = 0.3/0.1 = 3$. Only 0.3 % by chance, so this is a highly significant discrepancy. Look for a systematic error.`
                },
                {
                    id: "no-10", text: r`Two measurements: $85 \pm 6$ and $60 \pm 8$. Find $t$ for the difference.`, answer: 2.5, unit: "",
                    traps: [{ value: 25 / 14, hint: "The uncertainties are added in quadrature." }, { value: 25, hint: "That is the difference. Divide it by its uncertainty." }],
                    solution: r`Difference 25, uncertainty $\sqrt{6^2+8^2} = 10$, $t = 2.5$. About 1 % by chance: significant at the 5 % level.`
                },
                {
                    id: "no-11", text: r`16 measurements give $\bar x = 52$ and $\sigma_x = 4$. The expected value is 50. Find $t$.`, answer: 2, unit: "",
                    hint: "Which uncertainty belongs to the mean?",
                    traps: [{ value: 0.5, hint: "You used σ for one measurement. The mean has uncertainty σ/√16 = 1." }],
                    solution: r`$\sigma_{\bar x} = 4/\sqrt{16} = 1$, so $t = 2/1 = 2$. Right on the limit of 5 %.`
                }
            ]
        }
    ]
} satisfies Chapter;
