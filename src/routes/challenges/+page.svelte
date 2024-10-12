<script lang="ts">
	import { currentUser, pb } from '$lib/pocketbase';
	import { onMount } from 'svelte';
	import { Button } from 'flowbite-svelte';
	import Header from '../Navbar/Header.svelte';
	let score: number = 0;
	let token: number = 0;
	let link: string = '\\assets\\Difficulty\\easy.jpg';
	let info: string = '';
	let urlEasy: any = '';
	let urlNormal: string = '';
	let urlHard: string = '';
	let urlDifficult: string = '';
	let urlList: any[] = [];
	let count = 0;

	async function getUserData() {
		const record = await pb.collection('data').getFirstListItem(`user = "${$currentUser.id}"`);
		score = record['score'];
		token = record['token'];
		// console.log(record);
	}
	function getRandomString(arr: any) {
		const randomIndex = Math.floor(Math.random() * arr.length);
		return arr[randomIndex];
	}

	async function getContest() {
		const records = await pb.collection('contestPool').getFullList({
			sort: '-created'
		});

		records.forEach((element) => {
			const rec = element.easy;
			urlList.push(rec);
		});
		urlEasy = getRandomString(urlList);
	}

	onMount(async () => {
		getUserData();
		getContest();
	});
	// const interval=setInterval(function () {
	//   urlEasy = getRandomString(urlList);
	// }, 10000);
	// if(count==3)
	// {
	//   clearInterval(interval);
	// }
</script>

<Header name="Challenges" />
<div class="grid grid-cols-3 content-start gap-4">
	<div
		class="center mr-2 mt-6 w-40 self-start rounded-xl border-2 border-gray-500 bg-gray-500 bg-opacity-30 px-2.5 py-2
      pl-4 font-bold text-secondary shadow-md backdrop-blur-md"
	>
		<h5>Score: {score}</h5>
		<h5>Token: {token}</h5>
	</div>
	<h1
		class=" oswald mt-4 text-center text-4xl font-bold text-red-600 duration-200 hover:text-white"
	>
		Select Difficulty Level
	</h1>
</div>
<!-- <div class=" text-center text-white h-96  mx-auto"> -->

<img class="mx-auto mt-5 h-96 rounded-2xl shadow-lg shadow-gray-800" src={link} alt="Easy" />

<div id="info" class="mt-4 text-center text-white">{info}&nbsp;</div>
<div class="mr-5 grid grid-cols-4 content-end gap-0 p-5">
	<Button
		id="easy"
		on:click={() => (window.open(urlEasy, '_blank'), count++)}
		on:mouseenter={() => (
			(link = '\\assets\\Difficulty\\easy.jpg'),
			(info = 'Score:250'),
			(urlEasy = getRandomString(urlList))
		)}
	>
		<div class="itemCard">EASY</div>
	</Button>
	<Button
		id="normal"
		on:click={() => window.open(urlNormal, '_blank')}
		on:mouseenter={() => (
			(link = '\\assets\\Difficulty\\normal.jpg'), (info = 'Score:500')
		)}
	>
		<div class="itemCard">NORMAL</div>
	</Button>
	<Button
		id="hard"
		on:click={() => window.open(urlHard, '_blank')}
		on:mouseenter={() => ((link = '\\assets\\Difficulty\\hard.jpg'), (info = 'Score:750'))}
	>
		<div class="itemCard">HARD</div>
	</Button>
	<Button
		id="difficult"
		on:click={() => window.open(urlDifficult, '_blank')}
		on:mouseenter={() => (
			(link = '\\assets\\Difficulty\\difficult.jpg'), (info = 'Score:1000')
		)}
	>
		<div class="itemCard">DIFFICULT</div>
	</Button>
</div>

<style>
	@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@200..700&display=swap');
	.itemCard {
		@apply mx-6 flex h-12 min-w-72 items-center justify-center rounded-xl border-2 border-gray-500 bg-gray-500 bg-opacity-30 align-bottom font-semibold text-white shadow-lg backdrop-blur-md transition-transform duration-200 hover:scale-105 hover:shadow-white;
	}

	.oswald {
		font-family: 'Oswald', sans-serif;
		font-optical-sizing: auto;
		font-weight: 400;
		font-style: normal;
	}
</style>
