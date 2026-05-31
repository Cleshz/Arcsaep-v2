<script lang="ts">
	// @ts-ignore svelte-icon component
	export let icon;
	export let text = '';
	export let active = false;
</script>

<div
	class="nav-icon group relative flex h-11 w-11 items-center justify-center rounded-xl transition duration-200
		{active
		? 'bg-red-500/15 text-red-300 ring-1 ring-red-500/40'
		: 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'}"
	title={text}
>
	<svelte:component this={icon} />

	{#if text}
		<span
			class="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-lg border border-white/10
				bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-100 opacity-0 shadow-xl
				transition duration-150 group-hover:opacity-100"
			role="tooltip"
		>
			{text}
		</span>
	{/if}
</div>

<style>
	.nav-icon :global(svg) {
		@apply h-5 w-5;
	}
</style>
