<script lang="ts">
	export let icon;
	export let text = '';
</script>

{#if text == 'User'}
<div class="sidebar-icon group">
	<svelte:component this={icon} />

</div>
{:else}
	<div class="sidebar-icon group">
		<svelte:component this={icon} />
		<span class="sidebar-tooltip group-hover:scale-100">
			{text}
		</span>
	</div>
{/if}

<style>
	.sidebar-icon {
		@apply relative  mb-1 mt-1 flex  cursor-pointer 
    items-center justify-center rounded-3xl border-2 border-black 
    bg-red-800 p-2 text-white shadow-lg transition-all duration-100 
    ease-linear hover:rounded-xl hover:bg-red-800 hover:text-white 
    h-14 w-14;
	}
	.sidebar-tooltip {
		@apply absolute left-14 m-2 w-auto min-w-max origin-left scale-0 rounded-md 
    bg-gray-900 p-2 text-sm font-bold text-white shadow-md transition-all duration-150;
	}
</style>
