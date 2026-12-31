import type { Chapter } from "$lib/course/types";
import { plot } from "$lib/course/draw";

const r = String.raw;

const scatter = (points: [number, number][]) => plot({
    x: [0, 10], y: [0, 10], xlabel: "x", ylabel: "y", xticks: [[0, "0"], [5, "5"], [10, "10"]], yticks: [[0, "0"], [5, "5"], [10, "10"]],
    curves: [], points: points.map(([x, y]) => ({ x, y }))
});
const strong = scatter([[1, 1.4], [2, 2.6], [3, 2.7], [4, 4.6], [5, 4.7], [6, 6.5], [7, 6.6], [8, 8.4], [9, 8.7]]);
const none = scatter([[1, 5.5], [2, 2], [3, 8], [4, 4], [5, 7], [6, 1.8], [7, 6.2], [8, 7.6], [9, 3.4]]);

export default {
    id: "correlation",
    name: "Covariance and correlation",
    summary: "What to do when errors are connected, and how to see whether two quantities follow each other.",
    sections: [
        {
            title: "When errors aren't independent",
            blocks: [
                r`Quadrature requires independent errors. But suppose you measure two lengths with the **same** stretched tape. If one is too short, so is the other. The errors are connected, and quadrature gives the wrong answer.`,
                r`**Covariance** (kovarians) measures how much they vary together. When you have measured $N$ pairs $(x_i, y_i)$:`,
                {
                    formulas: [
                        [r`\sigma_{xy} = \dfrac{1}{N}\sum (x_i - \bar x)(y_i - \bar y)`, r`Positive if they are usually too high at the same time. Negative if one is high when the other is low. Around 0 if independent. (Some use $N-1$, as programs often do.)`],
                        [r`\sigma_q^2 = \left(\dfrac{\partial q}{\partial x}\right)^2\sigma_x^2 + \left(\dfrac{\partial q}{\partial y}\right)^2\sigma_y^2 + 2\,\dfrac{\partial q}{\partial x}\dfrac{\partial q}{\partial y}\,\sigma_{xy}`, r`Error propagation that also holds for dependent errors.`]
                    ]
                },
                r`Special cases:

                - $q = x + y$: $\sigma_q^2 = \sigma_x^2 + \sigma_y^2 + 2\sigma_{xy}$
                - $q = x - y$: $\sigma_q^2 = \sigma_x^2 + \sigma_y^2 - 2\sigma_{xy}$`,
                { idea: r`With $\sigma_{xy} = 0$ you are back at quadrature. With positive covariance, a **difference** becomes more certain, since the common error cancels.` },
                { trap: r`Covariance can be negative. It is not an uncertainty, and it has the unit of $x$ times the unit of $y$.` },
                {
                    check: {
                        id: "cr-c1", text: r`$\sigma_x = 3$, $\sigma_y = 4$ and $\sigma_{xy} = 12$. Find $\sigma_q$ for $q = x + y$.`, answer: 7, unit: "",
                        traps: [{ value: 5, hint: "That is without the covariance. Add 2σ_xy = 24 before you take the root." }, { value: 49, hint: "Take the square root." }],
                        solution: r`$9 + 16 + 24 = 49$, so $\sigma_q = 7$. This is $3 + 4$, the largest possible: the errors follow each other completely.`
                    }
                }
            ]
        },
        {
            title: "The correlation coefficient",
            blocks: [
                r`Do $x$ and $y$ lie on a straight line? Covariance depends on the units, so we divide by the spread:`,
                { formulas: [[r`r = \dfrac{\sigma_{xy}}{\sigma_x\sigma_y} = \dfrac{\sum (x_i - \bar x)(y_i - \bar y)}{\sqrt{\sum (x_i - \bar x)^2 \sum (y_i - \bar y)^2}}`, r`**Correlation coefficient** (korrelasjonskoeffisient). Always between $-1$ and $1$, without a unit.`]] },
                { figure: strong, caption: "r close to 1: the points follow a line that rises." },
                { figure: none, caption: "r close to 0: no linear relation." },
                {
                    example: r`Find $r$ for the points $(1, 2)$, $(2, 1)$, $(4, 5)$ and $(5, 4)$.`,
                    steps: [
                        r`$\bar x = 3$ and $\bar y = 3$.`,
                        r`Deviations in $x$: $-2, -1, 1, 2$. In $y$: $-1, -2, 2, 1$.`,
                        r`Products: $2 + 2 + 2 + 2 = 8$.`,
                        r`Squares: $\sum = 10$ for both.`,
                        r`$r = \dfrac{8}{\sqrt{10\cdot10}} = 0.8$.`
                    ]
                }
            ]
        },
        {
            title: "Is the correlation real?",
            blocks: [
                r`With few points, $r$ can be large by pure chance. The question is: how likely is it to get at least this $|r|$ if there is **no** relation?`,
                {
                    table: [
                        ["N", r`$|r| \geq 0.6$`, r`$|r| \geq 0.8$`],
                        ["5", "28 %", "10 %"], ["10", "7 %", "0.5 %"], ["20", "0.5 %", "less than 0.05 %"]
                    ],
                    caption: "Probability of getting this by chance with N points that aren't related."
                },
                r`Below 5 % is called **significant**, below 1 % highly significant. So $r = 0.8$ is not significant with 5 points, but highly significant with 10.`,
                { trap: r`**Correlation isn't causation.** Ice cream sales and drowning accidents follow each other, because both increase in warm weather. And $r = 0$ only means no **linear** relation: a perfect parabola can have $r = 0$.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "cr-quiz",
            name: "Covariance and correlation",
            description: "Ideas and short calculations.",
            questions: [
                {
                    id: "cr-1", text: "What does a positive covariance between x and y mean?",
                    options: ["When x is too high, y is usually too high as well", "Both x and y are positive", "The errors are independent", "x causes y"],
                    solution: "Then most of the products of deviations are positive: high times high, or low times low."
                },
                {
                    id: "cr-2", text: r`You find $r = -0.95$ with 20 points. What does it tell you?`,
                    options: ["A strong linear relation, where y falls when x rises", "Almost no relation", "The measurements are 95 % wrong", "A strong linear relation, where y rises with x"],
                    solution: "The sign shows the direction and the size shows how strong it is."
                },
                {
                    id: "cr-3", text: r`Which value of $r$ is impossible?`,
                    options: ["1.2", "−1", "0", "0.01"],
                    solution: r`$r$ is always between $-1$ and $1$. If you get more than that, you have made an arithmetic mistake.`
                },
                {
                    id: "cr-4", text: r`Find $r$ for the points $(1, 2)$, $(2, 4)$ and $(3, 3)$.`, answer: 0.5, unit: "",
                    hint: "The deviations are −1, 0, 1 in x and −1, 1, 0 in y.",
                    solution: r`Sum of products: $1 + 0 + 0 = 1$. Squares: 2 and 2. $r = 1/\sqrt4 = 0.5$.`
                },
                {
                    id: "cr-5", text: r`$\sigma_x = 2$, $\sigma_y = 5$ and $\sigma_{xy} = -6$. Find $r$.`, answer: -0.6, unit: "",
                    solution: r`$r = \dfrac{-6}{2\cdot5} = -0.6$.`
                },
                {
                    id: "cr-6", text: r`$\sigma_x = 3$, $\sigma_y = 4$ and $\sigma_{xy} = 8$. Find $\sigma_q$ for the **difference** $q = x - y$.`, answer: 3, unit: "",
                    traps: [{ value: 5, hint: "You left out the covariance." }, { value: Math.sqrt(41), hint: "For a difference the covariance term is negative." }],
                    solution: r`$9 + 16 - 2\cdot8 = 9$, so $\sigma_q = 3$. Less than quadrature gives, since the common error cancels.`
                },
                {
                    id: "cr-7", text: r`You get $r = 0.8$ with only 5 points. Use the table in the walkthrough. Is it significant at the 5 % level?`,
                    options: ["No, there is a 10 % probability of it by chance", "Yes, since 0.8 is close to 1", "Yes, since 10 % is more than 5 %", "It can't be decided without the slope"],
                    solution: "It must be less than 5 % to be significant. With 5 points, a lot can happen by chance."
                }
            ]
        }
    ]
} satisfies Chapter;
