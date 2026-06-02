<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { pb, currentUser } from '$lib/pocketbase';
	import SimpleLoader from '$lib/Loaders/SimpleLoader.svelte';

	type DifficultyKey = 'easy' | 'medium' | 'hard' | 'difficult';

	type DifficultyOption = {
		key: DifficultyKey;
		label: string;
		description: string;
		points: number;
		tokens: number;
		timerMinutes: number;
		image: string;
		accent: string;
		border: string;
		ring: string;
		badge: string;
	};

	const difficulties: DifficultyOption[] = [
		{
			key: 'easy',
			label: 'Easy',
			description: 'Warm up with fundamentals',
			points: 250,
			tokens: 10,
			timerMinutes: 5,
			image: '/assets/Difficulty/easy.jpeg',
			accent: 'from-emerald-600/25 to-emerald-900/10',
			border: 'border-emerald-500/30 hover:border-emerald-400',
			ring: 'ring-emerald-500/40',
			badge: 'bg-emerald-500/15 text-emerald-300'
		},
		{
			key: 'medium',
			label: 'Medium',
			description: 'Balanced logic and pace',
			points: 500,
			tokens: 20,
			timerMinutes: 10,
			image: '/assets/Difficulty/medium.jpeg',
			accent: 'from-sky-600/25 to-sky-900/10',
			border: 'border-sky-500/30 hover:border-sky-400',
			ring: 'ring-sky-500/40',
			badge: 'bg-sky-500/15 text-sky-300'
		},
		{
			key: 'hard',
			label: 'Hard',
			description: 'Fewer hints, tighter thinking',
			points: 750,
			tokens: 30,
			timerMinutes: 30,
			image: '/assets/Difficulty/hard.jpeg',
			accent: 'from-amber-600/25 to-amber-900/10',
			border: 'border-amber-500/30 hover:border-amber-400',
			ring: 'ring-amber-500/40',
			badge: 'bg-amber-500/15 text-amber-300'
		},
		{
			key: 'difficult',
			label: 'Very Hard',
			description: 'Maximum challenge, top rewards',
			points: 1000,
			tokens: 40,
			timerMinutes: 60,
			image: '/assets/Difficulty/veryhard.jpeg',
			accent: 'from-red-600/25 to-red-900/10',
			border: 'border-red-500/30 hover:border-red-400',
			ring: 'ring-red-500/40',
			badge: 'bg-red-500/15 text-red-300'
		}
	];

	let score = 0;
	let token = 0;
	let loading = true;
	let starting = false;
	let selected: DifficultyKey = 'easy';

	let pools: Record<DifficultyKey, string[]> = {
		easy: [],
		medium: [],
		hard: [],
		difficult: []
	};

	$: selectedOption = difficulties.find((d) => d.key === selected) ?? difficulties[0];
	$: pool = pools[selected] ?? [];
	$: canStart = pool.length > 0 && !starting;

	function pickRandom(ids: string[]): string | null {
		if (ids.length === 0) return null;
		return ids[Math.floor(Math.random() * ids.length)];
	}

	async function getUserData() {
		const record = await pb.collection('data').getFirstListItem(`user = "${$currentUser.id}"`);
		score = record.score ?? 0;
		token = record.token ?? 0;
	}

	async function loadQuestions() {
		const next: Record<DifficultyKey, string[]> = {
			easy: [],
			medium: [],
			hard: [],
			difficult: []
		};

		const records = await pb.collection('questions').getFullList({ sort: '-created' });

		for (const row of records) {
			const d = row.difficulty as DifficultyKey;
			if (d in next) next[d].push(row.id);
		}

		pools = next;

		// If current selection has no questions, pick first tier that does
		if ((pools[selected]?.length ?? 0) === 0) {
			const fallback = difficulties.find((d) => pools[d.key].length > 0);
			if (fallback) selected = fallback.key;
		}
	}

	async function startChallenge() {
		const id = pickRandom(pool);
		if (!id) return;
		starting = true;
		await goto(`/editor/${id}`);
		starting = false;
	}

	function countFor(key: DifficultyKey): number {
		return pools[key]?.length ?? 0;
	}

	onMount(async () => {
		try {
			await Promise.all([getUserData(), loadQuestions()]);
		} finally {
			loading = false;
		}
	});
</script>

