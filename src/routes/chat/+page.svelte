<script lang="ts">
	// @ts-nocheck
	import FaPencilAlt from 'svelte-icons/fa/FaPencilAlt.svelte';
	import FaTrashAlt from 'svelte-icons/fa/FaTrashAlt.svelte';
	import IoMdSend from 'svelte-icons/io/IoMdSend.svelte';
	import { onMount, tick, onDestroy } from 'svelte';
	import { currentUser, pb, pbLink } from '$lib/pocketbase';
	import Emoji from '$lib/Modal/Emoji.svelte';
	import { ClientResponseError } from 'pocketbase';

	let messages: any[] = [];
	let newMessage: string = '';
	let unsubscribe: () => void;
	let currentDate: string = new Date().toLocaleDateString('en-UK');
	let currentTime: string = new Date().toLocaleTimeString();
	const wdLimit = 100;
	let placement: string = 'right';
	let activeMessageId = null;
	let regex = /^[\x00-\x7F]*$/;

	function toggleMenu(messageId, userId) {
		// console.log(messageId, userId);
		if (activeMessageId === messageId) {
			activeMessageId = null;
		} else if (userId == $currentUser.id || $currentUser.isAdmin) {
			activeMessageId = messageId;
		}
	}

	function onEmojiChange(event: any) {
		newMessage += event.detail.emoji;
		//@ts-ignore
		try {
			document.getElementById('text-input').focus();
		} catch (error) {}
	}

	const scrollToBottom = async () => {
		await new Promise(requestAnimationFrame); // Wait for the next animation frame
		const listElement = document.getElementById('message-list');
		if (listElement) {
			listElement.scrollTop = listElement.scrollHeight;
		}
	};
	onMount(async () => {
		const resultList = await pb.collection('messages').getFullList({
			sort: 'created',
			expand: 'user'
		});
		messages = resultList;
		// console.log(messages);
		document.getElementById('text-input').focus();

		setTimeout(scrollToBottom, 50);
		setTimeout(scrollToBottom, 500); // Scroll to bottom when messages are loaded

		unsubscribe = await pb.collection('messages').subscribe('*', async ({ action, record }) => {
			if (action === 'create') {
				const user = await pb.collection('users').getOne(record.user);
				record.expand = { user };
				messages = [...messages, record];
				await tick(); // Wait for the next microtask
				scrollToBottom();
			} else if (action === 'delete') {
				messages = messages.filter((m) => m.id !== record.id);
			}
		});
	});

	async function sendMessage() {
		const data = {
			text: newMessage,
			user: $currentUser.id
		};
		const createMessage = await pb.collection('messages').create(data);
		newMessage = '';
		setTimeout(scrollToBottom, 200);
	}

	onDestroy(() => {
		unsubscribe?.();
	});

	function ISTtime(date: string, index: number) {
		//0 for date | 1 for time
		const utcTime = new Date(date).toLocaleString('en-UK', {
			timeZone: 'Asia/Kolkata'
		});
		const istTime = utcTime.split(', ');
		return istTime[index];
	}

	function weekDay(date: string) {
		var prev_date = new Date();
		prev_date.setDate(prev_date.getDate() - 1);
		var yesterdate = prev_date.toLocaleDateString('en-UK');
		if (date == currentDate) {
			return 'today';
		} else if (date == yesterdate) {
			return 'yesterday';
		} else {
			return date;
		}
	}

	function convertTo12(time: string) {
		let hr: number = Number(time.slice(0, 2));
		if (hr > 12) {
			return (hr -= 12) + time.slice(2, 5) + ' PM';
		} else {
			return time.slice(0, 5) + ' AM';
		}
	}

	function isUrl(str: string): boolean {
		try {
			new URL(str);
			return true;
		} catch (error) {
			return false;
		}
	}

	function isImgUrl(url: string) {
		return /\.(jpg|jpeg|png|webp|avif|gif)$/.test(url);
	}

	async function deleteMsg(record: string) {
		try {
			await pb.collection('messages').delete(record);
		} catch (error) {
			if (error instanceof ClientResponseError) {
				console.log(error);
			}
		}
	}

	// async function editMsg(record: string, message: string, user) {
	//   newMessage = message;
	//   try {
	//     const data = {
	//       text: newMessage,
	//       user,
	//     };
	//     const record = await pb.collection("messages").update(record, data);
	//     // await pb.collection("messages").delete(record);
	//   } catch (error) {
	//     if (error instanceof ClientResponseError) {
	//       console.log(error);
	//     }
	//   }
	// }

	const emojiStringToArray = (str: string): string[] => {
		// let regex = /(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u0020-\uD7FF\uE000-\uFFFF])/g;
		let regex = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u0020-\uD7FF\uE000-\uFFFF]/g;
		let arr: string[] = str.match(regex) || [];
		return arr;
	};
