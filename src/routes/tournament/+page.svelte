<script lang="ts">
	import Header from '../Navbar/Header.svelte';
	let timer: string = new Date().toLocaleTimeString();
	import { onMount } from 'svelte';

	let countdownDate: Date = new Date('2024-11-17T23:59:59');
	let days: number;
	let hours: number;
	let minutes: number;
	let seconds: number;
	let status: string;

	function updateCountdown() {
		const now = new Date().getTime();
		const distance = countdownDate.getTime() - now;

		if (distance > 0) {
			days = Math.floor(distance / (1000 * 60 * 60 * 24));
			hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
			minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
			seconds = Math.floor((distance % (1000 * 60)) / 1000);
			status = 'Ongoing';
		} else {
			days = 0;
			hours = 0;
			minutes = 0;
			seconds = 0;
			status = 'Ended';
		}
	}

	onMount(() => {
		const interval = setInterval(updateCountdown, 1000);
		return () => clearInterval(interval);
	});
</script>

<Header name="Tournaments" />
<!-- currently running -->
<div class="m-12 mb-2 mt-10 rounded-md text-3xl font-bold">
	<h1
		class="fontcard rounded-md bg-gradient-to-r from-purple-950 via-purple-800 to-purple-600 px-6 py-6"
	>
		Currently Running:
	</h1>
</div>

<div class="m-12 mt-4 h-96 rounded-lg border-2 border-neutral-700">
	<div
		class="  z-[2] mt-0 h-16 rounded-t-md border-2 border-yellow-400 bg-gradient-to-r from-blue-900 via-blue-600 to-blue-400
                px-6 py-3 text-3xl font-bold"
	>
		Rakathon
		{#if status == 'Ended'}
			<span class="no_time float-right text-3xl">Ended</span>
		{:else}
			<span class="enough_time float-right animate-pulse text-2xl">
        {#if seconds==undefined}
        <div class="flex flex-row gap-2 mt-3">
          <div class="w-4 h-4 rounded-full bg-blue-700 animate-bounce"></div>
          <div class="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.3s]"></div>
          <div class="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.5s]"></div>
        </div>
        {:else}
				{days}d {hours}h {minutes}m {seconds}s
        {/if}
      </span>
		{/if}
	</div>

	<div class="flex flex-row">
		<div class=" image-tourny h-80 w-0 rounded-b-lg border-r-0"></div>
		<div class=" m-20 mt-8 w-96 text-lg">
			Rakathon is a hackathon where tech enthusiasts collaborate to create innovative solutions,
			with mentorship, networking, and prizes enhancing the experience.
			<br />
			<button
				class="magic1 mb-5 mt-10 rounded-xl border border-gray-800 px-20 py-1 text-center font-bold transition-colors duration-300"
			>
				Register!
			</button>
		</div>
	</div>
</div>

<div class="m-12 mb-2 mt-10 rounded-md text-3xl font-bold">
	<h1
		class="fontcard rounded-md bg-gradient-to-r from-slate-700 via-slate-500 to-slate-400 px-6 py-6"
	>
		Upcoming :
	</h1>
</div>

<div class="text m-4 flex flex-row items-center text-center text-3xl">
	<div class=" fontcard3 m-12 mt-4 h-96 w-96 rounded-lg border-2 border-neutral-700 py-40">
		Comming soon...
	</div>
	<div class=" fontcard3 m-12 mt-4 h-96 w-96 rounded-lg border-2 border-neutral-700 py-40">
		Comming soon...
	</div>
</div>

<style>
	.fontcard {
		color: rgb(0, 0, 0);
		-webkit-text-fill-color: hwb(279 68% 7% / 0.969);
		-webkit-text-stroke-width: 1px;
	}

	.fontcard3 {
		color: rgb(0, 0, 0);
		-webkit-text-fill-color: hwb(304 41% 4% / 0.969);
		-webkit-text-stroke-width: 1px;
	}
	.enough_time {
		color: rgb(0, 255, 4);
		-webkit-text-fill-color: rgb(255, 255, 255);
		-webkit-text-stroke-width: 1px;
	}
	.no_time {
		color: rgb(255, 0, 0);
		-webkit-text-fill-color: rgb(107, 17, 17);
		-webkit-text-stroke-width: 1px;
	}

	.image-tourny {
		background-image: url('/assets/Banners/Banner1.png');
		background-size: contain;
		background-repeat: no-repeat;
		width: 100%;
	}
	.magic1:hover {
		background-color: #6d00a7;
	}
</style>
