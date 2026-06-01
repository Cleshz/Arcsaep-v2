<script lang="ts">
	import { pbLink } from '../pocketbase';

	export let userid = '';
	export let avatar = '';
	export let username = 'username';
	export let batch = 'batch';
	export let pronouns = '';
	export let created = '';
	export let score: number | string = 0;

	$: displayName = username?.split('_').join(' ') ?? username;

	$: avatarLink =
		avatar === ''
			? `https://api.dicebear.com/8.x/identicon/svg?seed=${username}`
			: `${pbLink}/api/files/_pb_users_auth_/${userid}/${avatar}`;

	$: joinDate = (() => {
		if (!created) return '—';
		const utcTime = new Date(created).toLocaleString('en-UK', {
			timeZone: 'Asia/Kolkata'
		});
		return utcTime.split(', ')[0];
	})();
</script>

<article
	class="user-card rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-sm transition duration-200 hover:border-white/20 hover:bg-zinc-900/80"
>
	<div class="flex gap-4">
		<img
			class="h-16 w-16 shrink-0 rounded-xl border border-white/10 bg-zinc-800 object-cover ring-2 ring-red-500/15"
			src={avatarLink}
			alt=""
		/>
		<div class="min-w-0 flex-1">
			<h3 class="truncate text-lg font-bold text-white">{displayName}</h3>
			{#if pronouns}
				<p class="truncate text-sm text-zinc-400">{pronouns}</p>
			{/if}
			{#if batch}
				<p class="mt-0.5 truncate text-xs text-zinc-500">{batch}</p>
			{/if}
		</div>
	</div>

	<div class="mt-4 border-t border-white/10 pt-4">
		<div class="flex items-end justify-between gap-3">
			<div>
				<p class="text-xs font-medium uppercase tracking-wider text-zinc-500">Joined</p>
				<p class="mt-0.5 text-sm text-zinc-300">{joinDate}</p>
			</div>
			<div class="text-right">
				<p class="text-xs font-medium uppercase tracking-wider text-zinc-500">Score</p>
				<p class="mt-0.5 text-xl font-bold tabular-nums text-red-400">{score}</p>
			</div>
		</div>
	</div>
</article>
