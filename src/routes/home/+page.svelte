<script lang="ts">
	import { onMount } from 'svelte';
	import { currentUser, pb, pbLink } from '$lib/pocketbase';
	import AdminCard from '$lib/User/AdminCard.svelte';
	import SimpleLoader from '$lib/Loaders/SimpleLoader.svelte';
	import { FEATURES } from '$lib/features';
	import { syncStreakForUser } from '$lib/streak';

	type LeaderEntry = {
		username: string;
		score: number;
		token: number;
		isYou: boolean;
	};

	let score = 0;
	let token = 0;
	let rank: number | null = null;
	let streak = 0;
	let loading = true;

	let leaderboard: LeaderEntry[] = [];
	let admins: typeof tableRecord = [];
	let tableRecord: any[] = [];

	const allQuickLinks = [
		{
			href: '/challenges',
			title: 'Challenges',
			desc: 'Solve problems and earn points',
			accent: 'from-red-600/20 to-red-900/10',
			border: 'border-red-500/30 hover:border-red-400',
			enabled: true
		},
		{
			href: '/editor',
			title: 'Editor',
			desc: 'Write and run code in-browser',
			accent: 'from-violet-600/20 to-violet-900/10',
			border: 'border-violet-500/30 hover:border-violet-400',
			enabled: true
		},
		{
			href: '/store',
			title: 'Store',
			desc: 'Redeem tokens for rewards',
			accent: 'from-amber-600/20 to-amber-900/10',
			border: 'border-amber-500/30 hover:border-amber-400',
			enabled: FEATURES.store
		},
		{
			href: '/events',
			title: 'Events',
			desc: 'Competitions and announcements',
			accent: 'from-sky-600/20 to-sky-900/10',
			border: 'border-sky-500/30 hover:border-sky-400',
			enabled: FEATURES.events
		},
		{
			href: '/chat',
			title: 'Chat',
			desc: 'Talk with the community',
			accent: 'from-emerald-600/20 to-emerald-900/10',
			border: 'border-emerald-500/30 hover:border-emerald-400',
			enabled: true
		},
		{
			href: '/analysis',
			title: 'Analysis',
			desc: 'Stats, batches, and trends',
			accent: 'from-fuchsia-600/20 to-fuchsia-900/10',
			border: 'border-fuchsia-500/30 hover:border-fuchsia-400',
			enabled: true,
			adminOnly: true
		}
	];

	$: quickLinks = allQuickLinks.filter(
		(link) => link.enabled && (!link.adminOnly || $currentUser?.isAdmin === true)
	);

	$: displayName = $currentUser?.username?.split('_').join(' ') ?? 'Coder';
	$: avatarUrl = $currentUser?.avatar
		? `${pbLink}/api/files/_pb_users_auth_/${$currentUser.id}/${$currentUser.avatar}`
		: `https://api.dicebear.com/8.x/identicon/svg?seed=${$currentUser?.username ?? 'arcsaep'}`;

	$: greeting = (() => {
		const h = new Date().getHours();
		if (h < 12) return 'Good morning';
		if (h < 17) return 'Good afternoon';
		return 'Good evening';
	})();

	async function createUserData() {
		if ($currentUser?.newUser === true) {
			await pb.collection('data').create({
				user: $currentUser.id,
				score: 0,
				token: 0,
				streak: 0
			});
			await pb.collection('users').update($currentUser.id, { newUser: false });
		}
	}

	async function getUserData() {
		const resultList = await pb.collection('data').getFullList({
			sort: '-score',
			expand: 'user'
		});

		tableRecord = resultList;

		leaderboard = resultList.slice(0, 6).map((row: any) => ({
			username: row.expand?.user?.username ?? 'Unknown',
			score: row.score ?? 0,
			token: row.token ?? 0,
			isYou: row.expand?.user?.username === $currentUser?.username
		}));

		const myIndex = resultList.findIndex(
			(row: any) => row.expand?.user?.id === $currentUser?.id
		);
		rank = myIndex >= 0 ? myIndex + 1 : null;

		streak = await syncStreakForUser(pb, $currentUser.id);

		const record = await pb.collection('data').getFirstListItem(`user = "${$currentUser.id}"`);
		score = record.score ?? 0;
		token = record.token ?? 0;

		admins = resultList.filter((row: any) => row.expand?.user?.isAdmin);
	}

	onMount(async () => {
		try {
			await createUserData();
			await getUserData();
		} finally {
			loading = false;
		}
	});

	function medalClass(index: number): string {
		if (index === 0) return 'text-amber-400';
		if (index === 1) return 'text-zinc-300';
		if (index === 2) return 'text-amber-700';
		return 'text-zinc-500';
	}
</script>

