import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "combining",
    name: "Rejecting data and weighted averages",
    summary: "When you may throw away a strange measurement, and how to combine results that aren't equally good.",
    sections: [
        {
            title: "The strange measurement",
            blocks: [
                r`You time a pendulum and get 3.8, 3.5, 3.9, 3.9, 3.4 and **1.8** s. The last one stands out. Is it an **outlier** (uteligger) you can remove?`,
                r`- Did you note something that went wrong, such as starting late? Then remove it, and **write why**.
                - If you can, measure more times.
                - Otherwise it is a judgement. An odd result can also be a discovery.`,
                { trap: r`Never remove data only because it doesn't fit what you expected. That is cheating, even if it is tempting. Always report what you removed.` }
            ]
        },
        {
            title: "Chauvenet's criterion",
            blocks: [
                r`Chauvenet's idea: with $N$ measurements, how many would we **expect** to be at least this far off? If the answer is less than a half, the measurement is suspicious.`,
                r`1. Calculate $\bar x$ and $\sigma_x$ from **all** the data, including the suspicious one.
                2. $t_{sus} = \dfrac{|x_{sus} - \bar x|}{\sigma_x}$.
                3. Look up the probability $P$ of being **outside** $t_{sus}$ standard deviations.
                4. Expected number: $n = N\cdot P$.
                5. If $n < 0.5$, it **may** be rejected.
                6. If you do reject it, calculate $\bar x$ and $\sigma_x$ again without it.`,
                {
                    example: r`For the six times: $\bar x = 3.4\,\text{s}$ and $\sigma_x = 0.8\,\text{s}$. Can 1.8 s be rejected?`,
                    steps: [
                        r`$t_{sus} = \dfrac{3.4 - 1.8}{0.8} = 2$.`,
                        r`Outside $2\sigma$: $P = 5\,\%$.`,
                        r`$n = 6\cdot0.05 = 0.3$.`,
                        r`That is less than 0.5, so Chauvenet says it can be rejected.`,
                        r`The new mean is $18.5/5 = 3.7\,\text{s}$.`
                    ]
                },
                { trap: r`Use the SD here, **not** the SDOM. You are assessing one single measurement. And don't apply the criterion again and again, or you may end up removing everything.` },
                {
                    check: {
                        id: "co-c1", text: r`In 50 measurements, one is $2\sigma_x$ off. How many do you expect to be at least this far off?`, answer: 2.5, unit: "", tolerance: 0.1,
                        traps: [{ value: 47.5, hint: "That is the number expected inside. Use 5 % outside." }],
                        solution: r`$50\cdot0.05 = 2.5$. More than 0.5, so it is completely normal. Keep it.`
                    }
                }
            ]
        },
        {
            title: "Weighted average",
            blocks: [
                r`Two groups measure the same quantity: $x_A \pm \sigma_A$ and $x_B \pm \sigma_B$. If one is much more precise, it should count more. First **check that they agree**. If they don't, something is wrong with one of them, and an average makes no sense.`,
                {
                    formulas: [
                        [r`w_i = \dfrac{1}{\sigma_i^2}`, r`**Weight** (vekt) of each measurement.`],
                        [r`x_{wav} = \dfrac{\sum w_i x_i}{\sum w_i}`, r`**Weighted average** (vektet gjennomsnitt).`],
                        [r`\sigma_{wav} = \dfrac{1}{\sqrt{\sum w_i}}`, r`Its uncertainty. Always smaller than the smallest $\sigma_i$.`]
                    ]
                },
                {
                    example: r`Combine $10 \pm 1$ and $12 \pm 2$.`,
                    steps: [
                        r`Do they agree? The difference is 2 with uncertainty $\sqrt{1^2+2^2} \approx 2.2$, so $t < 1$. Yes.`,
                        r`Weights: $w_A = 1/1^2 = 1$ and $w_B = 1/2^2 = 0.25$.`,
                        r`$x_{wav} = \dfrac{1\cdot10 + 0.25\cdot12}{1.25} = \dfrac{13}{1.25} = 10.4$.`,
                        r`$\sigma_{wav} = \dfrac{1}{\sqrt{1.25}} \approx 0.9$.`,
                        r`Result: $10.4 \pm 0.9$. It lies closest to the most precise one.`
                    ]
                },
                { idea: r`By hand, only the **ratio** between the weights matters for $x_{wav}$. Here it is 4 to 1, so $\dfrac{4\cdot10 + 1\cdot12}{5} = 10.4$. But for $\sigma_{wav}$ you must use the real weights.` },
                { trap: r`The weight is $1/\sigma^2$, with a **square**. Twice as uncertain counts a quarter as much, not half.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "co-quiz",
            name: "Reject and combine",
            description: "Both topics, with numbers for hand calculation.",
            questions: [
                {
                    id: "co-1", text: r`A measurement is $2\sigma_x$ away from the mean. With $N = 6$ it can be rejected, but not with $N = 100$. Why?`,
                    options: ["With many measurements you expect a few that are far off", "The standard deviation is always smaller with more measurements", "It is against the rules to reject anything when N is 100", "With 100 measurements the mean is always right"],
                    solution: r`$6\cdot0.05 = 0.3$, but $100\cdot0.05 = 5$. Five such measurements in a hundred are normal.`
                },
                {
                    id: "co-2", text: "Which uncertainty is used in Chauvenet's criterion?",
                    options: ["The standard deviation of the data, SD", "The standard deviation of the mean, SDOM", "The weighted uncertainty", "Half of the smallest division on the scale"],
                    solution: "You compare one single measurement with the spread of single measurements."
                },
                {
                    id: "co-3", text: r`20 measurements have $\bar x = 50$ and $\sigma_x = 2$. One of them is 44. Use 0.3 % outside $3\sigma$. How many do you expect to be at least this far off?`, answer: 0.06, unit: "", tolerance: 0.1,
                    traps: [{ value: 6, hint: "0.3 % is 0.003, not 0.3." }],
                    solution: r`$t = 6/2 = 3$, and $20\cdot0.003 = 0.06$. Far below 0.5, so it may be rejected.`
                },
                {
                    id: "co-4", text: "What must you do before you calculate a weighted average?",
                    options: ["Check that the results agree within the uncertainties", "Remove the least precise result", "Make sure all the uncertainties are equal", "Round all the results to one figure"],
                    solution: "If they don't agree, there is probably an unknown systematic error, and the average would hide it."
                },
                {
                    id: "co-5", text: r`One result has $\sigma = 1$ and another has $\sigma = 3$. How many times larger is the weight of the first?`, answer: 9, unit: "",
                    traps: [{ value: 3, hint: "The weight is 1/σ², so square the ratio." }],
                    solution: r`$\dfrac{1/1^2}{1/3^2} = 9$.`
                },
                {
                    id: "co-6", text: r`Find the weighted average of $20 \pm 1$ and $22.5 \pm 2$.`, answer: 20.5, unit: "", tolerance: 0.004,
                    hint: "The weights are 4 to 1.",
                    traps: [{ value: 21.25, hint: "That is the ordinary mean. The first is more precise and should count more." }, { value: 22, hint: "You gave the least precise one the largest weight." }, { value: 62.5 / 3, hint: "The weights are 1/σ², not 1/σ." }],
                    solution: r`$\dfrac{4\cdot20 + 1\cdot22.5}{5} = \dfrac{102.5}{5} = 20.5$.`
                },
                {
                    id: "co-7", text: r`Four results each have $\sigma = 6$. What is the uncertainty in the weighted average?`, answer: 3, unit: "",
                    solution: r`$\sum w = 4/36 = 1/9$, so $\sigma_{wav} = \sqrt9 = 3$. The same as $6/\sqrt4$: with equal uncertainties it is an ordinary mean.`
                },
                {
                    id: "co-8", text: r`Two results have $\sigma_A = 3$ and $\sigma_B = 4$. Find $\sigma_{wav}$.`, answer: 2.4, unit: "",
                    hint: r`$\dfrac19 + \dfrac1{16} = \dfrac{25}{144}$`,
                    traps: [{ value: 5, hint: "That is the uncertainty in a sum or difference. A weighted average is more certain than each of them." }, { value: 3.5, hint: "It must be smaller than the smallest, 3." }],
                    solution: r`$\sigma_{wav} = \sqrt{\dfrac{144}{25}} = \dfrac{12}{5} = 2.4$. Smaller than both.`
                }
            ]
        }
    ]
} satisfies Chapter;
