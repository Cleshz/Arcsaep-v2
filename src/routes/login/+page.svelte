<script lang="ts">
	import Particles, { particlesInit } from '@tsparticles/svelte';
	import { loadSlim } from '@tsparticles/slim';
	import Login from './Login.svelte';
	import SignUp from './SignUp.svelte';
	import { currentUser, pb } from '$lib/pocketbase';

	let isLogin = true;

	$: toggleLabel = isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in';

	const particlesConfig = {
		particles: {
			color: { value: '#ed1c1c' },
			links: { enable: true, color: '#ffffff66' },
			move: { enable: true },
			number: { value: 80 },
			opacity: { value: 0.85 }
		},
		interactivity: {
			events: {
				onClick: { enable: false },
				onHover: { enable: true, mode: 'repulse' }
			},
			modes: { repulse: { distance: 120 } }
		},
		fullScreen: { enable: false }
	};

	void particlesInit(async (engine) => {
		await loadSlim(engine);
	});
</script>

<div class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8">
	<Particles
		id="tsparticles"
		class="pointer-events-none fixed inset-0 -z-10 h-full w-full"
		options={particlesConfig}
	/>

	<div
		class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(220,38,38,0.2),transparent)]"
		aria-hidden="true"
	></div>

	{#if !$currentUser}
		<a
			href="/"
			class="absolute left-6 top-6 text-sm font-semibold text-zinc-400 transition hover:text-white"
		>
			← ARCSAEP
		</a>

		<div class="w-full max-w-md">
			{#if isLogin}
				<Login />
			{:else}
				<SignUp />
			{/if}

			<p class="mt-6 text-center text-sm text-zinc-500">
				<button
					type="button"
					class="font-medium text-zinc-300 underline-offset-4 transition hover:text-red-400 hover:underline"
					on:click={() => (isLogin = !isLogin)}
				>
					{toggleLabel}
				</button>
			</p>
		</div>
	{:else}
		<div
			class="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/80 p-8 text-center backdrop-blur-md"
		>
			<p class="mb-4 text-zinc-400">You're already signed in.</p>
			<div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
				<a
					href="/home"
					class="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500"
				>
					Go to home
				</a>
				<button
					type="button"
					class="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5"
					on:click={() => pb.authStore.clear()}
				>
					Log out
				</button>
			</div>
		</div>
	{/if}
</div>
