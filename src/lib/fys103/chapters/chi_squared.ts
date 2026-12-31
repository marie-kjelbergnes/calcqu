import type { Chapter } from "$lib/course/types";

const r = String.raw;

export default {
    id: "chi",
    name: "The chi-squared test",
    summary: "One number that tells whether your data as a whole fit the model.",
    sections: [
        {
            title: "The idea",
            blocks: [
                r`So far you have tested one number at a time. But does the **whole** histogram fit a normal distribution? Do all the points fit the line? The **chi-squared test** (kjikvadrattest) compares everything at once.`,
                r`For each bin you compare the **observed** number $O_k$ with the **expected** number $E_k$. Counts vary by about $\sqrt{E_k}$ by chance, so we measure the difference in that unit, square it and add up:`,
                { formulas: [[r`\chi^2 = \sum_{k=1}^{n} \dfrac{(O_k - E_k)^2}{E_k}`, r`For counts in $n$ bins.`]] },
                { idea: r`Each bin should contribute about 1 if the model is right. So $\chi^2$ around the number of bins or less is fine, and much larger is bad.` },
                r`Combine bins so that each expected number is at least about 5. Otherwise the test isn't reliable.`
            ]
        },
        {
            title: "Degrees of freedom",
            blocks: [
                r`Every quantity you calculate **from the data** to find the expected numbers makes the fit artificially better. We correct for that:`,
                {
                    formulas: [
                        [r`d = n - c`, r`**Degrees of freedom** (frihetsgrader). $n$ bins and $c$ constraints.`],
                        [r`\tilde\chi^2 = \dfrac{\chi^2}{d}`, r`**Reduced chi-squared**. Expected to be about 1.`]
                    ]
                },
                {
                    table: [
                        ["Model", "Found from the data", "c"],
                        ["Dice with known probability", "Total number N", "1"],
                        ["Poisson", "N and μ", "2"],
                        ["Normal distribution", r`N, $\bar x$ and $\sigma$`, "3"],
                        ["Straight line", "A and B", "2"]
                    ]
                },
                { trap: r`$N$ always counts as one for a histogram, since the expected numbers must have the same total as the observed. The number $n$ is the number of **bins**, not the number of measurements.` }
            ]
        },
        {
            title: "How to conclude",
            blocks: [
                r`- $\tilde\chi^2 \lesssim 1$: the data fit the model.
                - $\tilde\chi^2 \gg 1$: they don't fit. The model is wrong, or the uncertainties are too small.
                - $\tilde\chi^2 \ll 1$: suspiciously good. The uncertainties are probably estimated too large.`,
                r`The exact limit depends on $d$. If $\chi^2$ is larger than the value in the table, there is less than a 5 % probability of getting it by chance:`,
                {
                    table: [["d", "1", "2", "3", "4", "5"], [r`$\chi^2$ limit (5 %)`, "3.8", "6.0", "7.8", "9.5", "11.1"]],
                    caption: "Practise using the table. Whether you get one on the midterm is something to ask the lecturer."
                },
                {
                    example: r`A die is thrown 60 times and gives 8, 12, 11, 9, 6 and 14 of each number. Is it fair?`,
                    steps: [
                        r`Expected: $60/6 = 10$ of each.`,
                        r`Differences: $-2, 2, 1, -1, -4, 4$. Squares: $4 + 4 + 1 + 1 + 16 + 16 = 42$.`,
                        r`$\chi^2 = 42/10 = 4.2$.`,
                        r`$d = 6 - 1 = 5$, so $\tilde\chi^2 = 4.2/5 = 0.84$.`,
                        r`Less than 1 (and $4.2 < 11.1$). No reason to doubt the die.`
                    ]
                }
            ]
        },
        {
            title: "Chi-squared for a line or curve",
            blocks: [
                r`For measured points with known uncertainty $\sigma_i$ and a model $f(x)$ it looks almost the same:`,
                { formulas: [[r`\chi^2 = \sum_{i=1}^{N} \left(\dfrac{y_i - f(x_i)}{\sigma_i}\right)^2`, r`Each point: how many error bars it is off, squared. $d = N - (\text{number of fitted parameters})$.`]] },
                {
                    check: {
                        id: "ch-c1", text: r`A straight line is fitted to 10 points, and $\chi^2 = 12$. Find the reduced chi-squared.`, answer: 1.5, unit: "",
                        traps: [{ value: 1.2, hint: "Divide by the degrees of freedom, not the number of points." }, { value: 12 / 9, hint: "A line has two parameters, A and B." }],
                        solution: r`$d = 10 - 2 = 8$, so $\tilde\chi^2 = 12/8 = 1.5$. Slightly high, but not unusual.`
                    }
                }
            ]
        }
    ],
    quizzes: [
        {
            id: "ch-quiz",
            name: "Chi-squared",
            description: "Ideas and calculations.",
            questions: [
                {
                    id: "ch-1", text: r`What do you expect $\tilde\chi^2$ to be if the model is right?`,
                    options: ["About 1", "About 0", "About the number of measurements", "Exactly 5 %"],
                    why: ["", "0 means a perfect fit, which is suspicious with random errors.", "", ""],
                    solution: "Each degree of freedom contributes about 1, and the reduced value is divided by the number of them."
                },
                {
                    id: "ch-2", text: r`You get $\tilde\chi^2 = 0.02$ for a line fit. What is most likely?`,
                    options: ["The uncertainties are estimated too large", "The model is proven", "The model is wrong", "There are too few parameters"],
                    solution: "The points lie much closer to the line than the error bars say they should."
                },
                {
                    id: "ch-3", text: "You sort 40 measurements into 8 bins and compare with a normal distribution, with the mean and standard deviation found from the data. How many degrees of freedom?", answer: 5, unit: "", tolerance: 0.001,
                    traps: [{ value: 37, hint: "n is the number of bins, not the number of measurements." }, { value: 7, hint: "You also used the mean and standard deviation from the data." }, { value: 6, hint: "Remember that the total N also counts as one." }],
                    solution: r`$c = 3$ ($N$, $\bar x$ and $\sigma$), so $d = 8 - 3 = 5$.`
                },
                {
                    id: "ch-4", text: r`A coin gives 60 heads and 40 tails. Find $\chi^2$ for a fair coin.`, answer: 4, unit: "",
                    traps: [{ value: 2, hint: "Remember both bins: heads and tails." }, { value: 200, hint: "Divide by the expected number, 50." }],
                    solution: r`$\dfrac{10^2}{50} + \dfrac{(-10)^2}{50} = 2 + 2 = 4$.`
                },
                {
                    id: "ch-5", text: r`Same coin: $\chi^2 = 4$ with $d = 1$. The 5 % limit is 3.8. What is the conclusion?`,
                    options: ["Significant deviation from a fair coin at the 5 % level", "The coin is fair", "The coin is proven to be false", "More bins are needed"],
                    solution: r`$4 > 3.8$, so there is slightly less than a 5 % probability by chance. It agrees with the $t = 2$ found with the binomial distribution. It is not proof.`
                },
                {
                    id: "ch-6", text: r`Four bins have expected number 20 each, and observed 24, 18, 14 and 24. Find $\chi^2$.`, answer: 3.6, unit: "",
                    solution: r`Differences $4, -2, -6, 4$: squares $16 + 4 + 36 + 16 = 72$, and $72/20 = 3.6$.`
                },
                {
                    id: "ch-7", text: r`Three points are $1\sigma$, $2\sigma$ and $1\sigma$ from a **given** curve (nothing fitted). Find $\tilde\chi^2$.`, answer: 2, unit: "",
                    traps: [{ value: 6, hint: "That is χ². Divide by d = 3." }, { value: 4 / 3, hint: "Square the distances before you add." }],
                    solution: r`$\chi^2 = 1 + 4 + 1 = 6$, and $d = 3$ since no parameters were fitted. $6/3 = 2$.`
                }
            ]
        }
    ]
} satisfies Chapter;
