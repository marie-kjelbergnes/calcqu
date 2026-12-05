<script lang="ts">
    import { onMount, tick } from "svelte";
    import { tables, create_table_sql, turtle_data, vocabulary, type Value } from "./data";
    import { languages, type Language, type Task } from "./tasks";
    import { run_algebra, run_calculus, type ResultSet } from "./relational";
    import { compare_results, type Verdict } from "./compare";

    const STORAGE_KEY = "inf230-querylab";

    interface Outcome {
        error?: string;
        info?: string;
        table?: ResultSet | null;
        checks?: { says: string; ok: boolean }[];
        verdict?: Verdict;
    }

    let lang_id = $state(languages[0].id);
    const lang = $derived(languages.find((l) => l.id === lang_id)!);
    /** selected task per language, -1 means free query */
    let selected: Record<string, number> = $state(Object.fromEntries(languages.map((l) => [l.id, 0])));
    const task_index = $derived(selected[lang_id]);
    const task: Task | null = $derived(task_index >= 0 ? lang.tasks[task_index] : null);
    const draft_key = $derived(task ? task.id : `${lang_id}-free`);

    let drafts: Record<string, string> = $state({});
    let solved: string[] = $state([]);
    let code = $state("");
    let outcome: Outcome | null = $state(null);
    let expected: Outcome | null = $state(null);
    let show_solution = $state(false);
    let running = $state(false);
    let loading_note = $state("");
    let editor: HTMLTextAreaElement | undefined = $state();

    const relational = $derived(lang_id === "sql" || lang_id === "ra" || lang_id === "trc" || lang_id === "drc");

    onMount(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
            drafts = saved.drafts ?? {};
            solved = saved.solved ?? [];
            if (saved.lang && languages.some((l) => l.id === saved.lang)) lang_id = saved.lang;
            if (saved.selected) selected = { ...selected, ...saved.selected };
        } catch {
            // storage unavailable: start fresh
        }
        load_draft();
    });

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ drafts, solved, lang: lang_id, selected }));
        } catch {
            // ignore, progress is just not remembered
        }
    }

    function load_draft() {
        code = drafts[draft_key] ?? (task ? "" : lang.example);
        outcome = null;
        expected = null;
        show_solution = false;
    }

    function choose_language(l: Language) {
        lang_id = l.id;
        load_draft();
        save();
    }

    function choose_task(i: number) {
        selected[lang_id] = i;
        load_draft();
        save();
    }

    function edited() {
        drafts[draft_key] = code;
        save();
    }

    async function insert(symbol: string) {
        if (!editor) return;
        const { selectionStart: a, selectionEnd: b } = editor;
        code = code.slice(0, a) + symbol + code.slice(b);
        edited();
        await tick();
        editor.focus();
        editor.selectionStart = editor.selectionEnd = a + symbol.length;
    }

    function keydown(e: KeyboardEvent) {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            run();
        }
    }

    function message(e: unknown) {
        return e instanceof Error ? e.message : String(e);
    }

    /** runs a query (or the model solution) in the current language */
    async function execute(src: string, t: Task | null): Promise<Outcome & { kind?: string }> {
        const engines = await import("./engines");
        switch (lang_id) {
            case "sql": {
                const r = await engines.run_sql(src, t?.after);
                if (t?.after) return { table: r.after, info: "Contents after your statements:" };
                if (r.result) return { table: r.result };
                return { info: `${r.statements} statement${r.statements === 1 ? "" : "s"} ran, ${r.changes} row${r.changes === 1 ? "" : "s"} changed.` };
            }
            case "ra":
                return { table: run_algebra(src) };
            case "trc":
                return { table: run_calculus(src, "tuple") };
            case "drc":
                return { table: run_calculus(src, "domain") };
            case "sparql": {
                const r = await engines.run_sparql(src, t?.checks?.map((c) => c.ask));
                const checks = t?.checks?.map((c, i) => ({ says: c.says, ok: r.checks[i] }));
                if (r.kind === "update") {
                    return { kind: r.kind, info: `Update ran: the graph went from ${r.before} to ${r.after} triples.`, checks };
                }
                const info = r.kind === "graph" ? `${r.result.rows.length} triples constructed.` : undefined;
                return { kind: r.kind, table: r.result, info };
            }
            case "turtle": {
                const r = await engines.run_turtle(src, t?.checks?.map((c) => c.ask));
                return {
                    table: r.result,
                    info: `Parsed ${r.count} triple${r.count === 1 ? "" : "s"}.`,
                    checks: t?.checks?.map((c, i) => ({ says: c.says, ok: r.checks[i] }))
                };
            }
        }
    }

    const KIND_NAMES: Record<string, string> = { select: "a SELECT query", ask: "an ASK query", graph: "a CONSTRUCT query", update: "an update" };

    async function judge(got: Outcome & { kind?: string }, t: Task): Promise<Verdict> {
        if (t.checks) {
            if (lang_id === "sparql" && got.kind !== "update") return { ok: false, message: "This task asks for an update (INSERT / DELETE)." };
            const failed = (got.checks ?? []).filter((c) => !c.ok);
            return failed.length ? { ok: false, message: "Not all checks pass yet." } : { ok: true, message: "Correct!" };
        }
        const want = await execute(t.solution, t);
        if (lang_id === "sparql" && got.kind !== want.kind) {
            return { ok: false, message: `This task asks for ${KIND_NAMES[want.kind ?? "select"]}, you wrote ${KIND_NAMES[got.kind ?? "select"]}.` };
        }
        if (!got.table) return { ok: false, message: "Your statements did not return a result." };
        return compare_results(got.table, want.table!, t.ordered);
    }

    async function with_engine<T>(f: () => Promise<T>): Promise<T> {
        const slow = setTimeout(() => {
            loading_note = lang_id === "sql" ? "Loading SQLite…" : lang_id === "sparql" || lang_id === "turtle" ? "Loading the RDF engine…" : "Working…";
        }, 250);
        try {
            return await f();
        } finally {
            clearTimeout(slow);
            loading_note = "";
        }
    }

    async function run() {
        if (running) return;
        running = true;
        const t = task;
        try {
            outcome = await with_engine(async () => {
                let got: Outcome & { kind?: string };
                try {
                    got = await execute(code, t);
                } catch (e) {
                    return { error: message(e) };
                }
                if (t) {
                    got.verdict = await judge(got, t);
                    if (got.verdict.ok && !solved.includes(t.id)) {
                        solved.push(t.id);
                        save();
                    }
                }
                return got;
            });
        } finally {
            running = false;
        }
    }

    async function show_expected() {
        if (!task) return;
        if (expected) {
            expected = null;
            return;
        }
        const t = task;
        expected = await with_engine(async () => {
            try {
                return await execute(t.solution, t);
            } catch (e) {
                return { error: message(e) };
            }
        });
    }

    function reset() {
        code = task ? "" : lang.example;
        edited();
        outcome = null;
    }

    function cell(v: Value) {
        return v === null ? "null" : String(v);
    }

    const solved_count = (l: Language) => l.tasks.filter((t) => solved.includes(t.id)).length;
    const DISPLAY_LIMIT = 200;
