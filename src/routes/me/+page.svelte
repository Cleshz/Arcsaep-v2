<script lang="ts">
	import Profile from '$lib/User/Profile.svelte';
	import Security from '$lib/User/Security.svelte';

	let active = 0;

	const tabs = [
		{ id: 0, label: 'Profile', breadcrumb: 'Profile' },
		{ id: 1, label: 'Security', breadcrumb: 'Security' }
	];

	$: currentTab = tabs.find((t) => t.id === active)?.breadcrumb ?? 'Profile';
</script>

<div class="me-page relative min-h-screen overflow-x-hidden pb-16 text-white">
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
			<p class="text-sm font-medium uppercase tracking-widest text-red-400/90">Account</p>
			<h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
				<span class="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
					Settings
				</span>
			</h1>
			<p class="mt-2 text-sm text-zinc-400">
				User settings <span class="text-zinc-600">›</span>
				<span class="text-zinc-300">{currentTab}</span>
			</p>
		</header>

		<div class="flex flex-col gap-8 lg:flex-row lg:items-start">
			<nav
				class="flex shrink-0 gap-2 lg:w-48 lg:flex-col"
				aria-label="Settings sections"
			>
				{#each tabs as tab}
					<button
						type="button"
						on:click={() => (active = tab.id)}
						class="rounded-xl border px-4 py-3 text-left text-sm font-semibold transition duration-200
							{active === tab.id
							? 'border-red-500/40 bg-red-500/15 text-red-100 ring-1 ring-red-500/30'
							: 'border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/20 hover:bg-white/5 hover:text-white'}"
					>
						{tab.label}
					</button>
				{/each}
			</nav>

			<div
				class="min-w-0 flex-1 rounded-2xl border border-white/10 bg-zinc-900/50 p-6 backdrop-blur-md sm:p-8"
			>
				{#if active === 0}
					<Profile />
				{:else if active === 1}
					<Security />
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.me-page :global(section) {
		height: auto;
		scroll-snap-align: none;
		scroll-snap-stop: normal;
	}
</style>
