<script lang="ts">
	// @ts-nocheck — svelte-icons lack type declarations
	import { currentUser, pb, pbLink } from '$lib/pocketbase';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import SidebarIcon from './SidebarIcon.svelte';
	import { Popover, Button } from 'flowbite-svelte';
	import { slide } from 'svelte/transition';
	import MdSettings from 'svelte-icons/md/MdSettings.svelte';
	import FaHome from 'svelte-icons/fa/FaHome.svelte';
	import FaRunning from 'svelte-icons/fa/FaRunning.svelte';
	import FaStoreAlt from 'svelte-icons/fa/FaStoreAlt.svelte';
	import FaCalendarAlt from 'svelte-icons/fa/FaCalendarAlt.svelte';
	import FaUserCog from 'svelte-icons/fa/FaUserCog.svelte';
	import TiEye from 'svelte-icons/ti/TiEye.svelte';
	import FaSignOutAlt from 'svelte-icons/fa/FaSignOutAlt.svelte';
	import FaFacebookMessenger from 'svelte-icons/fa/FaFacebookMessenger.svelte';
	import FaCode from 'svelte-icons/fa/FaCode.svelte';
	import { FEATURES } from '$lib/features';

	let multiplier = 1;
	let streak = 0;
	$: pathname = $page.url.pathname;

	function isActive(href: string): boolean {
		if (href === '/home') return pathname === '/home';
		return pathname === href || pathname.startsWith(href + '/');
	}

	$: avatarUrl = $currentUser?.avatar
		? `${pbLink}/api/files/_pb_users_auth_/${$currentUser.id}/${$currentUser.avatar}`
		: `https://api.dicebear.com/8.x/identicon/svg?seed=${$currentUser?.username ?? 'arcsaep'}`;

	$: displayName = $currentUser?.username?.split('_').join(' ') ?? 'User';

	function signout() {
		pb.authStore.clear();
		window.location.href = '/login';
	}

	async function getStreak() {
		try {
			const record = await pb.collection('data').getList(1, 1, {
				filter: `user = "${$currentUser.id}"`
			});
			if (record.items.length > 0) {
				streak = record.items[0].streak ?? 0;
				multiplier = streak < 7 ? streak * 0.25 + 1 : 2.5;
			}
		} catch {
			/* ignore */
		}
	}

	onMount(() => {
		getStreak();
	});

	const allNavItems = [
		{ href: '/home', icon: FaHome, text: 'Home', enabled: true },
		{ href: '/challenges', icon: FaRunning, text: 'Challenges', enabled: true },
		{ href: '/editor', icon: FaCode, text: 'Editor', enabled: true },
		{ href: '/events', icon: FaCalendarAlt, text: 'Events', enabled: FEATURES.events },
		{ href: '/store', icon: FaStoreAlt, text: 'Store', enabled: FEATURES.store },
		{ href: '/chat', icon: FaFacebookMessenger, text: 'Chat', enabled: true },
		{ href: '/analysis', icon: TiEye, text: 'Analysis', enabled: true, adminOnly: true }
	];

	$: items = allNavItems.filter(
		(item) => item.enabled && (!item.adminOnly || $currentUser?.isAdmin === true)
	);
</script>

<aside
	class="nav-shell fixed left-0 top-0 z-50 flex h-screen w-[4.5rem] flex-col border-r border-white/10 bg-zinc-950/95 backdrop-blur-xl"
	aria-label="Main navigation"
>
	<!-- Brand -->
	<a
		href="/home"
		class="mx-auto mt-5 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-red-900 text-sm font-bold text-white shadow-lg shadow-red-900/30 transition hover:scale-105"
		title="ARCSAEP Home"
	>
		A
	</a>

	<!-- Nav links -->
	<nav class="mt-6 flex flex-1 flex-col items-center gap-1 px-2">
		{#each items as { href, icon, text }}
			<a {href} class="block" aria-current={isActive(href) ? 'page' : undefined}>
				<SidebarIcon {icon} {text} active={isActive(href)} />
			</a>
		{/each}
	</nav>

	<!-- User menu -->
	<div class="mb-4 flex justify-center px-2">
		<Button
			id="nav-user"
			class="!rounded-xl !border !border-white/10 !bg-zinc-900/80 !p-0 !shadow-none hover:!bg-zinc-800"
			on:mouseenter={getStreak}
		>
			<img
				src={avatarUrl}
				alt=""
				class="h-10 w-10 rounded-xl object-cover ring-2 ring-red-500/20"
			/>
		</Button>

		<Popover
			triggeredBy="#nav-user"
			trigger="click"
			placement="right"
			class="!w-80 !rounded-2xl !border !border-white/10 !bg-zinc-900/95 !p-0 !shadow-2xl !shadow-black/50 backdrop-blur-xl"
			transition={slide}
		>
			<div class="p-4">
				<div class="mb-4 flex items-center gap-3 border-b border-white/10 pb-4">
					<img src={avatarUrl} alt="" class="h-11 w-11 rounded-xl object-cover ring-1 ring-white/10" />
					<div class="min-w-0">
						<p class="truncate text-sm font-semibold text-white">{displayName}</p>
						<p class="text-xs text-zinc-500">{$currentUser?.email ?? ''}</p>
					</div>
				</div>

				<div class="mb-4 grid grid-cols-2 gap-2">
					<div class="mini-stat">
						<p class="mini-stat-label">Streak</p>
						<p class="mini-stat-value">{streak}d</p>
					</div>
					<div class="mini-stat">
						<p class="mini-stat-label">Multiplier</p>
						<p class="mini-stat-value text-amber-400">{multiplier}x</p>
					</div>
				</div>

				<div class="flex flex-col gap-1">
					<a href="/user" class="menu-row">
						<span class="menu-icon"><FaUserCog /></span>
						<span>Community</span>
					</a>
					<a href="/me" class="menu-row">
						<span class="menu-icon"><MdSettings /></span>
						<span>Settings</span>
					</a>
					<button
						type="button"
						class="menu-row w-full text-left text-red-400/90 hover:!bg-red-500/10 hover:!text-red-300"
						on:click={signout}
					>
						<span class="menu-icon"><FaSignOutAlt /></span>
						<span>Log out</span>
					</button>
				</div>
			</div>
		</Popover>
	</div>
</aside>

<style>
	:global(.nav-shell button#nav-user) {
		background: transparent;
	}

	.mini-stat {
		@apply rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2;
	}

	.mini-stat-label {
		@apply text-[10px] font-medium uppercase tracking-wider text-zinc-500;
	}

	.mini-stat-value {
		@apply text-lg font-bold tabular-nums text-white;
	}

	.menu-row {
		@apply flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white;
	}

	.menu-icon {
		@apply flex h-4 w-4 shrink-0 items-center justify-center text-zinc-500;
	}

	.menu-icon :global(svg) {
		@apply h-4 w-4;
	}
</style>
