<script lang="ts">
	import { onMount } from 'svelte';
	import { openModal } from 'svelte-modals';
	import TimeOut from '$lib/Modal/TimeOutModal.svelte';

	export let countdownTime: number;

	let time = countdownTime;
	let timer: ReturnType<typeof setInterval>;

	function reattend() {
		openModal(TimeOut, {
			title: 'Time Out!',
			message: 'You are being redirected'
		});
	}

	$: urgent = time <= 60;
	$: hours = String(Math.floor(time / 3600)).padStart(2, '0');
	$: minutes = String(Math.floor((time % 3600) / 60)).padStart(2, '0');
	$: seconds = String(time % 60).padStart(2, '0');

	onMount(() => {
		timer = setInterval(() => {
			if (time > 0) {
				time--;
			} else {
				clearInterval(timer);
				reattend();
			}
		}, 1000);

		return () => clearInterval(timer);
	});
</script>

<div
	class="rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums
		{urgent
		? 'border-red-500/50 bg-red-500/15 text-red-300'
		: 'border-white/10 bg-zinc-900/80 text-zinc-200'}"
	title="Time remaining"
>
	{hours}:{minutes}:{seconds}
</div>
