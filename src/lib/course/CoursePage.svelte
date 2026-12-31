<script lang="ts">
    import { onMount, tick } from "svelte";
    import QuestionCard from "./QuestionCard.svelte";
    import {
        loadResults, render_blocks, render_inline, saveResults,
        type Chapter, type Course, type Question, type Quiz, type Results, type Status
    } from "$lib/course";
    import { render_text } from "$lib/common";

    let { course }: { course: Course } = $props();

    let chapters = $derived(course.chapters);
    let results = $state<Results>({});
    let chapter = $state<Chapter | null>(null);
    let quiz = $state<Quiz | null>(null);
    /** Questions being worked on: the whole quiz, or only the ones that were missed */
    let queue = $state<Question[]>([]);
    let index = $state(0);
    let main: HTMLElement;

    let question = $derived(queue[index]);
    let chapter_index = $derived(chapter ? chapters.findIndex((c) => c.id === chapter!.id) : -1);

    onMount(() => {
        results = loadResults(course.storage_key);
        navigate();
    });

    /** The address decides what is shown: "" is the overview, "#dc" a walkthrough and "#dc/dc-calc" a quiz */
    async function navigate() {
        const [chapter_id, quiz_id] = location.hash.slice(1).split("/");
        chapter = chapters.find((c) => c.id === chapter_id) ?? null;
        quiz = chapter?.quizzes.find((q) => q.id === quiz_id) ?? null;
        if (quiz) {
            queue = quiz.questions;
            // continue at the first question that hasn't been solved
            const next = queue.findIndex((q) => !results[q.id] || results[q.id] === "wrong");
            index = next === -1 ? 0 : next;
        }
        await tick();
        main.scrollIntoView();
    }

    function set_status(id: string, status: Status) {
        results[id] = status;
        saveResults(course.storage_key, results);
    }

    function stats(questions: Question[]) {
        let first_try = 0;
        let solved = 0;
        for (const q of questions) {
            const status = results[q.id];
            if (status === "correct") first_try++;
            if (status === "correct" || status === "fixed") solved++;
        }
        return { first_try, solved, total: questions.length };
    }

    const all_questions = (c: Chapter) => c.quizzes.flatMap((q) => q.questions);

    let missed = $derived(quiz ? quiz.questions.filter((q) => results[q.id] && results[q.id] !== "correct") : []);

    function start(questions: Question[]) {
        for (const q of questions) delete results[q.id];
        saveResults(course.storage_key, results);
        queue = questions;
        index = 0;
    }

    const status_text: Record<Status, string> = {
        correct: "right on the first try",
        fixed: "right after a mistake",
        wrong: "not solved yet",
        revealed: "solution shown"
    };
</script>

<svelte:window onhashchange={navigate} />

<svelte:head>
    <title>{chapter ? `${chapter.name} · ` : ""}{course.code} {course.name} · Calcqu</title>
</svelte:head>

