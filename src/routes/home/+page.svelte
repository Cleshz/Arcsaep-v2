<script lang="ts">
	import Carousel from './Carousels/Carousel.svelte';
	import { currentUser, pb } from '$lib/pocketbase';
	import { onMount } from 'svelte';

	import ChallengesText from './HomeText/ChallengesText.svelte';
	import HelpText from './HomeText/HelpText.svelte';
	import StoreText from './HomeText/StoreText.svelte';
	import TournamentText from './HomeText/TournamentText.svelte';
	import Leaderboard from './HomeText/Leaderboard.svelte';
	import AdminCard from '$lib/User/AdminCard.svelte';
	import ThreeDCarousel from './Carousels/ThreeDCarousel.svelte';
	import Header from '../Navbar/Header.svelte';
	import SimpleLoader from '$lib/Loaders/SimpleLoader.svelte';

	let score = '0';
	let token = '0';

	let leaderboard: any[] = [];
	let tableRecord: any[] = [];

	let active = 1;

	async function getUserData() {
		const resultList = await pb.collection('data').getList(1, 10, {
    		sort: '-score',
			expand: 'user'
		});
		tableRecord=resultList.items;
		leaderboard = tableRecord.map((element: any) => ({
			username: element.expand?.user?.username,
			score: element.score,
			token: element.token
		}));
		const record = await pb.collection('data').getFirstListItem(`user = "${$currentUser.id}"`);
		score = record['score'];
		token = record['token'];
			// 	try {
	// 		let flag = 0;
	// 		fullLeaderboard.forEach((element) => {
	// 			if (element.username == $currentUser.username) {
	// 				flag = 1;
	// 				score = element.score;
	// 				token = element.token;
	// 			}
	// 		});
	// 		if (flag == 0) {
	// 			const data = {
	// 				user: $currentUser.id,
	// 				score,
	// 				token
	// 			};
	// 			const newRecord = await pb.collection('data').create(data);
	// 		}
	// 	} catch (error) {
	// 		// console.error("Error in getUserData:", error);
	// 	}
	}

	async function createUserData() {
		console.log($currentUser.newUser)
		if($currentUser.newUser==true){
			const data1 = {
				user: $currentUser.id,
				score,
				token
			};
			const newRecord = await pb.collection('data').create(data1);
			const data2 = {
				newUser: false
			}
			const record = await pb.collection('users').update($currentUser.id, data2);
		}
	}

	onMount(async () => {
		createUserData();//checks if its a new user and adds userdata
		getUserData();
	});
</script>

<section>
	<div>
		<p class="text-xs">&nbsp;</p>
	</div>
	<div class="-mt-4">
		<Header name="ARCSAEP" />
	</div>

	<div class="z-[999] mb-8 mt-2 border-black">
		<Carousel />
	</div>

	<main class="flex flex-row items-center justify-between">
		<div
			class="center mr-2 mt-0 min-w-40 self-start rounded-xl bg-gray-500 bg-opacity-30 px-2.5 py-2
          pl-6 font-bold text-secondary shadow-md backdrop-blur-md"
		>
			<h5>Score: {score}</h5>
			<h5>Token: {token}</h5>
		</div>

		<div class="mt-5 text-white">
			<div class="text-base font-bold text-gray-100 2xl:text-lg">
				<h1 class=" text-xl">&gt; Welcome to ARCSAEP</h1>
				<br /><br />
				Unleash your coding skills and rise to the top!
				<br /><br />
				Welcome to ARCSAEP, your premier destination for thrilling coding competitions that push your<br
				/>
				problem - solving abilities to the limit. Join our vibrant community of coders to compete in
				<br />
				tournaments and collaborate on solving complex problems. With each challenge you conquer, earn
				<br />
				points to elevate your rank on our leaderboard and collect tokens redeemable for exciting rewards
				<br />
				in our shop. Experience the thrill of competition, enhance your coding proficiency, and reap
				the <br />
				rewards with exclusive prizes and gifts. Start your journey to becoming a coding master today!<br
				/>
			</div>
		</div>
		<div
			class=" ml-5 mr-4 grid rounded-xl bg-gray-500 bg-opacity-30
           px-10 shadow-md backdrop-blur-md"
		>
			<h1 class="py-2 text-xl font-bold text-secondary">Leader Board</h1>
			<div class="h-80 w-40 space-y-2">
				{#if leaderboard.length != 0}
					{#each leaderboard as { username, score }, index}
						<div class="flex justify-between text-left text-sm font-bold">
							{#if username == $currentUser.username}
								<span class=" text-yellow-400"
									>{index + 1}. {username} (You): <span> </span>{score}</span
								>
							{:else}
								<span class="text-gray-300">{index + 1}. {username}: <span> </span>{score}</span>
							{/if}
						</div>
					{/each}
				{:else}
            <SimpleLoader/>
				{/if}
			</div>
		</div>
	</main>
</section>
<!-- <section>
	<video
      src="src\assets\bg_vid.mp4"
      autoplay
      muted
      loop
      class="fixed left-0 top-0 bottom-0 object-cover h-full w-full -z-10"
    ></video>
	<ThreeDCarousel />
</section> -->

<section>
	<div class="flex flex-row">
		<div class="flex flex-col gap-8 float-start mr-4">
        <h1 class="font-bold underline mt-4 text-2xl text-white">About</h1>
        <button
          on:click={() => (active = 1)}
          class={`aboutButton
          ${active === 1 ? "bg-gray-400 text-white " : "bg-gray-500"}`}
        >
          Challenges
        </button>
  
        <button
          on:click={() => (active = 2)}
          class={`aboutButton
          ${active === 2 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Tournaments
        </button>
  
        <button
          on:click={() => (active = 3)}
          class={`aboutButton
          ${active === 3 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Leaderboards
        </button>
  
        <button
          on:click={() => (active = 4)}
          class={`aboutButton
          ${active === 4 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Store
        </button>
  
        <button
          on:click={() => (active = 5)}
          class={`aboutButton
          ${active === 5 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Help
        </button>
      </div>
		<div class="duration-300">
			{#if active == 1}
				<ChallengesText />
			{:else if active == 2}
				<TournamentText />
			{:else if active == 3}
				<Leaderboard />
			{:else if active == 4}
				<StoreText />
			{:else if active == 5}
				<HelpText />
			{:else if active == 0}
				<div class="container ml-4 mt-12 text-white">
					<!-- <AdminCard /> -->
				</div>
			{/if}
		</div>
	</div>
</section>
<section>
	<div>
		<p class="text-xs">&nbsp;</p>
	</div>
	<div
		class="mr-4 rounded-md bg-gradient-to-r from-blue-600 via-indigo-400 to-violet-400 px-2 py-4 text-4xl"
	>
		Developers
	</div>
	<div class="my-6 flex flex-wrap justify-center gap-10">
		{#each tableRecord as user}
			{#if user.expand.user.isAdmin}
				<AdminCard
					userid={user.user}
					username={user.expand.user.username}
					avatar={user.expand.user.avatar}
					batch={user.expand.user.batch}
					linked={user.expand.user.linkedIn}
				/>
			{/if}
		{/each}
	</div>
</section>

<style>
	.aboutButton {
		@apply mx-0 flex h-20 w-60 items-center justify-center rounded-xl border-2 border-gray-500 bg-opacity-30 font-semibold text-white shadow-lg backdrop-blur-md transition-transform duration-200;
	}

</style>
