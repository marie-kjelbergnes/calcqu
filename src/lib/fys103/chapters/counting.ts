import type { Chapter } from "$lib/course/types";
import { plot } from "$lib/course/draw";

const r = String.raw;

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
const poisson = (mu: number, v: number) => (Math.exp(-mu) * mu ** v) / factorial(v);
const poisson_plot = plot({
    x: [-0.5, 10.5], y: [0, 0.3], xlabel: "number of counts", ylabel: "probability",
    xticks: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], yticks: [[0, "0"], [0.1, "0.1"], [0.2, "0.2"], [0.3, "0.3"]],
    curves: [], bars: Array.from({ length: 11 }, (_, v) => [v - 0.45, v + 0.45, poisson(3, v)] as [number, number, number])
});

export default {
    id: "counting",
    name: "Counting: binomial and Poisson",
    summary: "When the result is a whole number: dice, decays and photons. Includes the square root rule.",
    sections: [
        {
            title: "The binomial distribution",
            blocks: [
                r`You do $n$ **independent** attempts. Each one succeeds with probability $p$, or fails with probability $q = 1 - p$. How likely are exactly $\nu$ successes? ($\nu$ is the Greek letter nu.)`,
                {
                    formulas: [
                        [r`P(\nu) = \binom{n}{\nu}\,p^{\nu}q^{\,n-\nu}`, r`**Binomial distribution** (binomialfordeling).`],
                        [r`\binom{n}{\nu} = \dfrac{n!}{\nu!\,(n-\nu)!}`, r`Number of ways to choose which attempts succeed.`],
                        [r`\bar\nu = np`, r`Mean number of successes.`],
                        [r`\sigma_\nu = \sqrt{np(1-p)}`, r`Standard deviation.`]
                    ]
                },
                {
                    example: r`You throw a coin 4 times. What is the probability of exactly 2 heads?`,
                    steps: [
                        r`$\binom42 = \dfrac{4\cdot3}{2\cdot1} = 6$ ways.`,
                        r`Each has probability $\left(\tfrac12\right)^4 = \tfrac1{16}$.`,
                        r`$P(2) = 6/16 = 37.5\,\%$.`
                    ]
                },
                r`When $n$ is large, the binomial distribution looks like a normal distribution with the same mean and standard deviation. Then you can use 68-95-99.7.`,
                {
                    example: r`A coin gives 60 heads in 100 throws. Is it fair?`,
                    steps: [
                        r`Expected: $np = 50$. $\sigma = \sqrt{100\cdot\tfrac12\cdot\tfrac12} = 5$.`,
                        r`$t = (60-50)/5 = 2$.`,
                        r`About 5 % chance of being this far off. Suspicious, right on the limit.`
                    ]
                },
                { trap: r`Don't forget $\binom{n}{\nu}$. $p^\nu q^{n-\nu}$ is the probability of **one particular order**.` }
            ]
        },
        {
            title: "The Poisson distribution",
            blocks: [
                r`Radioactive decay: an enormous number of atoms ($n$ large), each with a tiny probability of decaying right now ($p$ small). You only know the average number $\mu$ in the time interval. Then the binomial distribution becomes`,
                {
                    formulas: [
                        [r`P(\nu) = e^{-\mu}\,\dfrac{\mu^{\nu}}{\nu!}`, r`**Poisson distribution** (Poissonfordeling) with expected number $\mu$.`],
                        [r`\bar\nu = \mu, \quad \sigma_\nu = \sqrt\mu`, r`Mean and standard deviation. Only one parameter.`]
                    ]
                },
                { figure: poisson_plot, caption: "Poisson distribution with μ = 3. It is skewed for small μ, but becomes like a normal distribution for large μ." },
                r`It applies when events happen **randomly and independently** at a constant average rate: decays, photons, cosmic rays, cars on a quiet road.`
            ]
        },
        {
            title: "The square root rule",
            blocks: [
                r`The most useful result: count $\nu$ events **once**, and you know the uncertainty at once.`,
                {
                    formulas: [
                        [r`\nu \pm \sqrt\nu`, r`Best estimate of the average number in this time interval.`],
                        [r`\dfrac{\sqrt\nu}{\nu} = \dfrac{1}{\sqrt\nu}`, r`Relative uncertainty. 100 counts give 10 %, and 10 000 give 1 %.`],
                        [r`R = \dfrac{\nu}{T} \pm \dfrac{\sqrt\nu}{T}`, r`Counting **rate** (tellerate) during time $T$.`]
                    ]
                },
                {
                    example: r`A Geiger counter gives 400 counts in 10 minutes. Find the rate per minute.`,
                    steps: [
                        r`Counts: $400 \pm \sqrt{400} = 400 \pm 20$.`,
                        r`Divide **both** by 10: $R = 40 \pm 2$ per minute.`
                    ]
                },
                { trap: r`The square root applies to the number of **counts**, not to the rate. Taking $\sqrt{40} = 6.3$ is wrong. First the root of the counts, then divide by time.` },
                {
                    check: {
                        id: "cn-c1", text: r`900 counts in 30 s. What is the uncertainty in the rate, in counts per second?`, answer: 1, unit: "",
                        traps: [{ value: Math.sqrt(30), hint: "You took the root of the rate. Take the root of the counts, then divide by 30." }, { value: 30, hint: "That is the uncertainty in the counts. Divide by the time." }],
                        solution: r`$\sqrt{900}/30 = 30/30 = 1$. The rate is $30 \pm 1$ per second.`
                    }
                }
            ]
        },
        {
            title: "Subtracting the background",
            blocks: [
                r`There is always **background radiation** (bakgrunnsstråling). Measure it without the source, and subtract:`,
                r`1. Convert both to **rates** with uncertainty.
                2. $R_{source} = R_{tot} - R_{bg}$.
                3. $\delta R_{source} = \sqrt{(\delta R_{tot})^2 + (\delta R_{bg})^2}$.`,
                {
                    example: r`With the source: 1600 counts in 10 min. Without: 900 counts in 10 min. Find the rate from the source.`,
                    steps: [
                        r`$R_{tot} = \dfrac{1600 \pm 40}{10} = 160 \pm 4$ per minute.`,
                        r`$R_{bg} = \dfrac{900 \pm 30}{10} = 90 \pm 3$ per minute.`,
                        r`$R_{source} = 70 \pm \sqrt{4^2+3^2} = 70 \pm 5$ per minute.`
                    ]
                },
                { trap: r`Don't take the root of the **difference**. $\sqrt{1600 - 900}$ is wrong: background adds uncertainty even though it is subtracted.` }
            ]
        }
    ],
    quizzes: [
        {
            id: "cn-concepts",
            name: "Understand the ideas",
            description: "Which distribution, and what the root applies to.",
            questions: [
                {
                    id: "cn-1", text: "You throw 10 dice and count the sixes. Which distribution describes the number?",
                    options: ["Binomial", "Poisson", "Normal", "Uniform"],
                    solution: r`A fixed number of independent attempts ($n = 10$) with the same probability ($p = \tfrac16$).`
                },
                {
                    id: "cn-2", text: "You count cosmic particles in a detector for one minute. Which distribution fits best?",
                    options: ["Poisson", "Binomial with n = 60", "Uniform", "A straight line"],
                    solution: "Random, independent events at a constant average rate, with no clear number of attempts."
                },
                {
                    id: "cn-3", text: "You count for 4 times as long. What happens to the relative uncertainty in the rate?",
                    options: ["It is halved", "It becomes a quarter", "It is unchanged", "It is doubled"],
                    solution: r`4 times as many counts, and the relative uncertainty is $1/\sqrt\nu$, so $1/\sqrt4 = \tfrac12$.`
                },
                {
                    id: "cn-4", text: r`What is special about the standard deviation of a Poisson distribution?`,
                    options: ["It is the square root of the mean", "It is equal to the mean", "It is always 1", "It must be found by repeating many times"],
                    solution: r`$\sigma = \sqrt\mu$. That is why one single count is enough to estimate the uncertainty.`
                }
            ]
        },
        {
            id: "cn-calc",
            name: "Calculate",
            description: "Fractions like 3/8 are accepted as answers.",
            questions: [
                {
                    id: "cn-5", text: r`Calculate $\binom{5}{2}$.`, answer: 10, unit: "", tolerance: 0.001,
                    traps: [{ value: 20, hint: "Divide by 2! = 2, since the order doesn't matter." }],
                    solution: r`$\dfrac{5\cdot4}{2\cdot1} = 10$.`
                },
                {
                    id: "cn-6", text: r`Three coins are thrown. What is the probability of exactly 2 heads? Give a fraction or decimal number.`, answer: 0.375, unit: "",
                    traps: [{ value: 0.125, hint: "That is one particular order. There are 3 ways to get 2 heads." }],
                    solution: r`$3\cdot\left(\tfrac12\right)^3 = \tfrac38 = 0.375$.`
                },
                {
                    id: "cn-7", text: r`$n = 100$ attempts with $p = 0.2$. Find the standard deviation of the number of successes.`, answer: 4, unit: "",
                    traps: [{ value: Math.sqrt(20), hint: "That is √(np). For the binomial distribution you also multiply by 1 − p." }, { value: 16, hint: "Take the square root." }],
                    solution: r`$\sqrt{100\cdot0.2\cdot0.8} = \sqrt{16} = 4$.`
                },
                {
                    id: "cn-8", text: r`A coin is thrown 400 times and gives 230 heads. How many standard deviations is it from what is expected?`, answer: 3, unit: "",
                    hint: r`$\sigma = \sqrt{400\cdot\tfrac12\cdot\tfrac12}$`,
                    traps: [{ value: 0.3, hint: "You forgot to take the root of 100." }],
                    solution: r`Expected 200, $\sigma = \sqrt{100} = 10$, $t = 30/10 = 3$. Highly significant: the coin is probably not fair.`
                },
                {
                    id: "cn-9", text: r`You count 2500 decays. What is the relative uncertainty, in %?`, answer: 2, unit: "%",
                    traps: [{ value: 50, hint: "That is the absolute uncertainty. Divide by 2500." }],
                    solution: r`$1/\sqrt{2500} = 1/50 = 2\,\%$.`
                },
                {
                    id: "cn-10", text: r`How many counts do you need for a relative uncertainty of 5 %?`, answer: 400, unit: "", tolerance: 0.001,
                    traps: [{ value: 20, hint: "That is √ν. Square it." }],
                    solution: r`$1/\sqrt\nu = 0.05$ gives $\sqrt\nu = 20$ and $\nu = 400$.`
                },
                {
                    id: "cn-11", text: r`With source: 6400 counts in 10 min. Background: 3600 counts in 10 min. Find the **uncertainty** in the rate from the source, in counts per minute.`, answer: 10, unit: "",
                    traps: [{ value: 14, hint: "Add in quadrature." }, { value: 2, hint: "Uncertainties are not subtracted." }, { value: 100, hint: "That is for the counts. Divide by 10 minutes." }],
                    solution: r`$\sqrt{6400}/10 = 8$ and $\sqrt{3600}/10 = 6$. $\sqrt{8^2+6^2} = 10$, so $280 \pm 10$ per minute.`
                },
                {
                    id: "cn-12", text: r`A detector gets 2 counts per second on average. What is the probability of **zero** counts in one second?`,
                    options: [r`$e^{-2} \approx 14\,\%$`, r`$2e^{-2} \approx 27\,\%$`, r`$0\,\%$`, r`$1 - e^{-2} \approx 86\,\%$`],
                    why: ["", "That is the probability of exactly one.", "", "That is the probability of at least one."],
                    solution: r`$P(0) = e^{-2}\,\dfrac{2^0}{0!} = e^{-2}$, since $2^0 = 1$ and $0! = 1$.`
                }
            ]
        }
    ]
} satisfies Chapter;
