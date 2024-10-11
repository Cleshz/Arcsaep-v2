<script lang="ts">
	import { onMount } from 'svelte';
	export let name = 'null';
	let time = new Date();
	$: hours = time.getHours();
	$: minutes = time.getMinutes();
	$: seconds = time.getSeconds();
	function addZero(time: number) {
		if (time < 10) {
			return '0' + time;
		}
		return time;
	}
	let currentDate: string = new Date().toLocaleDateString('en-UK');
	onMount(() => {
		const interval = setInterval(() => {
			time = new Date();
		}, 1000);

		return () => {
			clearInterval(interval);
		};
	});
</script>

<header
	class=" mr-4 mt-2 flex items-center justify-between rounded-md border-2 border-gray-500 bg-gray-500
  bg-opacity-30 px-8 py-4 text-white shadow-md backdrop-blur-md"
>
	<div class="cursor-default text-xl font-bold text-white hover:text-red-600">
		{name}
	</div>

	<div class="flex flex-col items-start text-sm md:text-sm">
		<div class="text-sm">TIME: {addZero(hours)}:{addZero(minutes)}:{addZero(seconds)}</div>
		<div class="text-sm">DATE: {currentDate}</div>
	</div>
</header>
