<script lang="ts">
	// @ts-nocheck
	import FaSearch from 'svelte-icons/fa/FaSearch.svelte';
	import MdSort from 'svelte-icons/md/MdSort.svelte';
	import FaFilter from 'svelte-icons/fa/FaFilter.svelte';
	import { pb } from '$lib/pocketbase';
	import UserCard from '$lib/User/UserCard.svelte';
	import Header from '../Navbar/Header.svelte';
	import { Popover } from 'flowbite-svelte';
	import { slide } from 'svelte/transition';
	import { onMount } from 'svelte';

	let placement: string = 'bottom';
	let allUsers: any[] = [];
	let filterUsers: any[] = [];
	let showDescription: boolean = true;
	let showFilter: boolean = true;
	// let urlParams = new URLSearchParams(window.location.search).toString();
	// let name = urlParams.slice(0, -1);
	let userInput: string;
	let Batch: string = 'ALL';

	let bOptions = [
		'ALL',
		'2020 INT MCA',
		'2021 INT MCA',
		'2022 BCA DS',
		'2022 BCA',
		'2022 INT MCA',
		'2023 MCA',
		'2023 BCA DS',
		'2023 BCA',
		'2023 INT MCA',
		'2024 MCA',
		'2024 BCA'
	];

	async function getAllUsers() {
		const records = await pb.collection('data').getFullList({
			expand: 'user',
			sort: '-score'
		});

		allUsers = records.map((element) => ({
			avatar: element.expand?.user?.avatar,
			userid: element.expand?.user?.id,
			batch: element.expand?.user?.batch,
			hname: element.expand?.user?.name,
			username: element.expand?.user?.username,
			pronouns: element.expand?.user?.pronouns,
			jdate: element.expand?.user?.created,
			score: element.score
		}));
		filterUsers = allUsers;

		// console.log(allUsers);
	}
	//   getUser(name);
	onMount(() => {
		getAllUsers();
	});

	function filterBybatch() {
		filterUsers = allUsers;
		if (Batch === 'ALL') {
		} else {
			filterUsers = filterUsers.filter((record) => record.batch === Batch);
		}
	}
</script>

<!-- <div>
      <input class="w-60">
  </div> -->
<!-- {#if userExist} -->
<!-- <p class="text-white">{name} Exists!</p> -->

<Header name="Users" />
<div class="ml-10 mr-14 flex flex-row">
	<input
		class="mb-10 mt-7 w-full rounded-lg border-2 border-solid border-[#2B3040] bg-[#222630]
      px-4 py-3 text-xl text-white outline-none
       transition-colors duration-100 focus:border-[#596A95]"
		name="text"
		placeholder="Enter email or username"
		type="text"
		bind:value={userInput}
	/>
	<button class="-ml-16 mb-2 w-8 cursor-pointer text-white"><FaSearch /></button>
</div>

<div class="button-container absolute right-0 -mt-8 mr-32 block w-6">
	<button
		class="w-6"
		on:click={() =>
			(filterUsers = filterUsers.sort((a, b) => {
				if (a.username < b.username) {
					return -1;
				}
				if (a.username > b.username) {
					return 1;
				}
				return 0;
			}))}><MdSort /></button
	>
	{#if showDescription}
		<div class="description z-1 absolute hidden cursor-default p-1 text-white">
			Sort Alphabetically
		</div>
	{/if}
</div>
<div class="input-container absolute right-0 -mt-7 mr-16 block w-6">
	<button class="w-4" id="user1"><FaFilter /></button>
	<Popover
		triggeredBy="#user1"
		trigger="hover"
		{placement}
		class="text-l my-3 rounded-lg border bg-black text-center font-light  shadow-none"
		transition={slide}
	>
		<select class="inputBox" bind:value={Batch} on:change={filterBybatch}>
			{#each bOptions as value}
				<option {value}>{value}</option>
			{/each}
		</select>
	</Popover>
	<!-- {#if showFilter}
      <div class="description z-1 hidden absolute text-white">
        <select class="inputBox" bind:value={Batch} on:change={filterBybatch}>
          {#each bOptions as value}
            <option {value}>{value}</option>
          {/each}
        </select>
      </div>
    {/if} -->
</div>
<div class="ml-2 flex flex-wrap gap-16">
	{#key filterUsers}
		{#each filterUsers as user}
			<UserCard
				avatar={user.avatar}
				username={user.username}
				userid={user.userid}
				batch={user.batch}
				hname={user.hname}
				created={user.jdate}
				pronouns={user.pronouns}
				search={userInput}
				score={user.score}
			/>
		{/each}
	{/key}
</div>

<!-- {:else}
  <p class="text-white">{name} Doesnt Exist!</p>
  {/if} -->

<style>
	.button-container:hover .description {
		display: block;
		transform: translate(-50%);
		font-size: 10px;
		width: 100px;
	}

	.inputBox {
		@apply w-32 rounded-md bg-black p-2 text-white outline-none;
	}
</style>
