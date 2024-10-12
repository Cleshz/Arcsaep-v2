<script lang="ts">
	// @ts-nocheck
	import FaSearch from 'svelte-icons/fa/FaSearch.svelte';
	import FaUsers from 'svelte-icons/fa/FaUsers.svelte';
	import FaStore from 'svelte-icons/fa/FaStore.svelte';
	import GiStrongMan from 'svelte-icons/gi/GiStrongMan.svelte';
	import GiTwoCoins from 'svelte-icons/gi/GiTwoCoins.svelte';
	import MdAirplay from 'svelte-icons/md/MdAirplay.svelte';
	import MdEvent from 'svelte-icons/md/MdEvent.svelte';
	import GoQuestion from 'svelte-icons/go/GoQuestion.svelte';
	import GiTrophyCup from 'svelte-icons/gi/GiTrophyCup.svelte';
	import Header from '../Navbar/Header.svelte';
	let helpData: string = '';

	export const articles = [
		{ title: 'How are coding challenges evaluated and scored?', link: '#' },
		{ title: 'What programming languages can I use for challenges?', link: '#' },
		{ title: 'What are the rules for participating in tournaments?', link: '#' },
		{ title: 'What should I do if I encounter a bug or technical issue?', link: '#' },
		{
			title: 'What are the moderation policies for the chat, and how can I report violations?',
			link: '#'
		},
		{ title: 'What happens if I find a discrepancy in my points or tokens balance?', link: '#' },
		{ title: 'How often are points and tokens updated after completing a challenge?', link: '#' },
		{
			title: 'How do I track my order or redemption status?',
			link: '/help/page?S2A1'
		},
		{
			title: 'How can i recover my account after i accidently delete my account',
			link: '/help/page?S1A3'
		}
	];
</script>

<Header name="Help" />
<!-- <div class="ml-10 mr-16">
	<input
		class="mb-10 mt-7 w-full rounded-lg border-2 border-solid border-[#2B3040] bg-[#222630]
    px-4 py-3 text-xl text-white outline-none
    transition-colors duration-100 focus:border-[#596A95]"
		name="text"
		placeholder="Enter email or username"
		type="text"
		bind:value={helpData}
	/>
	<button class="absolute right-24 top-32 w-8 cursor-pointer text-white"><FaSearch /></button>
</div> -->
<div class="mt-8 flex flex-col items-center">
	<center><div class="mb-6 text-2xl text-white">We Are Here To Help You</div></center>
	<div class="flex w-full max-w-screen-lg flex-wrap justify-center">
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S1A1">
				<span class="h-12"><FaUsers /></span><br />
				Account Section
			</a>
		</div>
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S2A1">
				<span class="h-12"><FaStore /></span><br />
				Store Section
			</a>
		</div>
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S3A1">
				<span class="h-12"><GiTrophyCup /></span><br />
				Tournament
			</a>
		</div>
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S4A1">
				<span class="h-12"><MdEvent /></span><br />
				Event
			</a>
		</div>
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S5A1">
				<span class="h-12"><GiStrongMan /></span><br />
				Challenge Section
			</a>
		</div>
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S6A1">
				<span class="h-12"><GiTwoCoins /></span><br />
				Point and Token System
			</a>
		</div>
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S7A1">
				<span class="h-12"><MdAirplay /></span><br />
				Technical Issue /<br/> Troubleshooting
			</a>
		</div>
		<div class="m-2 w-full sm:w-1/2 md:w-1/4">
			<a class="helpCard" href="/help/page?S8A1">
				<span class="h-12"><GoQuestion /></span><br />
				General Queries
			</a>
		</div>
	</div>
</div>
<br />
<div class="mx-6 rounded-lg bg-black p-6 text-white">
	<center><div class="mb-6 text-2xl">Popular Help Articles</div></center>
	<div class="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
		{#each articles as article}
			<a href={article.link} class="text-white no-underline">
				<div
					class="flex cursor-pointer items-center justify-between rounded-md bg-gray-800 px-4 py-4 transition-colors duration-300 hover:bg-gray-700"
				>
					<div>{article.title}</div>
					<div></div>
				</div>
			</a>
		{/each}
	</div>
</div>

<style>
	.helpCard {
		@apply flex h-36 w-full flex-col items-center justify-center rounded-lg border border-gray-700 bg-primary text-white hover:border-white;
	}
</style>
