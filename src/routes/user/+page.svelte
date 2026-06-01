<script lang="ts">
	// @ts-nocheck
	import FaSearch from 'svelte-icons/fa/FaSearch.svelte';
	import MdSort from 'svelte-icons/md/MdSort.svelte';
	import { pb } from '$lib/pocketbase';
	import UserCard from '$lib/User/UserCard.svelte';
	import SimpleLoader from '$lib/Loaders/SimpleLoader.svelte';
	import { onMount } from 'svelte';

	type UserRow = {
		avatar: string;
		userid: string;
		batch: string;
		username: string;
		pronouns: string;
		jdate: string;
		score: number;
	};

	let allUsers: UserRow[] = [];
	let loading = true;
	let userInput = '';
	let batchFilter = 'ALL';
	let sortBy: 'score' | 'name' = 'score';

	const bOptions = [
		'ALL',
		'2020 INT MCA',
		'2021 INT MCA',
		'2022 BCA DS',
		'2022 BCA',
		'2022 INT MCA',
		'2023 MCA',
		'2023 BCA DS',
		'2023 BCA',
		'2023 INT MCA',
		'2024 MCA',
		'2024 BCA'
	];

	$: displayedUsers = (() => {
		let list = [...allUsers];

		if (batchFilter !== 'ALL') {
			list = list.filter((u) => u.batch === batchFilter);
		}

		const q = userInput.trim().toLowerCase();
		if (q) {
			list = list.filter((u) => u.username?.toLowerCase().includes(q));
		}

		if (sortBy === 'name') {
			list.sort((a, b) => a.username.localeCompare(b.username));
		} else {
			list.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
		}

		return list;
	})();

	async function getAllUsers() {
		const records = await pb.collection('data').getFullList({
			expand: 'user',
			sort: '-score'
		});

		allUsers = records
			.filter((element) => element.expand?.user)
			.map((element) => ({
				avatar: element.expand.user.avatar,
				userid: element.expand.user.id,
				batch: element.expand.user.batch,
				username: element.expand.user.username,
				pronouns: element.expand.user.pronouns,
				jdate: element.expand.user.created,
				score: element.score ?? 0
			}));
	}

	function toggleSort() {
		sortBy = sortBy === 'score' ? 'name' : 'score';
	}

	onMount(async () => {
		try {
			await getAllUsers();
		} finally {
			loading = false;
		}
	});
</script>

<div class="users-page relative min-h-screen overflow-x-hidden pb-16 text-white">
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(220,38,38,0.18),transparent)]"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute right-0 top-1/4 h-80 w-80 rounded-full bg-red-600/10 blur-3xl"
		aria-hidden="true"
	></div>

	<div class="relative mx-auto max-w-6xl px-6 pt-8">
		<header class="mb-8">
			<p class="text-sm font-medium uppercase tracking-widest text-red-400/90">Directory</p>
			<h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
				<span class="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
					Users
				</span>
			</h1>
			<p class="mt-2 text-sm text-zinc-400">
				Browse members, filter by batch, and search by username.
			</p>
		</header>

		{#if loading}
			<div class="flex min-h-[40vh] items-center justify-center">
				<SimpleLoader />
			</div>
		{:else}
			<!-- Toolbar -->
			<div
				class="mb-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/50 p-4 backdrop-blur-md sm:flex-row sm:items-center"
			>
				<div class="relative min-w-0 flex-1">
					<span
						class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500"
					>
						<FaSearch />
					</span>
					<input
						class="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-white outline-none transition placeholder:text-zinc-600 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/30"
						placeholder="Search by username…"
						type="search"
						bind:value={userInput}
						autocomplete="off"
					/>
				</div>

				<div class="flex shrink-0 flex-wrap items-center gap-2">
					<label class="sr-only" for="batch-filter">Filter by batch</label>
					<select
						id="batch-filter"
						class="rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-red-500/40 focus:ring-1 focus:ring-red-500/30"
						bind:value={batchFilter}
					>
						{#each bOptions as value}
							<option {value}>{value === 'ALL' ? 'All batches' : value}</option>
						{/each}
					</select>

					<button
						type="button"
						class="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-800/80 px-3 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-white"
						on:click={toggleSort}
						title={sortBy === 'score' ? 'Sorted by score' : 'Sorted A–Z'}
					>
						<span class="h-5 w-5"><MdSort /></span>
						{sortBy === 'score' ? 'By score' : 'A–Z'}
					</button>
				</div>
			</div>

			<p class="mb-4 text-sm text-zinc-500">
				{displayedUsers.length} user{displayedUsers.length === 1 ? '' : 's'}
				{#if batchFilter !== 'ALL'}
					<span class="text-zinc-600">·</span>
					<span class="text-zinc-400">{batchFilter}</span>
				{/if}
			</p>

			{#if displayedUsers.length === 0}
				<div
					class="rounded-2xl border border-white/10 bg-zinc-900/50 py-16 text-center backdrop-blur-md"
				>
					<p class="font-medium text-zinc-300">No users found</p>
					<p class="mt-1 text-sm text-zinc-500">Try a different search or batch filter.</p>
				</div>
			{:else}
				<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each displayedUsers as user (user.userid)}
						<UserCard
							avatar={user.avatar}
							username={user.username}
							userid={user.userid}
							batch={user.batch}
							created={user.jdate}
							pronouns={user.pronouns}
							score={user.score}
						/>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
</div>

<style>
	.users-page :global(section) {
		height: auto;
		scroll-snap-align: none;
		scroll-snap-stop: normal;
	}
</style>
