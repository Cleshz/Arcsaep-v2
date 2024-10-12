<script lang="ts">
	import { onMount } from 'svelte';
	import { pb } from '$lib/pocketbase';
	import Header from '../../Navbar/Header.svelte';
	export let data;
	let key = data.url.split('/')[2];
	$:(key=data.url.split('/')[2]);

	let allHelp: any[] = [];
	let feedback: string = '';

	export const articles = [
		{
			title: 'How do I track my order or redemption status?',
			link: 'S2A1'
		},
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
			title: 'How can i recover my account after i accidently delete my account',
			link: '/help/page?S1A3'
		}
	];
	async function getHelp() {
		const records = await pb.collection('helpContent').getFullList({
			sort: 'created'
		});
		allHelp = records.map((element) => ({
			key: element.key,
			ques: element.question,
			ans: element.content
		}));
		console.log(allHelp);
	}

	onMount(() => {
		getHelp();
	});
	function handleFeedback(feedbackMessage: string) {
		if (feedbackMessage.toLowerCase() === 'no') {
			const mailtoLink = `https://mail.google.com/mail/?view=cm&fs=1&to=circodingclub@gmail.com&su=Whats%20your%20problem&body=Please%20explain%20your%20problem%20in%20detail%20along%20with%20a%20screenshot.`;
			window.open(mailtoLink, '_blank');
		} else {
			const feedback = `Thank you for your feedback`;
			console.log(feedback);
		}
	}
</script>

<body class="w-full">
	<Header name="Help Page" />
	<div class="flex flex-row gap-4">
		<div class="sidebar">
			<div class="mt-4 h-72 w-96 rounded-lg bg-primary p-5 shadow-lg">
				<div class="h-full overflow-auto">
					<h3 class=" fixed w-80 border-b-2 border-blue-400 bg-primary pb-2 font-bold text-white">
						Related Articles
					</h3>
					<div class="ml-2 overflow-y-auto pt-10">
						{#each allHelp as help}
							{#if help.key.slice(0, 2) == key.slice(0, 2)}
								<li class="mb-2">
									<a
										href={help.key}
										class="flex cursor-pointer items-center justify-between rounded-md bg-primary px-4 py-4 transition-colors duration-300 hover:bg-gray-700"
										>{help.ques}</a
									>
								</li>
							{/if}
						{/each}
					</div>
				</div>
			</div>
			<div class="mt-4 h-72 w-96 rounded-lg bg-primary p-5 shadow-lg">
				<div class="h-full overflow-auto">
					<h3 class=" fixed w-80 border-b-2 border-blue-400 bg-primary pb-2 font-bold text-white">
						Common Articles
					</h3>
					<div class="ml-2 overflow-y-auto pt-10">
						{#each articles as article}
							<a href={article.link} class="text-white no-underline">
								<div
									class="flex cursor-pointer items-center justify-between rounded-md bg-primary px-4 py-4 transition-colors duration-300 hover:bg-gray-700"
								>
									<div>{article.title}</div>
								</div>
							</a>
						{/each}
					</div>
				</div>
			</div>
		</div>
		<div class="mr-4 mt-4 h-auto w-screen rounded-lg bg-primary p-5 shadow-lg overflow-auto">
			<h3 class="mb-3 border-b-2 border-blue-400 pb-2 font-bold text-white">HELP & SUPPORT</h3>
			{#each allHelp as help}
				{#if help.key == key}
					<h1 class="mb-3 pb-2 text-2xl font-bold text-white">{help.ques}</h1>
					<div class="content-body text-gray-300 text-sm">{@html help.ans}</div>
					<div class="feedback mt-28 flex flex-col items-center text-gray-300 ">
						{#if feedback}
							<p>{@html feedback}</p>
						{:else}
							<p class="mb-2 text-lg">Was this article helpful?</p>
							<div class="feedback-buttons flex gap-2">
								<button
									class="btn outlined rounded border-2 border-blue-400 px-4 py-2 text-blue-400 transition-all duration-300 hover:bg-blue-400 hover:text-white"
									on:click={() => handleFeedback('Yes')}>Yes, thanks!</button
								>
								<button
									class="btn solid rounded bg-blue-400 px-4 py-2 text-white transition-all duration-300 hover:bg-blue-700"
									on:click={() => handleFeedback('No')}>Not really</button
								>
							</div>
						{/if}
					</div>
				{/if}
			{/each}
		</div>
	</div>
</body>

<style>
</style>