<div class="challenges-page relative min-h-screen overflow-x-hidden pb-16 text-white">
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(220,38,38,0.18),transparent)]"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-red-600/10 blur-3xl"
		aria-hidden="true"
	></div>

	<div class="relative mx-auto max-w-6xl px-6 pt-8">
		{#if loading}
			<div class="flex min-h-[60vh] items-center justify-center">
				<SimpleLoader />
			</div>
		{:else}
			<header class="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<p class="text-sm font-medium uppercase tracking-widest text-red-400/90">Practice</p>
					<h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
						<span class="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
							Challenges
						</span>
					</h1>
					<p class="mt-2 max-w-lg text-sm text-zinc-400">
						Pick a difficulty, get a random problem, and earn score and tokens in the editor.
					</p>
				</div>

				<div class="flex gap-3">
					<div class="stat-pill">
						<p class="stat-label">Score</p>
						<p class="stat-value">{score}</p>
					</div>
					<div class="stat-pill">
						<p class="stat-label">Tokens</p>
						<p class="stat-value">{token}</p>
					</div>
				</div>
			</header>

			<div class="grid gap-8 lg:grid-cols-5">
				<!-- Difficulty picker -->
				<div class="space-y-3 lg:col-span-2">
					<h2 class="text-sm font-semibold uppercase tracking-wider text-zinc-500">
						Difficulty
					</h2>
					<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
						{#each difficulties as tier}
							<button
								type="button"
								disabled={countFor(tier.key) === 0}
								on:click={() => (selected = tier.key)}
								class="difficulty-btn group relative overflow-hidden rounded-2xl border p-4 text-left transition duration-200
									{selected === tier.key
									? `${tier.border} bg-zinc-900/80 ring-2 ${tier.ring}`
									: 'border-white/10 bg-zinc-900/50 hover:border-white/20 hover:bg-zinc-900/70'}
									{countFor(tier.key) === 0 ? 'cursor-not-allowed opacity-45' : ''}"
							>
								<div
									class="pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition group-hover:opacity-100 {tier.accent}
									{selected === tier.key ? 'opacity-100' : ''}"
								></div>
								<div class="relative flex items-start justify-between gap-3">
									<div>
										<div class="flex items-center gap-2">
											<span class="font-semibold text-white">{tier.label}</span>
											<span class="rounded-md px-2 py-0.5 text-xs font-medium {tier.badge}">
												+{tier.points} pts
											</span>
										</div>
										<p class="mt-1 text-xs text-zinc-400">{tier.description}</p>
										<p class="mt-2 text-xs text-zinc-500">
											{tier.timerMinutes} min timer · ~{tier.tokens} tokens
										</p>
									</div>
									<span
										class="shrink-0 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-xs font-medium tabular-nums text-zinc-300"
									>
										{countFor(tier.key) === 0 ? '—' : countFor(tier.key)}
									</span>
								</div>
							</button>
						{/each}
					</div>
				</div>

				<!-- Preview + CTA -->
				<div class="lg:col-span-3">
					<div
						class="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 backdrop-blur-md"
					>
						<div class="relative aspect-[16/9] w-full overflow-hidden bg-black/40 sm:aspect-[2/1]">
							<img
								src={selectedOption.image}
								alt="{selectedOption.label} difficulty preview"
								class="h-full w-full object-cover transition duration-500"
							/>
							<div
								class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent"
							></div>
							<div class="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
								<span
									class="inline-block rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-wider {selectedOption.badge}"
								>
									{selectedOption.label}
								</span>
								<h3 class="mt-2 text-xl font-bold text-white sm:text-2xl">
									Ready when you are
								</h3>
								<p class="mt-1 text-sm text-zinc-300">
									{#if pool.length > 0}
										We'll pick 1 of {pool.length} problem{pool.length === 1 ? '' : 's'} at this level.
									{:else}
										No problems available at this level yet. Try another difficulty.
									{/if}
								</p>
							</div>
						</div>

						<div class="border-t border-white/10 p-5 sm:p-6">
							<dl class="mb-6 grid grid-cols-3 gap-4 text-center sm:gap-6">
								<div>
									<dt class="text-xs font-medium uppercase tracking-wider text-zinc-500">
										Reward
									</dt>
									<dd class="mt-1 text-lg font-bold tabular-nums text-white">
										{selectedOption.points}
									</dd>
								</div>
								<div>
									<dt class="text-xs font-medium uppercase tracking-wider text-zinc-500">
										Tokens
									</dt>
									<dd class="mt-1 text-lg font-bold tabular-nums text-white">
										~{selectedOption.tokens}
									</dd>
								</div>
								<div>
									<dt class="text-xs font-medium uppercase tracking-wider text-zinc-500">
										Timer
									</dt>
									<dd class="mt-1 text-lg font-bold tabular-nums text-white">
										{selectedOption.timerMinutes}m
									</dd>
								</div>
							</dl>

							<button
								type="button"
								disabled={!canStart}
								on:click={startChallenge}
								class="w-full rounded-xl bg-red-600 px-4 py-3.5 text-sm font-semibold text-white transition
									hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50
									disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
							>
								{#if starting}
									Starting…
								{:else if canStart}
									Start random challenge
								{:else}
									No problems at this level
								{/if}
							</button>

							<p class="mt-3 text-center text-xs text-zinc-500">
								Opens the code editor · Pass all tests to earn rewards
							</p>
						</div>
					</div>

					<ul class="mt-6 space-y-2 text-sm text-zinc-500">
						<li class="flex gap-2">
							<span class="text-red-400/80">·</span>
							Higher difficulties mean longer timers and bigger score payouts.
						</li>
						<li class="flex gap-2">
							<span class="text-red-400/80">·</span>
							Each start assigns a new random question from the pool.
						</li>
					</ul>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.challenges-page :global(section) {
		height: auto;
		scroll-snap-align: none;
		scroll-snap-stop: normal;
	}

	.stat-pill {
		@apply min-w-[5.5rem] rounded-2xl border border-white/10 bg-zinc-900/50 px-4 py-3 backdrop-blur-md;
	}

	.stat-label {
		@apply text-xs font-medium uppercase tracking-wider text-zinc-500;
	}

	.stat-value {
		@apply mt-0.5 text-xl font-bold tabular-nums text-white;
	}

	.difficulty-btn:focus-visible {
		@apply outline-none ring-2 ring-red-500/50 ring-offset-2 ring-offset-black;
	}
</style>