<div class="home relative min-h-screen overflow-x-hidden pb-16 text-white">
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(220,38,38,0.18),transparent)]"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute right-0 top-1/3 h-96 w-96 rounded-full bg-red-600/10 blur-3xl"
		aria-hidden="true"
	></div>

	<div class="relative mx-auto max-w-6xl px-6 pt-8">
		{#if loading}
			<div class="flex min-h-[60vh] items-center justify-center">
				<SimpleLoader />
			</div>
		{:else}
			<!-- Hero -->
			<header class="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
				<div class="flex items-center gap-5">
					<img
						src={avatarUrl}
						alt=""
						class="h-16 w-16 rounded-2xl border border-white/10 bg-zinc-900 object-cover shadow-lg ring-2 ring-red-500/20"
					/>
					<div>
						<p class="text-sm font-medium uppercase tracking-widest text-red-400/90">
							{greeting}
						</p>
						<h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
							<span class="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
								{displayName}
							</span>
						</h1>
						<p class="mt-1 max-w-md text-sm text-zinc-400">
							Compete, climb the ranks, and turn tokens into rewards.
						</p>
					</div>
				</div>
				<p class="font-mono text-xs text-zinc-500">
					{new Date().toLocaleDateString('en-GB', {
						weekday: 'long',
						day: 'numeric',
						month: 'long',
						year: 'numeric'
					})}
				</p>
			</header>

			<!-- Stats -->
			<div class="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
				<div class="stat-card">
					<p class="stat-label">Score</p>
					<p class="stat-value">{score}</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Tokens</p>
					<p class="stat-value">{token}</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Global rank</p>
					<p class="stat-value">{rank != null ? `#${rank}` : '—'}</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Streak</p>
					<p class="stat-value">{streak}<span class="text-lg text-zinc-500">d</span></p>
				</div>
			</div>

			<div class="grid gap-8 lg:grid-cols-5">
				<!-- Quick actions -->
				<div class="lg:col-span-3">
					<div class="mb-4 flex items-center justify-between">
						<h2 class="text-lg font-semibold text-white">Jump in</h2>
						<!-- <a
							href="/challenges"
							class="text-sm font-medium text-red-400 transition hover:text-red-300"
						>
							Start solving →
						</a> -->
					</div>
					<div class="grid gap-3 sm:grid-cols-2">
						{#each quickLinks as link}
							<a
								href={link.href}
								class="group relative overflow-hidden rounded-2xl border bg-zinc-900/60 p-5 backdrop-blur-sm transition duration-200 {link.border}"
							>
								<div
									class="pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition group-hover:opacity-100 {link.accent}"
								></div>
								<div class="relative">
									<h3 class="font-semibold text-white group-hover:text-red-50">
										{link.title}
									</h3>
									<p class="mt-1 text-sm text-zinc-400">{link.desc}</p>
								</div>
							</a>
						{/each}
					</div>
				</div>

				<!-- Leaderboard -->
				<div class="lg:col-span-2">
					<div
						class=" rounded-2xl border border-white/10 bg-zinc-900/50 p-5 backdrop-blur-md"
					>
						<div class="mb-4 flex items-center justify-between">
							<h2 class="text-lg font-semibold">Leaderboard</h2>
							{#if $currentUser?.isAdmin === true}
								<a
									href="/analysis"
									class="text-xs font-medium text-zinc-400 transition hover:text-white"
								>
									Full stats
								</a>
							{/if}
						</div>

						{#if leaderboard.length === 0}
							<p class="py-8 text-center text-sm text-zinc-500">No rankings yet.</p>
						{:else}
							<ul class="space-y-1">
								{#each leaderboard as entry, i}
									<li
										class="flex items-center gap-3 rounded-xl px-3 py-2.5 transition {entry.isYou
											? 'bg-red-500/15 ring-1 ring-red-500/30'
											: 'hover:bg-white/5'}"
									>
										<span
											class="w-6 shrink-0 text-center text-sm font-bold tabular-nums {medalClass(
												i
											)}"
										>
											{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
										</span>
										<span
											class="min-w-0 flex-1 truncate text-sm font-medium {entry.isYou
												? 'text-red-200'
												: 'text-zinc-200'}"
										>
											{entry.username.split('_').join(' ')}
											{#if entry.isYou}
												<span class="ml-1 text-xs text-red-400/80">(you)</span>
											{/if}
										</span>
										<span class="shrink-0 text-sm font-semibold tabular-nums text-zinc-300">
											{entry.score}
										</span>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				</div>
			</div>

			<!-- Team -->
			<!-- {#if admins.length > 0}
				<section class="mt-14">
					<h2 class="mb-6 text-lg font-semibold text-zinc-300">Team</h2>
					<div class="flex flex-wrap justify-center gap-8">
						{#each admins as user}
							<AdminCard
								userid={user.user}
								username={user.expand.user.username}
								avatar={user.expand.user.avatar}
								batch={user.expand.user.batch}
								linked={user.expand.user.linkedIn}
							/>
						{/each}
					</div>
				</section>
			{/if} -->
		{/if}
	</div>
</div>

<style>
	.home :global(section) {
		height: auto;
		scroll-snap-align: none;
		scroll-snap-stop: normal;
	}

	.stat-card {
		@apply rounded-2xl border border-white/10 bg-zinc-900/50 px-4 py-4 backdrop-blur-md;
	}

	.stat-label {
		@apply text-xs font-medium uppercase tracking-wider text-zinc-500;
	}

	.stat-value {
		@apply mt-1 text-2xl font-bold tabular-nums text-white;
	}
</style>
