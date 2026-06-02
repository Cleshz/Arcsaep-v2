<script lang="ts">
	export let title = 'Editor';
	export let subtitle = '';
	export let running = false;
	export let backHref = '';

	export let onRun: () => void;
	export let onLanguageChange: (event: Event) => void;
</script>

<header
	class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-zinc-950/90 px-4 py-3 backdrop-blur-md"
>
	<div class="flex min-w-0 items-center gap-3">
		{#if backHref}
			<a
				href={backHref}
				class="shrink-0 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
			>
				← Back
			</a>
		{/if}
		<div class="min-w-0">
			<h1 class="truncate text-sm font-semibold text-white">{title}</h1>
			{#if subtitle}
				<p class="truncate text-xs text-zinc-500">{subtitle}</p>
			{/if}
		</div>
	</div>

	<div class="flex items-center gap-2">
		<slot name="extra" />
		Select Language:
		<select
			class="rounded-lg border border-white/10 bg-zinc-900 pl-4 appearance-none py-2 text-sm text-white outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/30"
			on:change={onLanguageChange}
			disabled={running}
		>
			<option value="py">Python</option>
			<option value="js">JavaScript</option>
			<option value="java">Java</option>
			<option value="c">C</option>
			<option value="c#">C#</option>
		</select>
		<button
			type="button"
			class="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
			on:click={onRun}
			disabled={running}
			title="Run code (Ctrl+S)"
		>
			{#if running}
				<span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
				Running…
			{:else}
				 Run
			{/if}
		</button>
	</div>
</header>
