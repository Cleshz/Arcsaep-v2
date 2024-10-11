<script>
	import NavBar from '$lib/Navbar/NavBar.svelte';
	import '../app.css';
	export let data;
	import { currentUser } from '$lib/pocketbase';
	import { onMount } from 'svelte';

	onMount(() => {
		if (!$currentUser && data.url != '/login') {
			window.location.href = '/login';
		}
	});
</script>

{#if data.url == '/' || data.url == '/login'}
	<slot></slot>
{:else}
	<NavBar urlParams={data.url} />
	<div class="ml-24"><slot /></div>
{/if}
