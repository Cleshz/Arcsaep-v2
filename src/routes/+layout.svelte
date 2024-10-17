<script>
	import NavBar from './Navbar/NavBar.svelte';
	import '../app.css';
	export let data;
	import { currentUser } from '$lib/pocketbase';
	import { onMount } from 'svelte';

	onMount(() => {
		if (!currentUser) {
			console.log("User not logged in, but not redirecting to /login");
		}
	});
</script>

{#if data.url == '/' || data.url == '/login'}
	<slot></slot>
{:else}
	<NavBar urlParams={data.url} />
	<div class="ml-24"><slot /></div>
{/if}
