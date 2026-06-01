<script lang="ts">
	// @ts-nocheck
	import FaTrashAlt from 'svelte-icons/fa/FaTrashAlt.svelte';
	import IoMdSend from 'svelte-icons/io/IoMdSend.svelte';
	import { onMount, tick, onDestroy } from 'svelte';
	import { currentUser, pb, pbLink } from '$lib/pocketbase';
	import Emoji from '$lib/Modal/Emoji.svelte';
	import { ClientResponseError } from 'pocketbase';
	import SimpleLoader from '$lib/Loaders/SimpleLoader.svelte';

	let messages: any[] = [];
	let newMessage = '';
	let unsubscribe: () => void;
	let loading = true;
	let messageListEl: HTMLDivElement;
	let textInputEl: HTMLInputElement;

	const currentDate = new Date().toLocaleDateString('en-UK');
	const wdLimit = 100;
	const regex = /^[\x00-\x7F]*$/;

	let activeMessageId = null;

	function canModerate(userId: string | undefined): boolean {
		return userId == $currentUser?.id || $currentUser?.isAdmin === true;
	}

	function handleMessageClick(message: (typeof messages)[0], e: MouseEvent) {
		const userId = message.expand?.user?.id;
		if (!canModerate(userId)) return;
		if ((e.target as HTMLElement).closest('a')) return;

		e.stopPropagation();

		if (activeMessageId === message.id) {
			activeMessageId = null;
		} else {
			activeMessageId = message.id;
		}
	}

	function closeMenuOnClickOutside(e: MouseEvent) {
		if (!activeMessageId) return;
		const el = document.getElementById(`msg-${activeMessageId}`);
		if (el && !el.contains(e.target as Node)) {
			activeMessageId = null;
		}
	}

	function onEmojiChange(event: any) {
		newMessage += event.detail.emoji;
		textInputEl?.focus();
	}

	const scrollToBottom = async () => {
		await tick();
		await new Promise(requestAnimationFrame);
		if (messageListEl) {
			messageListEl.scrollTop = messageListEl.scrollHeight;
		}
	};

	onMount(async () => {
		document.addEventListener('click', closeMenuOnClickOutside);

		try {
			messages = await pb.collection('messages').getFullList({
				sort: 'created',
				expand: 'user'
			});
		} finally {
			loading = false;
		}

		textInputEl?.focus();
		setTimeout(scrollToBottom, 50);
		setTimeout(scrollToBottom, 500);

		unsubscribe = await pb.collection('messages').subscribe('*', async ({ action, record }) => {
			if (action === 'create') {
				const user = await pb.collection('users').getOne(record.user);
				record.expand = { user };
				messages = [...messages, record];
				await tick();
				scrollToBottom();
			} else if (action === 'delete') {
				messages = messages.filter((m) => m.id !== record.id);
			}
		});

		return () => {
			document.removeEventListener('click', closeMenuOnClickOutside);
		};
	});

	async function sendMessage() {
		const text = newMessage.trim();
		if (!text) return;

		await pb.collection('messages').create({
			text,
			user: $currentUser.id
		});
		newMessage = '';
		setTimeout(scrollToBottom, 200);
	}

	onDestroy(() => {
		unsubscribe?.();
	});

	function ISTtime(date: string, index: number) {
		const utcTime = new Date(date).toLocaleString('en-UK', {
			timeZone: 'Asia/Kolkata'
		});
		return utcTime.split(', ')[index];
	}

	function weekDay(date: string) {
		const prev_date = new Date();
		prev_date.setDate(prev_date.getDate() - 1);
		const yesterdate = prev_date.toLocaleDateString('en-UK');
		if (date == currentDate) return 'today';
		if (date == yesterdate) return 'yesterday';
		return date;
	}

	function convertTo12(time: string) {
		let hr: number = Number(time.slice(0, 2));
		if (hr > 12) {
			return (hr -= 12) + time.slice(2, 5) + ' PM';
		}
		return time.slice(0, 5) + ' AM';
	}

	function isUrl(str: string): boolean {
		try {
			new URL(str);
			return true;
		} catch {
			return false;
		}
	}

	function isImgUrl(url: string) {
		return /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(url);
	}

	async function deleteMsg(record: string) {
		activeMessageId = null;
		try {
			await pb.collection('messages').delete(record);
		} catch (error) {
			if (error instanceof ClientResponseError) {
				console.log(error);
			}
		}
	}

	const emojiStringToArray = (str: string): string[] => {
		const re = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u0020-\uD7FF\uE000-\uFFFF]/g;
		return str.match(re) || [];
	};

	function isOwnMessage(message: (typeof messages)[0]): boolean {
		return message.expand?.user?.id === $currentUser?.id;
	}

	function avatarSrc(message: (typeof messages)[0]) {
		const user = message.expand?.user;
		if (user?.avatar && user?.id) {
			return `${pbLink}/api/files/_pb_users_auth_/${user.id}/${user.avatar}`;
		}
		return `https://api.dicebear.com/8.x/identicon/svg?seed=${user?.username ?? 'arcsaep'}`;
	}
