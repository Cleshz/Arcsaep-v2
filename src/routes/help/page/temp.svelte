<script lang="ts">
	//@ts-nocheck
	import { onMount } from 'svelte';
	import { pb } from '$lib/pocketbase';

	let urlParams = new URLSearchParams(window.location.search);
	let key = urlParams.toString().slice(0, -1);
	let allHelp: any[] = [];
	let feedback: string = '';

	export const articles = [
		{
			title: 'How do I track my order or redemption status?',
			link: '/help/page?S2A1'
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

	function handleFeedback(feedbackMessage) {
		if (feedbackMessage.toLowerCase() === 'no') {
			const mailtoLink = `https://mail.google.com/mail/?view=cm&fs=1&to=circodingclub@gmail.com&su=Whats%20your%20problem&body=Please%20explain%20your%20problem%20in%20detail%20along%20with%20a%20screenshot.`;
			window.open(mailtoLink, '_blank');
		} else {
			const feedback = `Thank you for your feedback`;
			console.log(feedback);
		}
	}
</script>

<header
	class="mr-4 mt-2 flex items-center justify-between rounded-md border-2 border-gray-500 bg-gray-500 bg-opacity-30 px-8 py-4 text-white shadow-md backdrop-blur-md"
>
	<div class="cursor-default text-xl font-bold text-white">Help Page</div>
</header>

<div class="container mr-7 mt-7 flex justify-between gap-5">
	<div class="sidebar custom-sidebar flex flex-col gap-5">
		<div class="sub_top rounded-lg bg-primary p-5 shadow-lg">
			<h3 class="mb-3 border-b-2 border-blue-400 pb-2 text-white">Related articles</h3>
			<ul class="list-none p-0">
				{#each allHelp as help}
					{#if help.key.slice(0, 2) == key.slice(0, 2)}
						<li class="mb-2">
							<a
								href="?{help.key}"
								class="flex cursor-pointer items-center justify-between rounded-md bg-primary px-4 py-4 transition-colors duration-300 hover:bg-gray-700"
								>{help.ques}</a
							>
						</li>
					{/if}
				{/each}
			</ul>
		</div>
		<div class="sub_bottom rounded-lg bg-primary p-5 shadow-lg">
			<h3 class="mb-3 border-b-2 border-blue-400 pb-2 text-white">Common articles</h3>
			<ul class="list-none p-0">
				{#each articles as article}
					<a href={article.link} class="text-white no-underline">
						<div
							class="flex cursor-pointer items-center justify-between rounded-md bg-primary px-4 py-4 transition-colors duration-300 hover:bg-gray-700"
						>
							<div>{article.title}</div>
						</div>
					</a>
				{/each}
			</ul>
		</div>
	</div>

	<div
		class="main-content mr-4 flex-1 overflow-auto rounded-lg bg-primary p-5 shadow-lg"
		class:expanded={allHelp.find((help) => help.key === key)?.ans.length > 500}
	>
		<h1 id="only" class="border-b-2 border-blue-400 text-white">HELP & SUPPORT</h1>
		<br />
		{#each allHelp as help}
			{#if help.key == key}
				<h1 class="mb-3 pb-2 text-2xl font-bold text-white">{help.ques}</h1>
				<div class="content-body text-gray-300">{@html help.ans}</div>
				<div class="feedback mt-28 flex flex-col items-center text-gray-300">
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

<style>
	.container {
		width: 100%;
		max-width: 100%;
	}
	.sidebar {
		flex-shrink: 0;
		position: sticky;
		top: 0;
		height: 100vh;
		overflow-y: auto;
	}
	.main-content {
		flex-grow: 1;
		width: 0;
		transition: width 0.3s ease-in-out;
	}
	.main-content.expanded {
		flex-grow: 2;
	}
	.custom-sidebar {
		width: 24rem;
	}
</style>
