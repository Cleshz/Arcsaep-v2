<script lang="ts">
	//@ts-nocheck
	import { currentUser, pb, pbLink } from '$lib/pocketbase';
	import { onMount } from 'svelte';
	import SidebarIcon from './SidebarIcon.svelte';
	import { Popover, Button } from 'flowbite-svelte';
	import MdSettings from 'svelte-icons/md/MdSettings.svelte';
	import FaHome from 'svelte-icons/fa/FaHome.svelte';
	import FaRunning from 'svelte-icons/fa/FaRunning.svelte';
	import FaStoreAlt from 'svelte-icons/fa/FaStoreAlt.svelte';
	import FaMedkit from 'svelte-icons/fa/FaMedkit.svelte';
	import FaCalendarAlt from 'svelte-icons/fa/FaCalendarAlt.svelte';
	import FaUserCircle from 'svelte-icons/fa/FaUserCircle.svelte';
	import FaTrophy from 'svelte-icons/fa/FaTrophy.svelte';
	import FaUserCog from 'svelte-icons/fa/FaUserCog.svelte';
	import TiEye from 'svelte-icons/ti/TiEye.svelte';
	import FaSignOutAlt from 'svelte-icons/fa/FaSignOutAlt.svelte';
	import FaFacebookMessenger from 'svelte-icons/fa/FaFacebookMessenger.svelte';
	import { slide, fade } from 'svelte/transition';

	export let urlParams="";
	let placement: string = 'right';
	let multiplier: number = 1;
	let streak: number = 0;

	function signout() {
		pb.authStore.clear();
		window.location.href = '/login';
	}

	async function getStreak() {
		const record: any = await pb.collection('data').getList(1, 50, {
			filter: `user = "${$currentUser.id}"`
		});
		// console.log(record);
		if (record.items == 0) {
			console.log('Empty');
		} else {
			streak = record.items[0].streak;
			if (streak < 7) {
				multiplier = streak * 0.25 + 1;
			} else {
				multiplier = 2.5;
			}
		}
	}
	onMount(() => {
		getStreak();
	});

	let items = [
		{ href: '/home', icon: FaHome, text: 'Home' },
		{ href: '/challenges', icon: FaRunning, text: 'Challenges' },
		{ href: '/tournament', icon: FaTrophy, text: 'Tournament' },
		{ href: '/events', icon: FaCalendarAlt, text: 'Events' },
		{ href: '/store', icon: FaStoreAlt, text: 'Store' },
		{ href: '/chat', icon: FaFacebookMessenger, text: 'Chat' },
		{ href: '/help', icon: FaMedkit, text: 'Help' }
		// { href: '/analysis', icon: TiEye, text: 'Analysis' }
	];
</script>

<div
	class="bg-primary text-secondary fixed left-0 top-0 z-[1] m-0 flex h-screen w-20 flex-col shadow-lg"
>
	<div class="flex flex-col">
		{#each items as { href, icon, text }, index}
			<button type="button" class="flex w-full flex-row items-center">
				<div class={`mr-1 mt-1 h-12 w-1.5 ${href == urlParams ? 'bg-red-600' : ''}`}></div>
				<a {href} class="flex w-full items-center"><SidebarIcon {icon} {text} /></a>
			</button>
		{/each}
		<!-- {#if $currentUser.isAdmin}
			<button type="button" class="flex w-full flex-row items-center">
				<div class={`mr-2 mt-1 h-12 w-1.5 ${'/analysis' == urlParams ? 'bg-red-600' : ''}`}></div>
				<a href="/analysis" class="flex w-full items-center"
					><SidebarIcon icon={TiEye} text="Analysis" /></a
				>
			</button>
		{/if} -->
	</div>
	<div class="ml-2 flex h-screen flex-col items-center">
		<Button on:mouseenter={getStreak} id="user" class="absolute bottom-0 -ml-3"
			><SidebarIcon icon={FaUserCog} text="User" /></Button
		>
	</div>
</div>

<style>
	.userIcon {
		display: flex;
		justify-content: flex-start;
	}
	.iconText {
		@apply left-10 text-left text-xl font-bold text-white;
	}
</style>