</script>

<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
	href="https://fonts.googleapis.com/css2?family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap"
	rel="stylesheet"
/>

<div id="message-list" style="height: 86vh; overflow-y: auto;">
	{#each messages as message (message.id)}
		<button
			class="msg text-left"
			id="msg-{message.id}"
			on:mouseenter={() => toggleMenu(message.id, message.expand?.user?.id)}
			on:mouseleave={() => toggleMenu(message.id, message.expand?.user?.id)}
		>
			<img
				src={message.expand?.user?.avatar
					? `${pbLink}/api/files/_pb_users_auth_/${message.expand?.user?.id}/${message.expand?.user?.avatar}`
					: `https://api.dicebear.com/8.x/identicon/svg?seed=${message.expand?.user?.username}`}
				alt="avatar"
				class="h-16 w-16 rounded-full border-2 border-zinc-700 object-cover"
			/>
			<div>
				{#if message.expand?.user?.isAdmin == true}
					<h4 class="font-bold text-red-600">
						{message.expand?.user?.username}
					</h4>
				{:else}
					<h4 class="font-bold text-white">{message.expand?.user?.username}</h4>
				{/if}
				<h4 class="date">{weekDay(ISTtime(message.created, 0))} &nbsp;</h4>
				<h4 class="date">
					{convertTo12(ISTtime(message.created, 1).slice(0, 5))}
				</h4>
				<br />
				{#if isImgUrl(message.text)}
					<img class="h-80 rounded-lg" src={message.text} alt="" />
				{:else if message.text
					.split(' ') //@ts-ignore
					.filter((wd) => wd.length > wdLimit).length > 0}
					<!-- <h4 class="message-text" style="color: #FF5555;">{message.text.slice(0, wdLimit)}</h4> -->
				{:else if isUrl(message.text)}
					<a class="message-text hover:underline" href={message.text} target="_blank"
						>{message.text}</a
					>
				{:else}
					<div class="flex">
						{#each emojiStringToArray(message.text) as letter}
							<h4 class={`message-text ${!regex.test(letter) ? 'text-4xl' : 'pt-1 text-lg'}`}>
								{#if letter == ' '}
									&nbsp;
								{/if}
								{letter}
							</h4>
						{/each}
					</div>
					<!-- <h4 class ="message-text">{message.text}</h4> -->
				{/if}
			</div>
			{#if activeMessageId === message.id}
				<div class="menu ml-5 rounded-lg bg-primary px-2 py-2 text-lg font-semibold text-white">
					<!-- <button
              class="flex gap-20 mb-3"
              on:click={editMsg(
                message.id,
                message.text,
                message.expand?.user?.id
              )}
            >
              <div>Edit</div>
              <div class="h-5 text-right"><FaPencilAlt /></div>
            </button> -->
					<button class="flex gap-14 text-red-600" on:click={deleteMsg(message.id)}>
						<div>Delete</div>
						<div class="h-5"><FaTrashAlt /></div>
					</button>
				</div>
			{/if}
		</button>
	{/each}
</div>

<div class="mr-4  border-t border-gray-800">
	<form class="flex flex-row my-2" on:submit|preventDefault>
		<div class="pointer-events-auto absolute cursor-pointer p-3 pl-3 text-orange-400">
			<Emoji on:change={onEmojiChange} />
		</div>
		<input
			id="text-input"
			class="ml-0 h-16 w-full rounded-full px-16 text-lg outline-none bg-gray-900	 text-white"
			type="text"
			bind:value={newMessage}
			placeholder="  Send message..."
			maxlength="800"
			autocomplete="off"
		/>

		<button class="-ml-20 h-16 rounded-full p-3 pl-3" on:click={sendMessage} type="submit"
			><span class="h-12 text-white"><IoMdSend /></span></button
		>
	</form>
</div>

<!-- </div> -->

<style>
	.date {
		float: left;
		font-size: 0.75rem;
		color: grey;
	}

	#message-list {
		overflow: hidden;
		/* padding-right: 100px; */
	}

	.msg {
		@apply mb-4 mr-32 flex items-start break-words;
	}

	.msg img {
		@apply mr-4;
	}

	.message-text {
		@apply m-0 text-green-600;

		font-family: 'Ubuntu', sans-serif;
		font-weight: 400;
		font-style: normal;
	}
</style>
