<script lang="ts">
    import { untrack } from "svelte";
    import { grade_number, option_order, render_blocks, render_inline, type Question, type Status } from "$lib/course";

    interface Props {
        question: Question;
        status: Status | undefined;
        onstatus: (status: Status) => void;
        /** Small text above the question */
        heading: string;
    }

    // the parent wraps this in {#key question.id}, so local state belongs to one question
    let { question, status, onstatus, heading }: Props = $props();

    const letters = "ABCD";

    let solved = $state(untrack(() => status === "correct" || status === "fixed" || status === "revealed"));
    let tried = $state<number[]>([]);
    let input = $state("");
    let message = $state<{ kind: "correct" | "wrong" | "invalid"; text: string } | null>(null);
    let show_hint = $state(false);

    let order = $derived(option_order(question));

    function right() {
        solved = true;
        message = { kind: "correct", text: "Correct!" };
        if (status === undefined) onstatus("correct");
        else if (status !== "correct") onstatus("fixed");
    }

    function wrong(text: string) {
        message = { kind: "wrong", text };
        if (status === undefined) onstatus("wrong");
    }

    function choose(i: number) {
        if (solved || tried.includes(i) || !("options" in question)) return;
        if (i === 0) return right();
        tried.push(i);
        wrong(question.why?.[i] || "Not that one. Think it through and try another.");
    }

    function check() {
        if (solved || "options" in question || input.trim() === "") return;
        const grade = grade_number(input, question);
        if (grade.verdict === "correct") right();
        else if (grade.verdict === "wrong") wrong(grade.message);
        else message = { kind: "invalid", text: grade.message };
    }

    function reveal() {
        solved = true;
        message = null;
        if (status === undefined || status === "wrong") onstatus("revealed");
    }

    function retry() {
        solved = false;
        tried = [];
        input = "";
        message = null;
        show_hint = false;
    }
</script>

<section class="card">
    <p class="heading">{heading}</p>
    <div class="text">{@html render_blocks(question.text)}</div>

    {#if question.figure}
        <div class="figure">{@html question.figure}</div>
    {/if}

    {#if "options" in question}
        <ol class="options">
            {#each order as i, position (i)}
                <li>
                    <button
                        class="option"
                        class:correct={solved && i === 0}
                        class:wrong={tried.includes(i)}
                        disabled={solved || tried.includes(i)}
                        onclick={() => choose(i)}
                    >
                        <span class="letter">{letters[position]}</span>
                        <span>{@html render_inline(question.options[i])}</span>
                    </button>
                </li>
            {/each}
        </ol>
    {:else if !solved}
        <form class="answer" onsubmit={(e) => { e.preventDefault(); check(); }}>
            <label>
                <span class="visually-hidden">Answer{question.unit ? ` in ${question.unit}` : ""}</span>
                <input bind:value={input} autocomplete="off" placeholder="Your answer" />
            </label>
            {#if question.unit}<span class="unit">{@html render_inline(question.unit)}</span>{/if}
            <button>Check</button>
        </form>
    {/if}

    <div aria-live="polite">
        {#if message}
            <p class="message {message.kind}">{@html render_inline(message.text)}</p>
        {/if}
    </div>

    {#if solved}
        <div class="solution">
            <strong>Solution</strong>
            {@html render_blocks(question.solution)}
        </div>
        <button class="link" onclick={retry}>Try this one again</button>
    {:else}
        {#if show_hint && "hint" in question && question.hint}
            <div class="hint">{@html render_blocks(question.hint)}</div>
        {/if}
        <div class="help">
            {#if "hint" in question && question.hint && !show_hint}
                <button class="link" onclick={() => (show_hint = true)}>Hint</button>
            {/if}
            <button class="link" onclick={reveal}>Show solution</button>
        </div>
    {/if}
</section>

<style>
    .card {
        background-color: var(--surface);
        border: 1px solid var(--highlight-med);
        border-radius: 0.6rem;
        padding: 1.5rem;
    }

    .heading {
        margin: 0;
        color: var(--love);
        font-size: 0.85rem;
        letter-spacing: 0.05em;
        text-transform: uppercase;
    }

    .text {
        margin: 0.75rem 0 1.25rem;
        font-size: 1.15rem;
        line-height: 1.7;
        overflow-x: auto;
        overflow-y: hidden;
    }

    .figure {
        margin-bottom: 1.25rem;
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

    .options {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .option {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-align: left;
    }

    .letter {
        flex-shrink: 0;
        width: 1.8rem;
        height: 1.8rem;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background-color: var(--highlight-med);
        font-size: 0.85rem;
        font-weight: bold;
    }

    .option.correct {
        border-color: var(--foam);
        background-color: color-mix(in srgb, var(--pine) 40%, var(--overlay));
    }

    .option.wrong {
        border-color: var(--love);
        background-color: color-mix(in srgb, var(--love) 30%, var(--overlay));
    }

    .answer {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.6rem;
    }

    label {
        flex: 1 1 8rem;
        max-width: 16rem;
    }

    input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        font-size: 1.1rem;
        color: var(--text);
        background-color: var(--overlay);
        border: 1px solid var(--highlight-high);
        border-radius: 0.4rem;
        padding: 0.5rem 0.7rem;
    }

    input::placeholder {
        color: var(--subtle);
    }

    input:focus {
        border-color: var(--love);
        outline: 2px solid var(--love);
        outline-offset: 2px;
    }

    .unit {
        font-size: 1.1rem;
        min-width: 1.5rem;
    }

    .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
    }

    .message.correct {
        color: var(--foam);
    }

    .message.wrong {
        color: var(--love);
    }

    .message.invalid {
        color: var(--gold);
    }

    .solution,
    .hint {
        margin: 1rem 0;
        padding: 0.75rem 1rem;
        border-left: 3px solid var(--foam);
        background-color: var(--highlight-low);
        line-height: 1.8;
        overflow-x: auto;
        overflow-y: hidden;
    }

    .hint {
        border-color: var(--gold);
    }

    .help {
        display: flex;
        gap: 1.5rem;
        margin-top: 1rem;
    }
</style>
