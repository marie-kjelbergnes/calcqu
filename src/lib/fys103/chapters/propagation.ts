import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "propagation",
    name: "Propagation of uncertainty",
    summary: "You measure x and y but want q. How uncertain is q? The most important chapter in the course.",
    sections: [
        {
            title: "The problem",
            blocks: [
                r`You rarely measure what you want directly. You find speed from distance and time, and density from mass and volume. The uncertainties in what you measured are carried over to the answer. This is **propagation of uncertainty** (feilforplantning).`,
                r`We name the measured quantities $x, y, \dots$ and the calculated one $q$.`
            ]
        },
        {
            title: "Sums and differences",
            blocks: [
                r`If $q = x + y$, the worst case is that both are off in the same direction, which gives $\delta x + \delta y$. But if the errors are **independent and random**, one is often too high while the other is too low, and they partly cancel. Then we add **in quadrature** (kvadratisk):`,
                {
                    formulas: [
                        [r`q = x \pm y: \quad \delta q = \sqrt{(\delta x)^2 + (\delta y)^2}`, r`Independent and random. **Absolute** uncertainties.`],
                        [r`\delta q \leq \delta x + \delta y`, r`Upper limit, which always holds. Use it if the errors may be connected.`]
                    ]
                },
                {
                    example: r`A bottle weighs $540 \pm 4\,\text{g}$ full and $140 \pm 3\,\text{g}$ empty. Find the mass of the contents.`,
                    steps: [
                        r`$q = 540 - 140 = 400\,\text{g}$.`,
                        r`$\delta q = \sqrt{4^2 + 3^2} = 5\,\text{g}$.`,
                        r`The contents weigh $400 \pm 5\,\text{g}$.`
                    ]
                },
                { trap: r`For a **difference** the values are subtracted, but the uncertainties are still **added** (in quadrature). Never $\delta x - \delta y$. More uncertain measurements can't give a more certain answer.` },
                { trap: r`The difference between two almost equal numbers is dangerous. $100 \pm 1$ minus $98 \pm 1$ is $2 \pm 1.4$: from 1 % to 70 % relative uncertainty.` }
            ]
        },
        {
            title: "Products and quotients",
            blocks: [
                r`Here it is the **relative** uncertainties that are added in quadrature:`,
                { formulas: [[r`q = xy \text{ or } \dfrac{x}{y}: \quad \dfrac{\delta q}{|q|} = \sqrt{\left(\dfrac{\delta x}{x}\right)^2 + \left(\dfrac{\delta y}{y}\right)^2}`, r`Independent and random. Works for any number of factors.`]] },
                {
                    example: r`A car drives $s = 200 \pm 8\,\text{m}$ in $t = 10.0 \pm 0.3\,\text{s}$. Find the speed.`,
                    steps: [
                        r`$v = 200/10 = 20\,\text{m/s}$.`,
                        r`Relative: $\dfrac{8}{200} = 4\,\%$ and $\dfrac{0.3}{10} = 3\,\%$.`,
                        r`Together: $\sqrt{4^2 + 3^2} = 5\,\%$.`,
                        r`Back to absolute: $0.05\cdot20 = 1\,\text{m/s}$, so $v = 20 \pm 1\,\text{m/s}$.`
                    ]
                },
                { trap: r`The two most common mistakes: using absolute uncertainties in a product, and stopping at the per cent without converting back to the unit of $q$.` },
                {
                    check: {
                        id: "pr-c1", text: r`$x$ has 6 % and $y$ has 8 % relative uncertainty. What is the relative uncertainty in $x/y$, in %?`, answer: 10, unit: "%",
                        traps: [{ value: 14, hint: "That is the direct sum, the upper limit. Independent errors are added in quadrature." }, { value: 2, hint: "Uncertainties are never subtracted, not in a quotient either." }],
                        solution: r`$\sqrt{6^2 + 8^2} = 10\,\%$.`
                    }
                }
            ]
        },
        {
            title: "Constants and powers",
            blocks: [
                {
                    formulas: [
                        [r`q = Bx: \quad \delta q = |B|\,\delta x`, r`$B$ is an exact number. The relative uncertainty is unchanged.`],
                        [r`q = x^n: \quad \dfrac{\delta q}{|q|} = |n|\,\dfrac{\delta x}{|x|}`, r`Relative uncertainty times the exponent. Also for $n = \tfrac12$ and negative $n$.`]
                    ]
                },
                r`Measuring something small gets better if you measure **many** at once. The thickness of 200 sheets is $20 \pm 1\,\text{mm}$, so one sheet is $0.100 \pm 0.005\,\text{mm}$.`,
                { trap: r`$x^2$ is $x\cdot x$, but the product rule with quadrature does **not** apply, since the two factors aren't independent: they are the same measurement. The right answer is $2\frac{\delta x}{x}$, not $\sqrt2\,\frac{\delta x}{x}$.` },
                {
                    check: {
                        id: "pr-c2", text: r`The radius of a ball is known to 2 %. What is the relative uncertainty in the volume, in %?`, answer: 6, unit: "%",
                        hint: r`$V = \tfrac43\pi r^3$`,
                        traps: [{ value: 2 * Math.sqrt(3), hint: "The three factors of r aren't independent. Multiply by the exponent." }, { value: 8, hint: "It is multiplied by the exponent, not raised to it." }],
                        solution: r`$3\cdot2\,\% = 6\,\%$. The constant $\tfrac43\pi$ is exact and doesn't matter.`
                    }
                }
            ]
        },
        {
            title: "Any function",
            blocks: [
                r`For one variable: how much does $q$ change when $x$ changes by $\delta x$? That is the slope times the change:`,
                { formulas: [[r`\delta q = \left|\dfrac{dq}{dx}\right|\delta x`, r`One variable.`]] },
                r`With several variables you take one at a time (partial derivative), and add in quadrature. **All the other rules come from this one:**`,
                { formulas: [[r`\delta q = \sqrt{\left(\dfrac{\partial q}{\partial x}\delta x\right)^2 + \left(\dfrac{\partial q}{\partial y}\delta y\right)^2 + \dots}`, r`The general formula. Independent and random errors.`]] },
                {
                    example: r`$q = x^2 y$ with $x = 3.0 \pm 0.1$ and $y = 2.0 \pm 0.1$. Find $\delta q$ with partial derivatives.`,
                    steps: [
                        r`$q = 9\cdot2 = 18$.`,
                        r`$\dfrac{\partial q}{\partial x} = 2xy = 12$, which contributes $12\cdot0.1 = 1.2$.`,
                        r`$\dfrac{\partial q}{\partial y} = x^2 = 9$, which contributes $9\cdot0.1 = 0.9$.`,
                        r`$\delta q = \sqrt{1.2^2 + 0.9^2} = 1.5$ (3-4-5 times 0.3).`,
                        r`$q = 18.0 \pm 1.5$. Two figures are kept since the first is 1.`
                    ]
                },
                { trap: r`In $\sin\theta$ and $\cos\theta$, $\delta\theta$ must be in **radians**: $1^\circ \approx 0.017\,\text{rad}$.` }
            ]
        },
        {
            title: "Which method do I choose?",
            blocks: [
                r`1. Only $+$ and $-$? Absolute in quadrature.
                2. Only $\times$, $/$ and powers of **different** quantities? Relative in quadrature, each multiplied by its exponent.
                3. Mixed, and no quantity occurs twice? Go step by step.
                4. Does a quantity occur **more than once**, for example $\dfrac{x}{x+y}$? Use the general formula.`,
                {
                    example: r`A pendulum gives $g = \dfrac{4\pi^2 L}{T^2}$. $L$ is known to 3 % and $T$ to 2 %. Find the relative uncertainty in $g$.`,
                    steps: [
                        r`$L$ has exponent 1: contributes 3 %.`,
                        r`$T$ has exponent $-2$: contributes $2\cdot2\,\% = 4\,\%$.`,
                        r`$\sqrt{3^2+4^2} = 5\,\%$.`,
                        r`$T$ contributes most, so better timing helps the most, for example by timing 20 swings and dividing by 20.`
                    ]
                },
                { trap: r`Step by step goes wrong when a quantity occurs twice, because the steps aren't independent. In $\frac{x}{x+y}$, an error in $x$ partly cancels, and the step method gives too large an uncertainty.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "pr-concepts",
            name: "Understand the ideas",
            description: "Which rule applies, and why.",
            questions: [
                {
                    id: "pr-1", text: "Why do we add independent errors in quadrature and not directly?",
                    options: ["They often partly cancel each other", "It is easier to calculate", "It always gives a larger, safer uncertainty", "Because squares remove the units"],
                    solution: "It is unlikely that both are at their worst in the same direction at the same time. The direct sum exaggerates."
                },
                {
                    id: "pr-2", text: r`$q = x - y$. What is $\delta q$?`,
                    options: [r`$\sqrt{(\delta x)^2 + (\delta y)^2}$`, r`$\delta x - \delta y$`, r`$\sqrt{(\delta x)^2 - (\delta y)^2}$`, r`$\sqrt{\left(\frac{\delta x}{x}\right)^2 + \left(\frac{\delta y}{y}\right)^2}$`],
                    why: ["", "Uncertainties are never subtracted.", "Uncertainties are never subtracted.", "That is the relative uncertainty in a product or quotient."],
                    solution: "A difference has the same rule as a sum."
                },
                {
                    id: "pr-3", text: r`When can you NOT go step by step through $q$ with the simple rules?`,
                    options: ["When the same measured quantity occurs more than once", "When q has more than two variables", "When q contains both a sum and a product", "When a variable is squared"],
                    solution: "Then the steps aren't independent. Use the general formula with partial derivatives."
                },
                {
                    id: "pr-4", text: r`$q = \dfrac{x}{y}$. $x$ has 1 % and $y$ has 10 % uncertainty. You can afford to improve one of them. Which one?`,
                    options: ["y, since it dominates completely", "x, since it is in the numerator", "It doesn't matter", "Neither, the uncertainty can't be reduced"],
                    solution: r`$\sqrt{1^2 + 10^2} \approx 10.05\,\%$. Making $x$ perfect gives 10 %, almost no change.`
                },
                {
                    id: "pr-5", text: r`$q = 5x$ where 5 is exact. What happens to the relative uncertainty?`,
                    options: ["It is unchanged", "It becomes 5 times as large", r`It becomes $\sqrt5$ times as large`, "It is divided by 5"],
                    why: ["", "That applies to the absolute uncertainty.", "", ""],
                    solution: r`Both $q$ and $\delta q$ are multiplied by 5, so the ratio is the same.`
                }
            ]
        },
        {
            id: "pr-calc",
            name: "Calculate",
            description: "All can be solved by hand. Assume independent, random errors.",
            questions: [
                {
                    id: "pr-6", text: r`$x = 30 \pm 6$ and $y = 20 \pm 8$. Find the uncertainty in $x + y$.`, answer: 10, unit: "",
                    traps: [{ value: 14, hint: "That is the direct sum. Use quadrature." }],
                    solution: r`$\sqrt{6^2 + 8^2} = 10$, so $50 \pm 10$.`
                },
                {
                    id: "pr-7", text: r`A temperature rises from $20.0 \pm 0.3$ to $50.0 \pm 0.4\,^\circ\text{C}$. Find the uncertainty in the rise, in °C.`, answer: 0.5, unit: "°C",
                    traps: [{ value: 0.1, hint: "Uncertainties are never subtracted." }, { value: 0.7, hint: "That is the direct sum. Use quadrature." }],
                    solution: r`$\sqrt{0.3^2+0.4^2} = 0.5$, so the rise is $30.0 \pm 0.5\,^\circ\text{C}$.`
                },
                {
                    id: "pr-8", text: r`A rectangle is $a = 50 \pm 2\,\text{cm}$ and $b = 100 \pm 3\,\text{cm}$. Find the relative uncertainty in the area, in %.`, answer: 5, unit: "%",
                    traps: [{ value: Math.sqrt(13), hint: "You used the absolute uncertainties 2 and 3. In a product you need the relative ones: 4 % and 3 %." }, { value: 7, hint: "That is the direct sum. Use quadrature." }],
                    solution: r`$2/50 = 4\,\%$ and $3/100 = 3\,\%$. $\sqrt{4^2+3^2} = 5\,\%$.`
                },
                {
                    id: "pr-9", text: r`Same rectangle: $a = 50\,\text{cm}$, $b = 100\,\text{cm}$ and 5 % relative uncertainty in the area. Find $\delta A$ in $\text{cm}^2$.`, answer: 250, unit: "cm^2",
                    solution: r`$A = 5000\,\text{cm}^2$, and 5 % of it is $250\,\text{cm}^2$. $A = 5000 \pm 250\,\text{cm}^2$, or $(5.0 \pm 0.3)\cdot10^3$ with one figure.`
                },
                {
                    id: "pr-10", text: r`100 identical sheets are $12.0 \pm 0.5\,\text{mm}$ thick. What is the uncertainty for **one** sheet, in mm?`, answer: 0.005, unit: "mm", tolerance: 0.001,
                    traps: [{ value: 0.05, hint: "That is divided by √100. Here you divide the measurement by an exact number, so divide by 100." }],
                    solution: r`$0.5/100 = 0.005\,\text{mm}$, so one sheet is $0.120 \pm 0.005\,\text{mm}$.`
                },
                {
                    id: "pr-11", text: r`$E_k = \tfrac12 m v^2$. $m$ is known to 3 % and $v$ to 2 %. Find the relative uncertainty in $E_k$, in %.`, answer: 5, unit: "%",
                    traps: [{ value: Math.sqrt(13), hint: "v is squared, so it contributes 2 · 2 %." }, { value: 7, hint: "Use quadrature, not a direct sum." }],
                    solution: r`$v$ contributes $4\,\%$. $\sqrt{3^2+4^2} = 5\,\%$.`
                },
                {
                    id: "pr-12", text: r`$q = \sqrt{x}$ and $x = 100 \pm 8$. Find $\delta q$.`, answer: 0.4, unit: "",
                    hint: "The exponent is ½.",
                    traps: [{ value: Math.sqrt(8), hint: "You can't take the root of the uncertainty. Use the relative uncertainty times the exponent." }, { value: 0.04, hint: "That is the relative uncertainty. Multiply by q = 10." }, { value: 0.8, hint: "Remember the factor ½ from the exponent." }],
                    solution: r`Relative in $x$: 8 %. Half of that is 4 %. $q = 10$, so $\delta q = 0.4$.`
                },
                {
                    id: "pr-13", text: r`$q = x^2$ with $x = 5.0 \pm 0.1$. Find $\delta q$ using the derivative.`, answer: 1, unit: "",
                    traps: [{ value: 0.01, hint: "You squared the uncertainty. Use dq/dx · δx." }, { value: 0.5, hint: "The derivative of x² is 2x." }],
                    solution: r`$\dfrac{dq}{dx} = 2x = 10$, so $\delta q = 10\cdot0.1 = 1$.`
                },
                {
                    id: "pr-14", text: r`$q = \cos\theta$ with $\theta = 90^\circ \pm 0.02\,\text{rad}$. Find $\delta q$.`, answer: 0.02, unit: "",
                    traps: [{ value: 0, hint: "The derivative of cos is −sin, and sin 90° = 1." }],
                    solution: r`$\left|\dfrac{dq}{d\theta}\right| = |\sin 90^\circ| = 1$, so $\delta q = 0.02$.`
                },
                {
                    id: "pr-15", text: r`$q = xy + z$ with $x = 2.0 \pm 0.1$, $y = 3.0 \pm 0.2$ and $z = 10.0 \pm 1.2$. Find $\delta q$ with $\sqrt{(y\,\delta x)^2 + (x\,\delta y)^2 + (\delta z)^2}$.`, answer: 1.3, unit: "",
                    traps: [{ value: 1.9, hint: "You added the terms directly." }],
                    solution: r`The terms are $0.3$, $0.4$ and $1.2$. The first two give $0.5$, and $\sqrt{0.5^2+1.2^2} = 1.3$.`
                }
            ]
        },
        {
            id: "pr-slips",
            name: "Avoid the slip",
            description: "Questions made to catch the usual mistakes.",
            questions: [
                {
                    id: "pr-16", text: r`A student has $q = x \cdot x$ where $x$ has 5 % uncertainty, and writes $\sqrt{5^2+5^2} = 7\,\%$. What is the right relative uncertainty, in %?`, answer: 10, unit: "%",
                    traps: [{ value: 7, hint: "That is the student's answer. The two factors are the same measurement, so they aren't independent." }],
                    solution: r`$q = x^2$ gives $2\cdot5\,\% = 10\,\%$. If $x$ is too high in one factor, it is too high in the other as well.`
                },
                {
                    id: "pr-17", text: r`$x = 50 \pm 3$ and $y = 48 \pm 4$. What is the **relative** uncertainty in $x - y$, in %?`, answer: 250, unit: "%",
                    traps: [{ value: 10, hint: "You used the rule for products. This is a difference." }, { value: 2.5, hint: "That is as a decimal number. Multiply by 100." }],
                    solution: r`$x - y = 2$ and $\delta = \sqrt{3^2+4^2} = 5$. $5/2 = 2.5 = 250\,\%$. The result is useless, even though both measurements were decent.`
                },
                {
                    id: "pr-18", text: r`The diameter is $d = 10.0 \pm 0.2\,\text{mm}$. What is the uncertainty in the **radius**, in mm?`, answer: 0.1, unit: "mm",
                    traps: [{ value: 0.2, hint: "The radius is d/2, and the uncertainty is halved too." }],
                    solution: r`$r = d/2$, and $\tfrac12$ is exact: $\delta r = 0.1\,\text{mm}$. The relative uncertainty is still 2 %.`
                },
                {
                    id: "pr-19", text: r`The timer gives $20\,T = 40.0 \pm 0.4\,\text{s}$ for 20 swings. What is $\delta T$ in s?`, answer: 0.02, unit: "s",
                    traps: [{ value: 0.4, hint: "The uncertainty is divided by 20 as well." }],
                    solution: r`$\delta T = 0.4/20 = 0.02\,\text{s}$, so $T = 2.00 \pm 0.02\,\text{s}$.`
                }
            ]
        }
    ]
} satisfies Chapter;
