<script lang="ts">
	import Particles, { particlesInit } from '@tsparticles/svelte';
	import { loadSlim } from '@tsparticles/slim';
	import Login from '$lib/Login/Login.svelte';
	import SignUp from '$lib/Login/SignUp.svelte';
	import { currentUser, pb } from '$lib/pocketbase';
	import { onMount } from 'svelte';

	let isLogin: boolean = true;
	export let buttonText: string = 'Sign Up!';

	function toggleLogin() {
		isLogin = !isLogin;
		if (isLogin == true) {
			buttonText = 'Sign Up!';
		} else {
			buttonText = 'Existing User?';
		}
	}

	let particlesUrl = 'http://foo.bar/particles.json'; // placeholder, replace it with a real url

	let particlesConfig = {
		particles: {
			color: {
				value: '#ed1c1cff'
			},
			links: {
				enable: true,
				color: '#ffffffff'
			},
			move: {
				enable: true
			},
			number: {
				value: 120
			},
			opacity: {
				value: 1
			}
			// size: {
			//   value: 4,
			// },
		},
		interactivity: {
			events: {
				onClick: {
					enable: false,
					mode: 'push'
				},
				onHover: {
					enable: true,
					mode: 'repulse'
				}
			},
			modes: {
				repulse: {
					distance: 150
				}
			}
		},
		fullScreen: {
			enable: false
		}
	};

	let onParticlesLoaded = (event: any) => {
		const particlesContainer = event.detail.particles;
	};

	void particlesInit(async (engine) => {
		await loadSlim(engine);
	});

	onMount(() => {
		if($currentUser!=''){
			window.location.href = "/home";
		}
	})
</script>

<body>
	<Particles
		id="tsparticles"
		class="fixed h-full w-full"
		options={particlesConfig}
		on:particlesLoaded={onParticlesLoaded}
	/>
	{#if !$currentUser}
		<div class="h-fit">
			{#if isLogin}
				<Login />
			{:else}
				<SignUp />
			{/if}
		</div>
		<div class="text-center">
			<button
				style="margin-top: 670px;"
				class="absolute inset-x-0 text-xl font-bold text-white transition-colors duration-300 hover:text-red-600"
				on:click={toggleLogin}>{buttonText}</button
			>
		</div>
	{:else}
		<div class="flex h-screen w-screen">
			<div
				class="absolute left-0 right-0 m-auto my-72 h-fit w-96 rounded-xl bg-slate-950 py-16 text-center font-bold text-white"
			>
				<button class=" bg-slate-950 text-white text-2xl" on:click={() => pb.authStore.clear()}
					>Logout!</button
				>
			</div>
		</div>
	{/if}
</body>
