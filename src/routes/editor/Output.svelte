<script lang="ts">
    export let input:string="null";
    export let answer:string="null";
    export let output:string="null";
</script>

<div class="col-span-3 mx-3 mt-1 grid h-full gap-3 pb-2">
    <div class="h-full rounded-lg border p-4">
        <h1 class="font-bold">Input (stdin)</h1>
        <h1 class="overflow-auto whitespace-pre-wrap">{input}</h1>
    </div>
    <div class="h-full rounded-lg border p-4">
        <h1 class="font-bold text-green-400">Expected Output</h1>
        <h1 class="overflow-auto whitespace-pre-wrap">{answer}</h1>
    </div>
    <div class="h-full rounded-lg border p-4">
        <h1 class="font-bold">Your Output</h1>
        <h1 class="overflow-auto whitespace-pre-wrap">{output}</h1>
    </div>
</div>