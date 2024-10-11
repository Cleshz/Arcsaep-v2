<script>
	import NavBar from '$lib/Navbar/NavBar.svelte';
	import '../app.css';
	export let data;
</script>

<NavBar urlParams={data.url} />
<slot></slot>
