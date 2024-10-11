<script lang="ts">
	//@ts-ignore
	import FaLinkedinIn from 'svelte-icons/fa/FaLinkedinIn.svelte';
	import { pbLink, currentUser } from '../pocketbase';
	export let userid: string = '';
	export let avatar: string = '';
	export let username: string = 'username';
	export let batch: string = 'batch';
	export let created: string = '';
	export let linked: string = 'null';

	username = username.split('_').join(' ');

	let joinDate: string;
	let avatarLink = '';

	if (avatar == '') {
		avatarLink = `https://api.dicebear.com/8.x/identicon/svg?seed=${username}`;
	} else {
		avatarLink = `${pbLink}/api/files/_pb_users_auth_/${userid}/${avatar}`;
	}
	const utcTime = new Date(created).toLocaleString('en-UK', {
		timeZone: 'Asia/Kolkata'
	});
	const istTime = utcTime.split(', ');
	joinDate = istTime[0];
</script>

<a href={linked} target="_blank">
	<div class="profile flex">
		<div class="w-full rounded-2xl bg-primary p-5 px-8 text-white shadow-xl shadow-slate-900">
			<div class="flex">
				<div class="relative inline-block">
					<label for="avatar ">
						<img
							class="avatar mt-4 h-20 w-28 rounded-full bg-slate-900 shadow-black"
							src={avatarLink}
							alt="avatar"
							id="avatar-preview"
						/>
					</label>
				</div>
				<ul class="ml-5 mt-3 h-40 w-32 cursor-default text-sm">
					<li class="text-base font-extrabold text-rose-500">{username}</li>
					<br />
					<li>{batch}</li>
					<li>ASAS Kochi</li>
				</ul>
			</div>
			<div class="-mt-10 ml-3 flex">
				<div class="h-10 rounded-lg bg-indigo-600 px-2 py-1 text-sm text-white">
					<FaLinkedinIn />
				</div>
				<div class="ml-2 mt-3 text-base font-bold text-purple-500">{username}</div>
			</div>
		</div>
	</div>
</a>

<style>
	.profile {
		width: 260px;
		height: 220px;
	}
</style>
