<script lang="ts">
	import NavBar from './Navbar/NavBar.svelte';
	import SimpleLoader from '$lib/Loaders/SimpleLoader.svelte';
	import '../app.css';
	import { beforeNavigate, goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { pb } from '$lib/pocketbase';
	import { getAuthRedirect } from '$lib/auth';

	export let data;

	function authUser() {
		return pb.authStore.model;
	}

	/** PocketBase restores the session synchronously; check before first paint */
	let authReady =
		typeof window !== 'undefined' &&
		getAuthRedirect(window.location.pathname, pb.authStore.isValid, authUser()) === null;

	function isPathAllowed(pathname: string): boolean {
		return getAuthRedirect(pathname, pb.authStore.isValid, authUser()) === null;
	}

	function verifyAuth(pathname: string): void {
		const target = getAuthRedirect(pathname, pb.authStore.isValid, authUser());
		if (target && target !== pathname) {
			authReady = false;
			goto(target, { replaceState: true });
			return;
		}
		authReady = true;
	}

	$: verifyAuth($page.url.pathname);

	beforeNavigate(({ to, cancel }) => {
		authReady = false;
		if (!to) return;

		const target = getAuthRedirect(to.url.pathname, pb.authStore.isValid, authUser());
		if (target && target !== to.url.pathname) {
			cancel();
			goto(target, { replaceState: true });
		}
	});
</script>

{#if !authReady || !isPathAllowed($page.url.pathname)}
	<div class="flex min-h-screen items-center justify-center bg-black">
		<SimpleLoader />
	</div>
{:else if data.url === '/' || data.url === '/login'}
	<slot />
{:else}
	<NavBar />
	<main class="min-h-screen pl-[4.5rem]"><slot /></main>
{/if}