</script>

<!-- Full viewport column: header + scrollable messages + fixed composer -->
<div class="chat-page relative flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden text-white">
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(220,38,38,0.18),transparent)]"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-red-600/10 blur-3xl"
		aria-hidden="true"
	></div>

	<div class="relative flex min-h-0 flex-1 flex-col px-4 py-4 sm:px-6 lg:px-8">
		<header class="mb-3 shrink-0 sm:mb-4">
			<p class="text-sm font-medium uppercase tracking-widest text-red-400/90">Community</p>
			<h1 class="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">
				<span class="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
					Chat
				</span>
			</h1>
		</header>

		<section
			class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 shadow-xl shadow-black/20 backdrop-blur-md"
			aria-label="Chat room"
		>
			<!-- Only this region scrolls -->
			<div
				bind:this={messageListEl}
				id="message-list"
				class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-5"
				aria-live="polite"
			>
				{#if loading}
					<div class="flex h-full items-center justify-center py-16">
						<SimpleLoader />
					</div>
				{:else if messages.length === 0}
					<div class="flex h-full flex-col items-center justify-center py-16 text-center">
						<p class="font-medium text-zinc-300">No messages yet</p>
						<p class="mt-1 text-sm text-zinc-500">Send the first message below.</p>
					</div>
				{:else}
					<ul class="space-y-5 pr-1">
						{#each messages as message (message.id)}
							<li
								class="group flex gap-3 {isOwnMessage(message) ? 'flex-row-reverse' : ''}"
								id="msg-{message.id}"
							>
								<img
									src={avatarSrc(message)}
									alt=""
									class="h-11 w-11 shrink-0 rounded-xl border border-white/10 bg-zinc-800 object-cover ring-1 ring-white/5"
								/>

								<div
									class="relative flex min-w-0 max-w-[min(100%,40rem)] flex-col {isOwnMessage(message)
										? 'items-end'
										: 'items-start'} {canModerate(message.expand?.user?.id)
										? 'cursor-pointer'
										: ''}"
									role={canModerate(message.expand?.user?.id) ? 'button' : undefined}
									tabindex={canModerate(message.expand?.user?.id) ? 0 : undefined}
									on:click={(e) => handleMessageClick(message, e)}
									on:keydown={(e) => {
										if (e.key === 'Enter' || e.key === ' ') {
											e.preventDefault();
											handleMessageClick(message, e);
										}
									}}
								>
									<div
										class="mb-1 flex flex-wrap items-baseline gap-x-2 {isOwnMessage(message)
											? 'flex-row-reverse'
											: ''}"
									>
										{#if message.expand?.user?.isAdmin == true}
											<span class="text-sm font-bold text-red-400">
												{message.expand?.user?.username}
											</span>
										{:else}
											<span
												class="text-sm font-bold {isOwnMessage(message)
													? 'text-red-200'
													: 'text-zinc-200'}"
											>
												{message.expand?.user?.username}
											</span>
										{/if}
										<span class="date text-xs text-zinc-500">
											{weekDay(ISTtime(message.created, 0))}
											{convertTo12(ISTtime(message.created, 1).slice(0, 5))}
										</span>
									</div>

									<div
										class="message-bubble break-words {isOwnMessage(message)
											? 'bubble-own'
											: 'bubble-other'} {activeMessageId === message.id
											? 'ring-2 ring-red-500/50'
											: ''}"
									>
										{#if isImgUrl(message.text)}
											<img
												class="max-h-80 max-w-full rounded-lg object-contain"
												src={message.text}
												alt=""
											/>
										{:else if message.text.split(' ').filter((wd) => wd.length > wdLimit).length > 0}
											<!-- long word message hidden (same as original) -->
										{:else if isUrl(message.text)}
											<a
												class="message-link"
												href={message.text}
												target="_blank"
												rel="noopener noreferrer"
											>{message.text}</a>
										{:else}
											<div class="flex flex-wrap items-end gap-0.5">
												{#each emojiStringToArray(message.text) as letter}
													<span
														class="{!regex.test(letter)
															? 'text-3xl leading-none'
															: 'text-base leading-relaxed text-zinc-100'}"
													>
														{#if letter == ' '}&nbsp;{:else}{letter}{/if}
													</span>
												{/each}
											</div>
										{/if}
									</div>

									{#if activeMessageId === message.id && canModerate(message.expand?.user?.id)}
										<div
											class="menu absolute top-full z-10 mt-1.5 {isOwnMessage(message)
												? 'right-0'
												: 'left-0'}"
										>
											<button
												type="button"
												class="flex items-center gap-2 rounded-lg border border-red-500/30 bg-zinc-950 px-3 py-1.5 text-sm font-semibold text-red-400 shadow-lg hover:bg-red-500 hover:text-white"
												on:click|stopPropagation={() => deleteMsg(message.id)}
											>
												<span>Delete</span>
												<span class="h-4 w-4"><FaTrashAlt /></span>
											</button>
										</div>
									{/if}
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<!-- Composer: always visible, never scrolls away -->
			<form
				class="composer shrink-0 border-t border-white/10 bg-zinc-950/80 p-3 backdrop-blur-sm sm:p-4"
				on:submit|preventDefault={sendMessage}
			>
				<div class="flex items-center gap-2 sm:gap-3">
					<div class="shrink-0">
						<Emoji on:change={onEmojiChange} />
					</div>
					<input
						bind:this={textInputEl}
						id="text-input"
						class="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/30 sm:text-lg"
						type="text"
						bind:value={newMessage}
						placeholder="Send message…"
						maxlength="800"
						autocomplete="off"
					/>
					<button
						type="submit"
						disabled={!newMessage.trim()}
						class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
						aria-label="Send"
					>
						<span class="h-6 w-6"><IoMdSend /></span>
					</button>
				</div>
			</form>
		</section>
	</div>
</div>

<style>
	.chat-page :global(section) {
		height: auto;
		scroll-snap-align: none;
		scroll-snap-stop: normal;
	}

	.date {
		font-size: 0.75rem;
		color: rgb(113 113 122);
	}

	.message-bubble {
		@apply rounded-2xl px-4 py-2.5;
	}

	.bubble-other {
		@apply border border-white/10 bg-zinc-800/90;
	}

	.bubble-own {
		@apply border border-red-500/25 bg-red-500/15;
	}

	.message-link {
		@apply text-red-300 underline decoration-red-500/40 underline-offset-2 hover:text-red-200;
	}

	#message-list::-webkit-scrollbar {
		width: 8px;
	}

	#message-list::-webkit-scrollbar-thumb {
		@apply rounded-full bg-zinc-700;
	}

	#message-list::-webkit-scrollbar-thumb:hover {
		background-color: rgba(220, 38, 38, 0.5);
	}
</style>