<main bind:this={main}>
    {#if !chapter}
        <h2>{course.code} {course.name}</h2>
        <p class="intro">
            Each chapter has a walkthrough that starts from zero, and quizzes to practise on. Take them in order if the subject is new to you.
            Answers can be written as <code>2.5</code>, <code>2,5</code>, <code>5/2</code> or <code>2.5e-3</code>, with or without a unit.
        </p>
        {#if course.about}
            <div class="box idea">{@html render_blocks(course.about)}</div>
        {/if}
        <ol class="list">
            {#each chapters as c, i (c.id)}
                {@const s = stats(all_questions(c))}
                <li>
                    <a class="item" href="#{c.id}">
                        <span class="name">{i + 1}. {c.name}</span>
                        <span class="progress">{s.solved}/{s.total} solved</span>
                        <span class="summary">{c.summary}</span>
                    </a>
                </li>
            {/each}
        </ol>
        <p class="note">
            Made from the topics on the <a href={course.course_page}>NMBU course page</a>, and not an official NMBU resource.
            The detailed syllabus is on Canvas. If it differs from this, follow Canvas.
        </p>
    {:else if !quiz}
        <div class="bar">
            <a href="#top">&larr; Chapters</a>
            <a href="#{chapter.id}/{chapter.quizzes[0].id}">Go to quizzes &rarr;</a>
        </div>
        <h2>{chapter_index + 1}. {chapter.name}</h2>
        <p class="intro">{chapter.summary}</p>

        {#each chapter.sections as section (section.title)}
            <h3>{section.title}</h3>
            {#each section.blocks as block}
                {#if typeof block === "string"}
                    <div class="prose">{@html render_blocks(block)}</div>
                {:else if "figure" in block}
                    <figure>
                        {@html block.figure}
                        <figcaption>{@html render_inline(block.caption)}</figcaption>
                    </figure>
                {:else if "formulas" in block}
                    <dl class="formulas">
                        {#each block.formulas as [latex, meaning]}
                            <dt>{@html render_text(`$\\displaystyle ${latex}$`)}</dt>
                            <dd>{@html render_inline(meaning)}</dd>
                        {/each}
                    </dl>
                {:else if "example" in block}
                    <div class="box example">
                        <strong>Example</strong>
                        {@html render_blocks(block.example)}
                        <ol>
                            {#each block.steps as step}
                                <li>{@html render_inline(step)}</li>
                            {/each}
                        </ol>
                    </div>
                {:else if "trap" in block}
                    <div class="box trap">
                        <strong>Common mistake</strong>
                        {@html render_blocks(block.trap)}
                    </div>
                {:else if "idea" in block}
                    <div class="box idea">
                        <strong>Key idea</strong>
                        {@html render_blocks(block.idea)}
                    </div>
                {:else if "table" in block}
                    <div class="table">
                        <table>
                            {#if block.caption}<caption>{@html render_inline(block.caption)}</caption>{/if}
                            <thead>
                                <tr>{#each block.table[0] as cell}<th scope="col">{@html render_inline(cell)}</th>{/each}</tr>
                            </thead>
                            <tbody>
                                {#each block.table.slice(1) as row}
                                    <tr>{#each row as cell}<td>{@html render_inline(cell)}</td>{/each}</tr>
                                {/each}
                            </tbody>
                        </table>
                    </div>
                {:else}
                    {@const q = block.check}
                    <div class="check">
                        <QuestionCard question={q} status={results[q.id]} onstatus={(s) => set_status(q.id, s)} heading="Check yourself" />
                    </div>
                {/if}
            {/each}
        {/each}

        <h3>Quizzes</h3>
        <ul class="list">
            {#each chapter.quizzes as q (q.id)}
                {@const s = stats(q.questions)}
                <li>
                    <a class="item" href="#{chapter.id}/{q.id}">
                        <span class="name">{q.name}</span>
                        <span class="progress">{s.solved}/{s.total} solved</span>
                        <span class="summary">{@html render_inline(q.description)}</span>
                    </a>
                </li>
            {/each}
        </ul>
        {#if chapters[chapter_index + 1]}
            <p class="next"><a href="#{chapters[chapter_index + 1].id}">Next chapter: {chapters[chapter_index + 1].name} &rarr;</a></p>
        {/if}
    {:else if question}
        {@const s = stats(quiz.questions)}
        <div class="bar">
            <a href="#{chapter.id}">&larr; {chapter.name}</a>
            <span>{quiz.name}</span>
            <span>{s.solved}/{s.total} solved, {s.first_try} on the first try</span>
        </div>

        <nav class="dots" aria-label="Questions">
            {#each queue as q, i (q.id)}
                {@const status = results[q.id]}
                <button
                    class="dot {status ?? ''}"
                    class:current={i === index}
                    aria-current={i === index ? "step" : undefined}
                    onclick={() => (index = i)}
                    title="Question {i + 1}{status ? `: ${status_text[status]}` : ''}"
                >{i + 1}</button>
            {/each}
        </nav>

        {#key question}
            <QuestionCard
                {question}
                status={results[question.id]}
                onstatus={(s) => set_status(question.id, s)}
                heading="Question {index + 1} of {queue.length}"
            />
        {/key}

        <div class="controls">
            <button disabled={index === 0} onclick={() => index--}>Previous</button>
            <button disabled={index === queue.length - 1} onclick={() => index++}>Next</button>
        </div>

        <div class="after">
            {#if missed.length}
                <button class="link" onclick={() => start(missed)}>Redo the {missed.length} I didn't get on the first try</button>
            {/if}
            <button class="link" onclick={() => start(quiz!.questions)}>Start this quiz over</button>
        </div>
    {/if}
</main>

<style>
    main {
        flex-grow: 1;
        padding: 2rem;
        max-width: 50rem;
        width: 100%;
        margin: 0 auto;
        box-sizing: border-box;
        /* Georgia's default digits make 0 look like o */
        font-variant-numeric: lining-nums;
    }

    main :global(sub),
    main :global(sup) {
        line-height: 0;
    }

    h2 {
        text-align: center;
        color: var(--iris);
    }

    h3 {
        color: var(--foam);
        font-size: 1.35rem;
        margin: 2.5rem 0 0.75rem;
    }

    .intro {
        color: var(--subtle);
        text-align: center;
    }

    .note {
        color: var(--subtle);
        font-size: 0.9rem;
    }

    main :global(code) {
        color: var(--foam);
    }

    .prose,
    .box {
        line-height: 1.7;
        overflow-wrap: break-word;
    }

    main :global(.paragraph) {
        margin: 0.75rem 0;
    }

    main :global(li) {
        margin: 0.35rem 0;
    }

    main :global(strong) {
        color: var(--gold);
    }

    .box {
        margin: 1.25rem 0;
        padding: 0.9rem 1.1rem;
        border-left: 3px solid var(--iris);
        background-color: var(--surface);
        border-radius: 0 0.4rem 0.4rem 0;
        overflow-x: auto;
        overflow-y: hidden;
    }

    .box > strong {
        color: var(--iris);
    }

    .box.trap {
        border-color: var(--love);
    }

    .box.trap > strong {
        color: var(--love);
    }

    .box.example {
        border-color: var(--foam);
    }

    .box.example > strong {
        color: var(--foam);
    }

    .example li {
        line-height: 2;
    }

    .formulas {
        display: grid;
        grid-template-columns: auto 1fr;
        margin: 1.25rem 0;
        border: 1px solid var(--highlight-med);
        border-radius: 0.4rem;
        background-color: var(--surface);
        overflow-x: auto;
    }

    .formulas dt,
    .formulas dd {
        margin: 0;
        padding: 0.7rem 1rem;
        align-content: center;
        line-height: 1.6;
    }

    .formulas dt:not(:first-of-type),
    .formulas dd:not(:first-of-type) {
        border-top: 1px solid var(--highlight-med);
    }

    figure {
        margin: 1.5rem 0;
    }

    figcaption {
        text-align: center;
        color: var(--subtle);
        font-size: 0.9rem;
        margin-top: 0.5rem;
    }

    .table {
        margin: 1.5rem 0;
        overflow-x: auto;
    }

    table {
        margin: 0 auto;
        border-collapse: collapse;
        line-height: 1.6;
    }

    caption {
        caption-side: bottom;
        color: var(--subtle);
        font-size: 0.9rem;
        padding-top: 0.5rem;
    }

    th,
    td {
        padding: 0.4rem 0.9rem;
        border-bottom: 1px solid var(--highlight-med);
        text-align: left;
    }

    th {
        color: var(--gold);
    }

    .check {
        margin: 1.5rem 0;
    }

    .list {
        list-style: none;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .item {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 0.35rem 1rem;
        padding: 1rem 1.25rem;
        color: var(--text);
        text-decoration: none;
        background-color: var(--surface);
        border: 1px solid var(--highlight-high);
        border-radius: 0.4rem;
    }

    .item:hover {
        color: var(--text);
        border-color: var(--rose);
    }

    .progress,
    .summary {
        color: var(--subtle);
        font-size: 0.9rem;
    }

    .summary {
        grid-column: 1 / -1;
    }

    .next {
        text-align: right;
    }

    .bar {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 0.5rem 1rem;
        color: var(--subtle);
        margin-bottom: 1rem;
    }

    button {
        font: inherit;
        color: var(--text);
        background-color: var(--overlay);
        border: 1px solid var(--highlight-high);
        border-radius: 0.4rem;
        padding: 0.5rem 1rem;
        cursor: pointer;
    }

    button:hover:not(:disabled) {
        border-color: var(--rose);
    }

    button:disabled {
        cursor: default;
        opacity: 0.6;
    }

    .link {
        background: none;
        border: none;
        color: var(--rose);
        padding: 0;
    }

    .link:hover {
        color: var(--love);
    }

    .dots {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3rem;
        margin-bottom: 1rem;
    }

    .dot {
        width: 2.1rem;
        padding: 0.25rem 0;
        font-size: 0.8rem;
        background-color: var(--surface);
    }

    .dot.correct {
        background-color: var(--pine);
    }

    .dot.wrong {
        background-color: var(--love);
        color: var(--base);
    }

    .dot.fixed,
    .dot.revealed {
        background-color: var(--gold);
        color: var(--base);
    }

    .dot.current {
        border-color: var(--gold);
        outline: 1px solid var(--gold);
    }

    .controls {
        display: flex;
        justify-content: space-between;
        margin-top: 1rem;
    }

    .after {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 1.5rem;
        margin-top: 1.25rem;
        font-size: 0.9rem;
    }

    /* drawings from draw.ts */
    main :global(svg.circuit),
    main :global(svg.plot) {
        display: block;
        width: 100%;
        height: auto;
        margin: 0 auto;
        fill: none;
        stroke: var(--text);
        stroke-width: 1.6;
        stroke-linejoin: round;
    }

    main :global(svg text) {
        fill: var(--text);
        stroke: none;
        font-size: 14px;
    }

    main :global(svg.plot text) {
        font-size: 12px;
    }

    main :global(svg .sub) {
        font-size: 10px;
    }

    main :global(svg .solid),
    main :global(svg .fill) {
        fill: var(--text);
    }

    main :global(svg .open),
    main :global(svg .meter) {
        fill: var(--surface);
    }

    main :global(svg .accent) {
        stroke: var(--gold);
    }

    main :global(svg .grid) {
        stroke: var(--highlight-med);
        stroke-width: 1;
    }

    main :global(svg .axis) {
        stroke: var(--subtle);
        stroke-width: 1;
    }

    main :global(svg .curve) {
        stroke-width: 2;
    }

    /* checked for contrast and colour blindness against --surface and --base */
    main :global(svg .c0) {
        stroke: #2e97c9;
    }

    main :global(svg .c1) {
        stroke: #c98a2b;
    }

    main :global(svg .c2) {
        stroke: var(--love);
    }

    main :global(svg .bar) {
        fill: color-mix(in srgb, #2e97c9 45%, transparent);
        stroke: #2e97c9;
        stroke-width: 1;
    }

    main :global(svg .area) {
        fill: color-mix(in srgb, #2e97c9 35%, transparent);
        stroke: none;
    }

    main :global(svg .point) {
        fill: var(--text);
        stroke: none;
    }

    main :global(svg .error) {
        stroke-width: 1.3;
    }

    main :global(svg .dashed) {
        stroke-dasharray: 7 5;
    }

    @media (max-width: 36rem) {
        main {
            padding: 1rem;
        }

        .formulas {
            grid-template-columns: 1fr;
        }

        .formulas dd {
            padding-top: 0;
        }

        .formulas dd:not(:first-of-type) {
            border-top: none;
        }
    }
</style>
