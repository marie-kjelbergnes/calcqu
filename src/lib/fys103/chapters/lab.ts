import type { Chapter } from "$lib/course/types";
import { plot } from "$lib/course/draw";

const r = String.raw;

const figure_example = plot({
    x: [0, 1.2], y: [0, 5], xlabel: "length L (m)", ylabel: "T² (s²)",
    xticks: [[0, "0"], [0.4, "0.4"], [0.8, "0.8"], [1.2, "1.2"]], yticks: [[0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"]],
    curves: [{ f: (x) => 4.02 * x, label: "fit through origin", at: [0.68, 2.2] }],
    points: [[0.2, 0.95], [0.4, 1.5], [0.6, 2.45], [0.8, 3.1], [1, 4.15]].map(([x, y]) => ({ x, y, dy: 0.15 }))
});

export default {
    id: "lab",
    name: "Lab work, reports and presentation",
    summary: "Planning, keeping a lab notebook, writing a report that gets approved, and presenting the results.",
    sections: [
        {
            title: "Before and during the lab",
            blocks: [
                r`1. **What is to be found?** Write down the formula for the result.
                2. **Do the error propagation beforehand** with rough numbers. Which quantity contributes most? Spend the time there.
                3. **Think through systematic errors.** Can something be zeroed or calibrated?
                4. **Make a quick trial run** before the real one.
                5. **Plot along the way.** A wrong point is easy to measure again now, and impossible tomorrow.`,
                r`**In the lab notebook** (labjournal) you write everything as it happens: date, setup with a sketch, instrument and settings, raw data with units and uncertainty, and anything strange. Don't erase, cross it out so that it is still readable.`,
                { trap: r`Write the **raw** numbers you read, not only what you calculated from them. If you find a mistake in the calculation later, you need them.` }
            ]
        },
        {
            title: "The structure of a report",
            blocks: [
                {
                    table: [
                        ["Part", "Contents"],
                        ["Abstract (sammendrag)", "What, how, **main result with uncertainty**, and conclusion. Short. Write it last."],
                        ["Introduction (innledning)", "Why, and what is to be found."],
                        ["Theory (teori)", "The formulas you use, with all symbols explained."],
                        ["Method (metode)", "What you did, so that others can repeat it. Past tense, with a figure of the setup."],
                        ["Results (resultater)", "Data, figures, tables and results with uncertainty. No interpretation yet."],
                        ["Discussion (diskusjon)", "Does it agree with what was expected? Which errors dominate? What could be better?"],
                        ["Conclusion (konklusjon)", "Answers the question in the introduction. Nothing new."],
                        ["References (referanser)", "Everything you have used."]
                    ],
                    caption: "The usual structure. If the course has its own template, follow that."
                },
                { trap: r`"The deviation is due to human error" says nothing. Write **which** error, **which direction** it pushes the result, and **about how large** it is. For example: "Reaction time gives $\pm0.2\,\text{s}$ in the time, which accounts for most of the uncertainty."` }
            ]
        },
        {
            title: "Figures and tables",
            blocks: [
                { figure: figure_example, caption: "Period squared against length for a pendulum. The error bars show one standard deviation. The line is a fit through the origin." },
                r`Checklist for a **figure**:`,
                r`- Axes with quantity **and unit**.
                - Measured points as **points with error bars**, not joined by lines. The model as a smooth line.
                - A caption **below** that can be understood without reading the text.
                - Mentioned in the text: "Figure 1 shows that ...".`,
                r`For a **table**: caption **above**, units in the heading, and the right number of digits. Don't show the same data in both a table and a figure.`
            ]
        },
        {
            title: "Analysis in Python",
            blocks: [
                "- `np.mean(x)` gives the mean.\n- `np.std(x, ddof=1)` gives the standard deviation with N − 1.\n- `np.std(x, ddof=1) / np.sqrt(len(x))` gives the uncertainty in the mean.\n- `np.polyfit(x, y, 1, cov=True)` gives the slope, intercept and covariance matrix. The uncertainties are the square root of the diagonal.\n- `plt.errorbar(x, y, yerr=dy, fmt='o')` plots points with error bars.\n- `curve_fit(f, x, y, sigma=dy, absolute_sigma=True)` from `scipy.optimize` fits any function, weighted with the uncertainties.",
                { trap: "`np.std(x)` without `ddof=1` divides by N, not N − 1, and gives an uncertainty that is too small. `polyfit` gives the **slope first**, then the intercept." },
                r`According to the course page (2026/27), AI may be used on reports for brainstorming, language and programming support, if you state which tools you used and how. You must be able to explain how your analysis works. It isn't allowed on the midterm. Check the current rules on Canvas.`
            ]
        },
        {
            title: "The oral presentation",
            blocks: [
                r`1. **The question**: what did you want to find, and why?
                2. **The method**: one figure of the setup.
                3. **The result**: one good plot, and the final number with uncertainty.
                4. **What it means**: does it agree with what was expected? What was the largest error?`,
                r`- One message per slide, and little text.
                - Explain the axes before you talk about what the plot shows.
                - Practise out loud with a clock.
                - Be ready for the questions: "How did you find the uncertainty?" and "What would you do differently?"`
            ]
        }
    ],
    quizzes: [
        {
            id: "la-quiz",
            name: "In the lab and in the report",
            description: "What gets a report approved, and what gets it sent back.",
            questions: [
                {
                    id: "la-1", text: "Which sentence is best in a discussion?",
                    options: ["The scale was not zeroed and showed 0.3 g too much, which makes the density about 1 % too high", "The deviation is due to human error", "The experiment was successful and gave the right answer", "The uncertainty was large because the equipment was bad"],
                    solution: "It names the error, the direction and the size. The others can't be checked."
                },
                {
                    id: "la-2", text: "How should measured points normally be shown in a figure?",
                    options: ["As separate points with error bars", "As points joined by straight lines", "As a smooth line without points", "As a table inside the figure"],
                    solution: "Lines between points suggest that you know what happens there. Lines are for the model."
                },
                {
                    id: "la-3", text: "Where does the main result with uncertainty belong?",
                    options: ["In the abstract, the results and the conclusion", "Only in the results", "Only in the discussion", "In the method"],
                    solution: "Many read only the abstract and conclusion, so it must be there as well."
                },
                {
                    id: "la-4", text: r`You find a density as $\rho = \dfrac{m}{\pi r^2 h}$. $m$, $r$ and $h$ are each known to 2 %. Which one should you measure better?`,
                    options: ["r, since it is squared", "m, since it is in the numerator", "h, since it is last", "All contribute equally"],
                    solution: r`$r$ contributes $2\cdot2\,\% = 4\,\%$, and the others 2 % each.`
                },
                {
                    id: "la-5", text: "What does `np.std(x)` do if you don't write `ddof=1`?",
                    options: ["Divides by N and gives a value that is slightly too small", "Gives the uncertainty in the mean", "Divides by N − 1 and gives the right value", "Gives an error message"],
                    solution: "The default is ddof=0. The difference is large when there are few measurements."
                },
                {
                    id: "la-6", text: "You notice during the lab that one point is far from the others. What do you do first?",
                    options: ["Measure it again and note both values", "Delete it from the notebook", "Change it so that it fits", "Ignore it and mention it if someone asks"],
                    solution: "You can still check it now. Both values are kept, together with what you found out."
                },
                {
                    id: "la-7", text: r`$N = 5$ measurements give $\sum (x_i - \bar x)^2 = 20$. A program divides by $N$, but it should divide by $N-1$. What is the **right** variance $\sigma_x^2$?`, answer: 5, unit: "",
                    traps: [{ value: 4, hint: "That is with N. Use N − 1 = 4 in the denominator." }],
                    solution: r`$20/4 = 5$. The program says $20/5$, which is too small.`
                }
            ]
        }
    ]
} satisfies Chapter;
