<script>
	import NavBar from '$lib/Navbar/NavBar.svelte';
	import '../app.css';
	export let data;
</script>

{#if data.url != '/'}
	<NavBar urlParams={data.url} />
	<div class="ml-24"><slot /></div>
{:else}
	<slot></slot>
{/if}
