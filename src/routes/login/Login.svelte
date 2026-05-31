<script lang="ts">
	import { pb } from '$lib/pocketbase';
	import { Modals } from 'svelte-modals';
	import { openModal } from 'svelte-modals';
	import SuccessModal from '$lib/Modal/SuccessModal.svelte';

	let email = '';
	let password = '';
	let errorMessage = '';
	let buttonText = 'Log in';
	let isReset = false;
	let loading = false;

	$: canSubmit = !loading && email.trim().length > 0 && (isReset || password.length > 0);

	async function login() {
		if (!canSubmit || isReset) return;
		loading = true;
		buttonText = 'Logging in…';
		errorMessage = '';
		try {
			await pb.collection('users').authWithPassword(email.trim(), password);
			password = '';
			email = '';
			window.location.href = '/home';
		} catch (error) {
			if (error instanceof Error && error.message) {
				if (error.message === 'Something went wrong while processing your request.') {
					errorMessage = 'Enter your email/username and password.';
				} else if (error.message === 'Failed to authenticate.') {
					errorMessage = 'Incorrect username or password.';
				} else {
					errorMessage = 'Could not sign in. Try again.';
				}
			} else {
				errorMessage = 'Could not sign in. Try again.';
			}
		} finally {
			loading = false;
			buttonText = 'Log in';
		}
	}

	async function resetPassword() {
		if (!email.trim()) {
			errorMessage = 'Enter your college Outlook email.';
			return;
		}
		loading = true;
		errorMessage = '';
		try {
			await pb.collection('users').requestPasswordReset(email.trim());
			email = '';
			openModal(SuccessModal, {
				title: 'Success!',
				message: 'Check your mail for the reset link.'
			});
		} catch (error) {
			if (
				error instanceof Error &&
				error.message === 'An error occurred while validating the form.'
			) {
				errorMessage = 'Please enter a valid email.';
			} else {
				errorMessage = 'Could not send reset email. Try again.';
			}
		} finally {
			loading = false;
		}
	}

	function toggleReset() {
		isReset = !isReset;
		email = '';
		password = '';
		errorMessage = '';
	}

	function onSubmit() {
		if (isReset) resetPassword();
		else login();
	}
</script>

<div class="auth-card">
	{#if isReset}
		<h1 class="auth-title">Reset password</h1>
		<p class="auth-subtitle">We'll email a reset link to your Outlook address.</p>

		<form class="auth-form" on:submit|preventDefault={onSubmit}>
			<label class="field">
				<span class="field-label">College Outlook email</span>
				<input
					class="inputBox"
					type="email"
					name="email"
					autocomplete="email"
					placeholder="you@college.edu"
					bind:value={email}
					disabled={loading}
				/>
			</label>

			{#if errorMessage}
				<p class="error-msg" role="alert">{errorMessage}</p>
			{/if}

			<button type="submit" class="btn-primary" disabled={!canSubmit}>
				{loading ? 'Sending…' : 'Send reset link'}
			</button>

			<button type="button" class="btn-ghost" on:click={toggleReset} disabled={loading}>
				Back to login
			</button>
		</form>
	{:else}
		<h1 class="auth-title">Welcome back</h1>
		<p class="auth-subtitle">Sign in to continue to ARCSAEP.</p>

		<form class="auth-form" on:submit|preventDefault={onSubmit}>
			<label class="field">
				<span class="field-label">Email or username</span>
				<input
					class="inputBox"
					type="text"
					name="identity"
					autocomplete="username"
					placeholder="Email or username"
					bind:value={email}
					disabled={loading}
				/>
			</label>

			<label class="field">
				<span class="field-label">Password</span>
				<input
					class="inputBox"
					type="password"
					name="password"
					autocomplete="current-password"
					placeholder="Password"
					bind:value={password}
					disabled={loading}
				/>
			</label>

			<div class="flex justify-end">
				<button type="button" class="btn-link" on:click={toggleReset} disabled={loading}>
					Forgot password?
				</button>
			</div>

			{#if errorMessage}
				<p class="error-msg" role="alert">{errorMessage}</p>
			{/if}

			<button type="submit" class="btn-primary" disabled={!canSubmit}>
				{buttonText}
			</button>
		</form>
	{/if}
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
		@apply mt-8 space-y-4;
	}

	.field {
		@apply block text-left;
	}

	.field-label {
		@apply mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-500;
	}

	.inputBox {
		@apply h-12 w-full rounded-xl border border-white/10 bg-black/50 px-4 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20 disabled:opacity-50;
	}

	.error-msg {
		@apply text-center text-sm text-red-400;
	}

	.btn-primary {
		@apply w-full rounded-xl bg-red-600 py-3 text-base font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50;
	}

	.btn-ghost {
		@apply w-full py-2 text-sm font-medium text-zinc-400 transition hover:text-white disabled:opacity-50;
	}

	.btn-link {
		@apply text-sm text-zinc-400 transition hover:text-red-400 disabled:opacity-50;
	}
</style>
