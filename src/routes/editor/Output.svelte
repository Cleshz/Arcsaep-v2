<script lang="ts">
	export let input = '';
	export let answer = '';
	export let output = '';
	export let passed: boolean | null = null;
</script>

<div class="grid h-full min-h-0 grid-cols-1 gap-2 lg:grid-cols-3">
	<div class="io-panel">
		<p class="io-label">Input (stdin)</p>
		<pre class="io-content">{input ?? '—'}</pre>
	</div>
	<div class="io-panel">
		<p class="io-label text-emerald-400/90">Expected output</p>
		<pre class="io-content">{answer ?? '—'}</pre>
	</div>
	<div class="io-panel" class:io-pass={passed === true} class:io-fail={passed === false}>
		<p class="io-label">
			Your output
			{#if passed === true}
				<span class="ml-2 text-emerald-400">✓</span>
			{:else if passed === false}
				<span class="ml-2 text-red-400">✗</span>
			{/if}
		</p>
		<pre class="io-content">{output ?? '—'}</pre>
	</div>
</div>

<style>
	.io-panel {
		@apply flex min-h-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950/60 p-3;
	}

	.io-pass {
		@apply border-emerald-500/40 ring-1 ring-emerald-500/20;
	}

	.io-fail {
		@apply border-red-500/40 ring-1 ring-red-500/20;
	}

	.io-label {
		@apply mb-2 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-zinc-500;
	}

	.io-content {
		@apply min-h-0 flex-1 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-200;
	}
</style>
