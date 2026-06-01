<script lang="ts">
	// @ts-ignore
	import FaTimes from 'svelte-icons/fa/FaTimes.svelte';
	import { closeModal } from 'svelte-modals';
	import { fade, scale } from 'svelte/transition';

	export let isOpen: boolean;
	export let title: string;
	export let message: string;

	let visible = false;
	setTimeout(() => (visible = true), 100);
</script>

{#if isOpen}
	<div
		role="dialog"
		aria-modal="true"
		aria-labelledby="fail-modal-title"
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
		transition:fade={{ duration: 150 }}
	>
		<div
			class="modal-card w-full max-w-sm border-red-500/20 shadow-2xl shadow-black/50"
			transition:scale={{ duration: 200, start: 0.95 }}
		>
			<div class="flex flex-col items-center px-6 pb-6 pt-8">
				{#if visible}
					<div
						class="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/15 ring-1 ring-red-500/30"
						transition:scale={{ duration: 200 }}
					>
						<div class="h-8 w-8 text-red-400">
							<FaTimes />
						</div>
					</div>
				{:else}
					<div class="mb-5 h-16 w-16" aria-hidden="true"></div>
				{/if}

				<h2 id="fail-modal-title" class="text-center text-xl font-bold text-white">
					{title}
				</h2>
				<p class="mt-2 text-center text-sm leading-relaxed text-zinc-400">{message}</p>

				<button
					type="button"
					class="mt-6 w-full rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
					on:click={closeModal}
				>
					OK
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-card {
		@apply rounded-2xl border bg-zinc-900/95 backdrop-blur-md;
		display: flex;
		flex-direction: column;
		pointer-events: auto;
	}
</style>
