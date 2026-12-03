<script lang="ts">
    import Quiz from "$lib/mcq/Quiz.svelte";
    import { categories } from "$lib/inf230";
</script>

<Quiz title="INF230" {categories} />
