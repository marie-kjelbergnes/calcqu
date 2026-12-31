import type { Chapter } from "$lib/course/types";
import { plot } from "$lib/course/draw";

const r = String.raw;

const data = [[1, 3], [2, 4], [3, 8], [4, 9]];
const fit = plot({
    x: [0, 5], y: [0, 12], xlabel: "x", ylabel: "y", xticks: [[0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"]], yticks: [[0, "0"], [4, "4"], [8, "8"], [12, "12"]],
    curves: [{ f: (x) => 0.5 + 2.2 * x, label: "y = 0.5 + 2.2x", at: [3.05, 5.5] }], points: data.map(([x, y]) => ({ x, y }))
});
const bars = (points: [number, number][], dy: number, f: (x: number) => number) => plot({
    x: [0, 6], y: [0, 12], xlabel: "x", ylabel: "y", xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"]], yticks: [[0, "0"], [4, "4"], [8, "8"], [12, "12"]],
    curves: [{ f }], points: points.map(([x, y]) => ({ x, y, dy }))
});
const good = bars([[1, 2.6], [2, 5.4], [3, 5.2], [4, 8.3], [5, 9.8]], 0.8, (x) => 0.7 + 1.85 * x);
const curved = bars([[1, 0.9], [2, 2.1], [3, 3.9], [4, 6.6], [5, 10.4]], 0.4, (x) => -2.3 + 2.35 * x);

export default {
    id: "least_squares",
    name: "Least squares and straight lines",
    summary: "Finding the best line through your points, how certain it is, and turning curves into lines.",
    sections: [
        {
            title: "The best line",
            blocks: [
                r`Many physical laws are straight lines, $y = A + Bx$. The slope often contains what you are looking for. But the points never lie exactly on a line. Which line is best?`,
                { figure: fit, caption: "The least squares line makes the sum of the squared vertical distances as small as possible." },
                r`The vertical distance from a point to the line is the **residual** (residual) $y_i - A - Bx_i$. **The method of least squares** (minste kvadraters metode) chooses $A$ and $B$ so that $\sum (y_i - A - Bx_i)^2$ is as small as possible.`,
                r`It assumes that the uncertainty in $x$ is negligible, and that all $y$ have the same, normally distributed uncertainty.`,
                {
                    formulas: [
                        [r`\Delta = N\sum x^2 - \left(\sum x\right)^2`, r`Common denominator.`],
                        [r`A = \dfrac{\sum x^2\sum y - \sum x\sum xy}{\Delta}`, r`**Intercept** (skjæringspunkt), the value at $x = 0$.`],
                        [r`B = \dfrac{N\sum xy - \sum x\sum y}{\Delta}`, r`**Slope** (stigningstall).`],
                        [r`B = \dfrac{\sum xy}{\sum x^2}`, r`If the line **must** go through the origin, $y = Bx$.`]
                    ]
                },
                { trap: r`$\sum x^2$ is not $\left(\sum x\right)^2$. For 1, 2, 3: $\sum x^2 = 14$, but $\left(\sum x\right)^2 = 36$.` }
            ]
        },
        {
            title: "An example by hand",
            blocks: [
                r`Always make a table with four columns. That gives you all the sums you need.`,
                {
                    table: [
                        ["$x$", "$y$", "$x^2$", "$xy$"],
                        ["1", "3", "1", "3"], ["2", "4", "4", "8"], ["3", "8", "9", "24"], ["4", "9", "16", "36"],
                        ["**10**", "**24**", "**30**", "**71**"]
                    ],
                    caption: "The bottom row is the sum. N = 4."
                },
                {
                    example: r`Find $A$ and $B$ for the points in the table.`,
                    steps: [
                        r`$\Delta = 4\cdot30 - 10^2 = 20$.`,
                        r`$A = \dfrac{30\cdot24 - 10\cdot71}{20} = \dfrac{720 - 710}{20} = 0.5$.`,
                        r`$B = \dfrac{4\cdot71 - 10\cdot24}{20} = \dfrac{284 - 240}{20} = 2.2$.`,
                        r`The line is $y = 0.5 + 2.2x$.`,
                        r`Check: the line always goes through the mean $(\bar x, \bar y) = (2.5, 6)$. $0.5 + 2.2\cdot2.5 = 6$. Correct.`
                    ]
                },
                {
                    check: {
                        id: "ls-c1", text: r`A line fit has $\bar x = 3$, $\bar y = 10$ and $B = 2$. What is $A$?`, answer: 4, unit: "",
                        hint: "The line goes through the mean point.",
                        traps: [{ value: 16, hint: "A = ȳ − Bx̄, with a minus." }],
                        solution: r`$A = \bar y - B\bar x = 10 - 2\cdot3 = 4$.`
                    }
                }
            ]
        },
        {
            title: "Uncertainty in the line",
            blocks: [
                r`The spread of the points around the line shows how uncertain each $y$ is:`,
                {
                    formulas: [
                        [r`\sigma_y = \sqrt{\dfrac{1}{N-2}\sum (y_i - A - Bx_i)^2}`, r`Uncertainty in each $y$.`],
                        [r`\sigma_A = \sigma_y\sqrt{\dfrac{\sum x^2}{\Delta}}`, r`Uncertainty in the intercept.`],
                        [r`\sigma_B = \sigma_y\sqrt{\dfrac{N}{\Delta}}`, r`Uncertainty in the slope.`]
                    ]
                },
                r`**Why $N-2$?** The line uses two pieces of information from the data, $A$ and $B$. Through two points the line fits perfectly, so they tell nothing about the spread.`,
                {
                    example: r`Find $\sigma_y$ and $\sigma_B$ for the example.`,
                    steps: [
                        r`The line gives 2.7, 4.9, 7.1 and 9.3. The residuals are $0.3, -0.9, 0.9, -0.3$, with sum 0.`,
                        r`Squares: $0.09 + 0.81 + 0.81 + 0.09 = 1.8$.`,
                        r`$\sigma_y = \sqrt{1.8/2} = \sqrt{0.9} \approx 0.95$.`,
                        r`$\sigma_B = 0.95\sqrt{4/20} \approx 0.95\cdot0.45 \approx 0.4$. So $B = 2.2 \pm 0.4$.`
                    ]
                },
                { idea: r`To get a more certain slope: spread the $x$ values as **widely** as possible. That makes $\Delta$ large.` }
            ]
        },
        {
            title: "Does a line fit at all?",
            blocks: [
                r`Always plot the data. Least squares gives you a line **no matter what** you put in.`,
                { figure: good, caption: "Good: the line passes through about two thirds of the error bars, and the points are spread randomly above and below." },
                { figure: curved, caption: "Bad: the ends lie above and the middle below. The pattern shows that the relation is curved." },
                r`With uncertainties of one standard deviation, the line should hit about 68 % of the error bars. If it hits all of them easily, the uncertainties are probably estimated too large.`
            ]
        },
        {
            title: "Turning curves into lines",
            blocks: [
                r`Many relations that aren't linear become so if you plot something else. This is called **linearisation** (linearisering). Rewrite the formula to the form "something = constant + slope · something else".`,
                {
                    table: [
                        ["Relation", "Plot", "Slope", "Intercept"],
                        [r`$y = cx^2$`, r`$y$ against $x^2$`, r`$c$`, "0"],
                        [r`$T = 2\pi\sqrt{L/g}$`, r`$T^2$ against $L$`, r`$4\pi^2/g$`, "0"],
                        [r`$v^2 = v_0^2 + 2as$`, r`$v^2$ against $s$`, r`$2a$`, r`$v_0^2$`],
                        [r`$y = Ce^{-kx}$`, r`$\ln y$ against $x$`, r`$-k$`, r`$\ln C$`],
                        [r`$y = Cx^n$`, r`$\ln y$ against $\ln x$`, r`$n$`, r`$\ln C$`]
                    ]
                },
                r`The uncertainties must be converted too: $\delta(y^2) = 2y\,\delta y$ and $\delta(\ln y) = \dfrac{\delta y}{y}$. Even if all $y$ were equally uncertain, $\ln y$ isn't. Then you need a **weighted** fit, with weights $w_i = 1/\sigma_i^2$ as for the weighted average.`,
                {
                    check: {
                        id: "ls-c2", text: r`You plot $T^2$ against $L$ and get the slope $B$. What is $g$?`,
                        options: [r`$\dfrac{4\pi^2}{B}$`, r`$4\pi^2 B$`, r`$\dfrac{B}{4\pi^2}$`, r`$\dfrac{2\pi}{\sqrt B}$`],
                        why: ["", "Solve B = 4π²/g for g.", "That is 1/g.", "This is √g."],
                        solution: r`$T^2 = \dfrac{4\pi^2}{g}L$, so $B = \dfrac{4\pi^2}{g}$ and $g = \dfrac{4\pi^2}{B}$. The relative uncertainty in $g$ equals the one in $B$.`
                    }
                }
            ]
        }
    ],
    quizzes: [
        {
            id: "ls-concepts",
            name: "Understand the ideas",
            description: "What the method does, and what it doesn't do.",
            questions: [
                {
                    id: "ls-1", text: "What does the least squares method make as small as possible?",
                    options: ["The sum of the squared vertical distances to the line", "The sum of the vertical distances to the line", "The number of points that miss the line", "The slope of the line"],
                    why: ["", "Positive and negative distances would cancel.", "", ""],
                    solution: "Squaring makes all of them positive, and large misses count extra."
                },
                {
                    id: "ls-2", text: r`Why do we divide by $N-2$ in $\sigma_y$?`,
                    options: ["Two constants, A and B, are found from the same data", "Two points are always removed", "There are two axes in the plot", "To make the uncertainty smaller"],
                    solution: "Two pieces of information have been used. With only two points you always get a perfect line."
                },
                {
                    id: "ls-3", text: "The residuals are positive at both ends and negative in the middle. What does it mean?",
                    options: ["The relation is probably curved, not a line", "The fit is good", "The uncertainty in x is too small", "The intercept must be 0"],
                    solution: "Residuals should be random. A pattern shows that the model is wrong."
                },
                {
                    id: "ls-4", text: r`A capacitor discharges as $V = V_0e^{-t/\tau}$. What do you plot to get a straight line?`,
                    options: [r`$\ln V$ against $t$`, r`$V$ against $\ln t$`, r`$V^2$ against $t$`, r`$V$ against $1/t$`],
                    solution: r`$\ln V = \ln V_0 - \dfrac{t}{\tau}$. The slope is $-1/\tau$.`
                },
                {
                    id: "ls-5", text: "How do you get a more certain slope with the same number of points?",
                    options: ["Spread the x values over a larger range", "Put all the points close together", "Leave out the points at the ends", "Use smaller units on the axes"],
                    solution: r`$\sigma_B = \sigma_y\sqrt{N/\Delta}$, and $\Delta$ gets larger when $x$ is spread out.`
                }
            ]
        },
        {
            id: "ls-calc",
            name: "Calculate",
            description: "Make the table with x, y, x² and xy first.",
            questions: [
                {
                    id: "ls-6", text: r`The points are $(0, 1)$, $(1, 2)$ and $(2, 6)$. Find $\Delta = N\sum x^2 - \left(\sum x\right)^2$.`, answer: 6, unit: "",
                    traps: [{ value: 12, hint: "You used (Σx)² = 3. It is 3² = 9." }],
                    solution: r`$\sum x = 3$, $\sum x^2 = 5$: $\Delta = 3\cdot5 - 9 = 6$.`
                },
                {
                    id: "ls-7", text: r`Same points, $(0, 1)$, $(1, 2)$ and $(2, 6)$, with $\Delta = 6$. Find the slope $B$.`, answer: 2.5, unit: "",
                    hint: r`$\sum y = 9$ and $\sum xy = 14$.`,
                    solution: r`$B = \dfrac{3\cdot14 - 3\cdot9}{6} = \dfrac{42-27}{6} = 2.5$.`
                },
                {
                    id: "ls-8", text: r`Same points, with $B = 2.5$. Find $A$.`, answer: 0.5, unit: "",
                    hint: r`$A = \bar y - B\bar x$`,
                    traps: [{ value: 1, hint: "The line doesn't go exactly through the first point." }],
                    solution: r`$\bar x = 1$ and $\bar y = 3$: $A = 3 - 2.5 = 0.5$.`
                },
                {
                    id: "ls-9", text: r`Same points and the line $y = 0.5 + 2.5x$. Find $\sum (y_i - A - Bx_i)^2$.`, answer: 1.5, unit: "",
                    traps: [{ value: 0, hint: "The residuals add up to 0, but you should square them first." }],
                    solution: r`The line gives 0.5, 3 and 5.5. Residuals $0.5, -1, 0.5$. Squares: $0.25 + 1 + 0.25 = 1.5$.`
                },
                {
                    id: "ls-10", text: r`A fit to 6 points has $\sum (y_i - A - Bx_i)^2 = 16$. Find $\sigma_y$.`, answer: 2, unit: "",
                    traps: [{ value: Math.sqrt(16 / 5), hint: "You divided by N − 1. For a line it is N − 2." }, { value: Math.sqrt(16 / 6), hint: "You divided by N. For a line it is N − 2." }, { value: 4, hint: "Divide by N − 2 before you take the root." }],
                    solution: r`$\sqrt{16/4} = 2$.`
                },
                {
                    id: "ls-11", text: r`A line **through the origin** is fitted to $(1, 3)$, $(2, 5)$ and $(3, 5)$. Find $B$.`, answer: 2, unit: "",
                    traps: [{ value: 1, hint: "That is the slope for a line with an intercept. Here it goes through the origin: B = Σxy/Σx²." }],
                    solution: r`$\sum xy = 3 + 10 + 15 = 28$ and $\sum x^2 = 14$, so $B = 2$.`
                },
                {
                    id: "ls-12", text: r`Hooke's law: $F$ against $x$ has slope $k = 25\,\text{N/m}$ with $\sigma_k = 1\,\text{N/m}$. What is the relative uncertainty in $k$, in %?`, answer: 4, unit: "%",
                    solution: r`$1/25 = 4\,\%$.`
                },
                {
                    id: "ls-13", text: r`$y = 20 \pm 1$. What is the uncertainty in $\ln y$?`, answer: 0.05, unit: "",
                    traps: [{ value: 0, hint: "ln 1 = 0, but you can't take ln of the uncertainty. Use the derivative 1/y." }],
                    solution: r`$\delta(\ln y) = \dfrac{\delta y}{y} = \dfrac{1}{20} = 0.05$.`
                }
            ]
        }
    ]
} satisfies Chapter;