</script>

{#snippet result_table(r: ResultSet)}
    {#if r.columns.length === 0}
        <p class="muted">No columns.</p>
    {:else}
        <div class="scroll">
            <table>
                <thead>
                    <tr>{#each r.columns as c}<th>{c}</th>{/each}</tr>
                </thead>
                <tbody>
                    {#each r.rows.slice(0, DISPLAY_LIMIT) as row}
                        <tr>{#each row as v}<td class:null={v === null}>{cell(v)}</td>{/each}</tr>
                    {/each}
                </tbody>
            </table>
        </div>
        <p class="muted small">
            {r.rows.length} row{r.rows.length === 1 ? "" : "s"}{#if r.rows.length > DISPLAY_LIMIT}, showing the first {DISPLAY_LIMIT}{/if}
        </p>
    {/if}
{/snippet}

{#snippet outcome_view(o: Outcome)}
    {#if o.error}
        <pre class="error">{o.error}</pre>
    {:else}
        {#if o.info}<p class="muted">{o.info}</p>{/if}
        {#if o.table}{@render result_table(o.table)}{/if}
        {#if o.checks}
            <ul class="checks">
                {#each o.checks as c}
                    <li class:ok={c.ok}><span aria-hidden="true">{c.ok ? "✓" : "✗"}</span> {c.says}</li>
                {/each}
            </ul>
        {/if}
    {/if}
{/snippet}

<main>
    <h2>INF230 query lab</h2>
    <p class="lead">
        Practise SQL, relational algebra, relational calculus, SPARQL and Turtle on one small university database.
        Everything runs in your browser: nothing is sent to a server.
    </p>

    <nav class="tabs" aria-label="Query language">
        {#each languages as l}
            <button class:active={l.id === lang_id} onclick={() => choose_language(l)} aria-pressed={l.id === lang_id}>
                {l.short}
                <span class="count">{solved_count(l)}/{l.tasks.length}</span>
            </button>
        {/each}
    </nav>

    <div class="layout">
        <section class="box tasks-box">
                <h3>Tasks</h3>
                <ol class="tasks">
                    {#each lang.tasks as t, i}
                        <li>
                            <button class:active={i === task_index} onclick={() => choose_task(i)}>
                                <span class="mark" class:done={solved.includes(t.id)} aria-label={solved.includes(t.id) ? "solved" : ""}>
                                    {solved.includes(t.id) ? "✓" : i + 1}
                                </span>
                                {t.title}
                            </button>
                        </li>
                    {/each}
                    <li>
                        <button class:active={task_index === -1} onclick={() => choose_task(-1)}>
                            <span class="mark">∗</span> Free query
                        </button>
                    </li>
                </ol>
        </section>

        <section class="box data-box">
                <h3>Data</h3>
                {#if relational}
                    {#each tables as t}
                        <details class="table">
                            <summary>
                                <code>
                                    <b>{t.name}</b>({#each t.columns as c, i}<span class:pk={t.primary_key.includes(c.name)} title={c.references ? `references ${c.references}` : t.primary_key.includes(c.name) ? "primary key" : c.type}>{c.name}</span>{#if c.references}<sup>→{c.references}</sup>{/if}{#if i < t.columns.length - 1},{" "}{/if}{/each})
                                </code>
                                <span class="muted small">{t.description}, {t.rows.length} rows</span>
                            </summary>
                            {@render result_table({ columns: t.columns.map((c) => c.name), rows: t.rows })}
                        </details>
                    {/each}
                    <p class="muted small">Underlined attributes form the primary key. Click a table to see its rows.</p>
                    {#if lang_id === "sql"}
                        <details>
                            <summary class="small">create table statements</summary>
                            <pre class="code small">{tables.map(create_table_sql).join("\n\n")}</pre>
                        </details>
                    {/if}
                {:else}
                    <table class="vocab">
                        <tbody>
                            {#each vocabulary as v}
                                <tr><td><code>{v.term}</code></td><td>{v.meaning}</td></tr>
                            {/each}
                        </tbody>
                    </table>
                    <details>
                        <summary class="small">The whole graph in Turtle</summary>
                        <pre class="code small">{turtle_data}</pre>
                    </details>
                    {#if lang_id === "turtle"}
                        <p class="muted small">Your Turtle is checked on its own, so it may refer to the IRIs above without repeating them.</p>
                    {/if}
                {/if}
        </section>

        <section class="work">
            <p class="intro">{lang.intro}</p>

            {#if task}
                <div class="task">
                    <h3>{task_index + 1}. {task.title}</h3>
                    <p>{task.text}</p>
                    {#if task.ordered}<p class="muted small">The order of the rows matters.</p>{/if}
                </div>
            {:else}
                <div class="task">
                    <h3>Free query</h3>
                    <p>Write anything you like. Nothing is checked.</p>
                </div>
            {/if}

            {#if lang.symbols}
                <div class="symbols" aria-label="Insert symbol">
                    {#each lang.symbols as [s, title]}
                        <button {title} onclick={() => insert(s)}>{s}</button>
                    {/each}
                </div>
            {/if}

            <textarea
                bind:this={editor}
                bind:value={code}
                oninput={edited}
                onkeydown={keydown}
                spellcheck="false"
                autocapitalize="off"
                autocomplete="off"
                rows={Math.max(5, code.split("\n").length + 1)}
                placeholder={lang.example}
                aria-label="Query"
            ></textarea>

            <div class="actions">
                <button class="primary" onclick={run} disabled={running}>{task ? "Run and check" : "Run"}</button>
                <span class="muted small">Ctrl + Enter</span>
                <span class="spacer"></span>
                {#if task}
                    {#if task.hint}
                        <details class="hint">
                            <summary>Hint</summary>
                            <p>{task.hint}</p>
                        </details>
                    {/if}
                    <button onclick={show_expected}>{expected ? "Hide" : "Show"} expected result</button>
                    <button onclick={() => (show_solution = !show_solution)}>{show_solution ? "Hide" : "Show"} solution</button>
                {/if}
                <button onclick={reset}>Clear</button>
            </div>

            {#if loading_note}<p class="muted">{loading_note}</p>{/if}

            {#if show_solution && task}
                <div class="panel">
                    <h4>A model solution</h4>
                    <pre class="code">{task.solution}</pre>
                    <p class="muted small">Other solutions are accepted as long as they give the same result.</p>
                </div>
            {/if}

            {#if outcome}
                <div class="panel">
                    {#if outcome.verdict}
                        <p class="verdict" class:ok={outcome.verdict.ok}>{outcome.verdict.ok ? "✓" : "✗"} {outcome.verdict.message}</p>
                    {/if}
                    {@render outcome_view(outcome)}
                </div>
            {/if}

            {#if expected}
                <div class="panel">
                    <h4>Expected result</h4>
                    {@render outcome_view(expected)}
                </div>
            {/if}

            <details class="help">
                <summary>{lang.name} syntax</summary>
                <table>
                    <tbody>
                        {#each lang.help as [example, meaning]}
                            <tr><td><code>{example}</code></td><td>{meaning}</td></tr>
                        {/each}
                    </tbody>
                </table>
            </details>
        </section>
    </div>
</main>

<style>
    main {
        flex-grow: 1;
        padding: 2rem;
        max-width: 72rem;
        width: 100%;
        margin: 0 auto;
        box-sizing: border-box;
    }

    h2 {
        text-align: center;
        color: var(--iris);
        margin-bottom: 0.25rem;
    }

    h3 {
        color: var(--foam);
        margin: 0 0 0.5rem;
        font-size: 1.05rem;
    }

    h4 {
        margin: 0 0 0.5rem;
        color: var(--foam);
    }

    .lead {
        text-align: center;
        color: var(--subtle);
        margin-top: 0;
    }

    .muted {
        color: var(--subtle);
    }

    .small {
        font-size: 0.85rem;
    }

    button {
        font: inherit;
        color: var(--text);
        background-color: var(--overlay);
        border: 1px solid var(--highlight-high);
        border-radius: 0.4rem;
        padding: 0.45rem 0.9rem;
        cursor: pointer;
    }

    button:hover:not(:disabled) {
        border-color: var(--rose);
    }

    button:disabled {
        opacity: 0.6;
        cursor: default;
    }

    button.primary {
        background-color: var(--pine);
        border-color: var(--pine);
    }

    .tabs {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.5rem;
        margin: 1.5rem 0;
    }

    .tabs button.active {
        border-color: var(--iris);
        background-color: var(--highlight-med);
    }

    .count {
        font-size: 0.75rem;
        color: var(--subtle);
        margin-left: 0.3rem;
    }

    .layout {
        display: grid;
        grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
        grid-template-rows: auto 1fr;
        grid-template-areas:
            "tasks work"
            "data work";
        gap: 1rem 1.5rem;
        align-items: start;
    }

    .tasks-box {
        grid-area: tasks;
    }

    .data-box {
        grid-area: data;
    }

    .work {
        grid-area: work;
    }

    /* on small screens: tasks, then the editor, then the data */
    @media (max-width: 56rem) {
        .layout {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto;
            grid-template-areas:
                "tasks"
                "work"
                "data";
        }
        main {
            padding: 1rem;
        }
    }

    .box,
    .panel,
    .task {
        background-color: var(--surface);
        border: 1px solid var(--highlight-med);
        border-radius: 0.5rem;
        padding: 1rem;
    }

    .tasks {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
    }

    .tasks button {
        width: 100%;
        text-align: left;
        background: none;
        border-color: transparent;
        display: flex;
        gap: 0.6rem;
        align-items: center;
        padding: 0.35rem 0.5rem;
    }

    .tasks button.active {
        background-color: var(--overlay);
        border-color: var(--highlight-high);
    }

    .mark {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        min-width: 1.5rem;
        height: 1.5rem;
        border-radius: 50%;
        background-color: var(--highlight-med);
        font-size: 0.8rem;
    }

    .mark.done {
        background-color: var(--pine);
    }

    details.table {
        margin-bottom: 0.6rem;
    }

    details summary {
        cursor: pointer;
    }

    details.table summary code {
        display: inline;
        white-space: normal;
        word-break: break-word;
    }

    details.table summary .small {
        display: block;
        margin-left: 1rem;
    }

    .pk {
        text-decoration: underline;
    }

    sup {
        color: var(--subtle);
        font-size: 0.65rem;
    }

    code,
    pre,
    textarea {
        font-family: "JetBrains Mono", "Fira Code", Consolas, monospace;
    }

    code {
        color: var(--gold);
    }

    .vocab td {
        vertical-align: top;
        font-size: 0.85rem;
    }

    .work {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        min-width: 0;
    }

    .intro {
        margin: 0;
        color: var(--subtle);
    }

    .task p {
        margin: 0.25rem 0 0;
    }

    .symbols {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3rem;
    }

    .symbols button {
        min-width: 2.2rem;
        padding: 0.25rem 0.5rem;
        font-size: 1.05rem;
    }

    textarea {
        width: 100%;
        box-sizing: border-box;
        font-size: 0.95rem;
        line-height: 1.45;
        color: var(--text);
        background-color: var(--base);
        border: 1px solid var(--highlight-high);
        border-radius: 0.4rem;
        padding: 0.75rem;
        resize: vertical;
        tab-size: 4;
    }

    textarea:focus {
        outline: none;
        border-color: var(--iris);
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
    }

    .spacer {
        flex: 1;
    }

    .hint {
        position: relative;
    }

    .hint summary {
        color: var(--rose);
        padding: 0.45rem 0.4rem;
    }

    .hint p {
        position: absolute;
        right: 0;
        z-index: 2;
        width: min(22rem, 80vw);
        margin: 0.25rem 0 0;
        padding: 0.75rem;
        background-color: var(--overlay);
        border: 1px solid var(--highlight-high);
        border-radius: 0.4rem;
    }

    .verdict {
        margin: 0 0 0.75rem;
        font-weight: bold;
        color: var(--love);
    }

    .verdict.ok {
        color: var(--foam);
    }

    .error {
        color: var(--love);
        white-space: pre-wrap;
        margin: 0;
    }

    pre.code {
        background-color: var(--base);
        padding: 0.75rem;
        border-radius: 0.4rem;
        overflow-x: auto;
        margin: 0.5rem 0;
    }

    .scroll {
        overflow-x: auto;
        max-height: 28rem;
        overflow-y: auto;
    }

    table {
        border-collapse: collapse;
        font-size: 0.9rem;
    }

    th,
    td {
        border: 1px solid var(--highlight-med);
        padding: 0.3rem 0.6rem;
        text-align: left;
        white-space: nowrap;
    }

    .vocab td {
        white-space: normal;
    }

    th {
        background-color: var(--overlay);
        color: var(--foam);
        position: sticky;
        top: 0;
    }

    td.null {
        color: var(--muted);
        font-style: italic;
    }

    .checks {
        list-style: none;
        padding: 0;
        margin: 0.5rem 0 0;
    }

    .checks li {
        color: var(--love);
    }

    .checks li.ok {
        color: var(--foam);
    }

    .help table {
        margin-top: 0.5rem;
    }

    .help td {
        white-space: normal;
        vertical-align: top;
    }
</style>
