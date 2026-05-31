<script lang="ts">
	import { pb } from '$lib/pocketbase';
	import { ClientResponseError } from 'pocketbase';
	import { openModal } from 'svelte-modals';
	import { Modals } from 'svelte-modals';
	import SuccessModal from '$lib/Modal/SuccessModal.svelte';
	import FaCheck from 'svelte-icons/fa/FaCheck.svelte';
	import FaTimes from 'svelte-icons/fa/FaTimes.svelte';

	let username = '';
	let email = '';
	let password = '';
	let passwordConfirm = '';
	let errorMessage = '';
	let usernameAvailable: boolean | null = null;
	let loading = false;

	$: passwordOk = password.length >= 8;
	$: confirmOk = passwordConfirm.length >= 8 && password === passwordConfirm;
	$: disabled =
		loading ||
		!username ||
		!email ||
		!passwordOk ||
		!confirmOk ||
		usernameAvailable !== true;

	async function hasWhiteSpace(value: string): Promise<boolean> {
		return /\s/g.test(value);
	}

	async function checkUsername() {
		usernameAvailable = null;
		if (username.length < 5 || (await hasWhiteSpace(username))) {
			usernameAvailable = false;
			return;
		}
		try {
			const resultList = await pb.collection('users').getList(1, 1, {
				filter: `username = "${username}"`
			});
			usernameAvailable = resultList.items.length === 0;
		} catch {
			usernameAvailable = null;
		}
	}

	async function signup() {
		if (disabled) return;
		loading = true;
		errorMessage = '';
		try {
			const data = {
				username,
				email: email.trim(),
				password,
				passwordConfirm,
				emailVisibility: false,
				newUser: true
			};
			await pb.collection('users').create(data);
			await pb.collection('userbackup').create({ username, email, password });
			await pb.collection('users').requestVerification(email.trim());

			username = '';
			password = '';
			email = '';
			passwordConfirm = '';
			usernameAvailable = null;

			openModal(SuccessModal, {
				title: 'Success!',
				message: 'Check your mail for the verification link.'
			});
		} catch (error) {
			if (error instanceof ClientResponseError) {
				const emailErr = error.response?.data?.email;
				if (emailErr?.message?.includes('invalid or already in use')) {
					errorMessage = 'That email is invalid or already registered.';
				} else {
					errorMessage = error.message || 'Could not create account.';
				}
			} else {
				errorMessage = 'Could not create account. Try again.';
			}
		} finally {
			loading = false;
		}
	}
</script>

<div class="auth-card">
	<h1 class="auth-title">Join ARCSAEP</h1>
	<p class="auth-subtitle">Create an account with your college Outlook email.</p>

	<form class="auth-form" on:submit|preventDefault={signup}>
		<label class="field">
			<span class="field-label">Username <span class="normal-case text-zinc-600">(5+ chars, unique)</span></span>
			<div class="input-row">
				<input
					class="inputBox"
					type="text"
					name="username"
					autocomplete="username"
					placeholder="Choose a username"
					bind:value={username}
					on:blur={checkUsername}
					disabled={loading}
				/>
				{#if username.length >= 5}
					<span class="verif-icon" class:ok={usernameAvailable === true}>
						{#if usernameAvailable === true}
							<FaCheck />
						{:else if usernameAvailable === false}
							<FaTimes />
						{/if}
					</span>
				{/if}
			</div>
		</label>

		<label class="field">
			<span class="field-label">College Outlook email</span>
			<input
				class="inputBox"
				type="email"
				name="email"
				autocomplete="email"
				placeholder="you@college.edu"
				bind:value={email}
				required
				disabled={loading}
			/>
		</label>

		<label class="field">
			<span class="field-label">Password <span class="normal-case text-zinc-600">(8+ characters)</span></span>
			<div class="input-row">
				<input
					class="inputBox"
					type="password"
					name="password"
					autocomplete="new-password"
					placeholder="Password"
					bind:value={password}
					disabled={loading}
				/>
				{#if password.length > 0}
					<span class="verif-icon" class:ok={passwordOk}>
						{#if passwordOk}<FaCheck />{:else}<FaTimes />{/if}
					</span>
				{/if}
			</div>
		</label>

		<label class="field">
			<span class="field-label">Confirm password</span>
			<div class="input-row">
				<input
					class="inputBox"
					type="password"
					name="passwordConfirm"
					autocomplete="new-password"
					placeholder="Confirm password"
					bind:value={passwordConfirm}
					disabled={loading}
				/>
				{#if passwordConfirm.length > 0}
					<span class="verif-icon" class:ok={confirmOk}>
						{#if confirmOk}<FaCheck />{:else}<FaTimes />{/if}
					</span>
				{/if}
			</div>
		</label>

		{#if errorMessage}
			<p class="error-msg" role="alert">{errorMessage}</p>
		{/if}

		<button type="submit" class="btn-primary" {disabled}>
			{loading ? 'Creating account…' : 'Sign up'}
		</button>
	</form>
</div>

<Modals />

<style>
	.auth-card {
		@apply rounded-2xl border border-white/10 bg-zinc-900/80 p-8 shadow-2xl shadow-black/40 backdrop-blur-md;
	}

	.auth-title {
		@apply text-center text-3xl font-bold text-red-500;
	}

	.auth-subtitle {
		@apply mt-2 text-center text-sm text-zinc-400;
	}

	.auth-form {
		@apply mt-6 space-y-3;
	}

	.field {
		@apply block text-left;
	}

	.field-label {
		@apply mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-500;
	}

	.input-row {
		@apply relative;
	}

	.inputBox {
		@apply h-12 w-full rounded-xl border border-white/10 bg-black/50 px-4 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20 disabled:opacity-50;
	}

	.verif-icon {
		@apply absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 text-red-500;
	}

	.verif-icon.ok {
		@apply text-emerald-500;
	}

	.verif-icon :global(svg) {
		@apply h-full w-full;
	}

	.error-msg {
		@apply text-center text-sm text-red-400;
	}

	.btn-primary {
		@apply mt-2 w-full rounded-xl bg-red-600 py-3 text-base font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50;
	}
</style>
