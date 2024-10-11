<script lang="ts">
	import {  pb } from '$lib/pocketbase';
	import { Modals, closeModal } from 'svelte-modals';
	import { openModal } from 'svelte-modals';
	import SuccessModal from '$lib/Modal/SuccessModal.svelte';

	let email: string;
	let password: string;
	let errorMessage: string = ' ';
	let buttonText: string = 'Log In';
	let isReset: boolean = false;

	async function login() {
		buttonText = 'Logging In';
		try {
			await pb.collection('users').authWithPassword(email, password);
			password = '';
			email = '';
			errorMessage = '';
      window.location.href = "/home";
		} catch (error) {
			if (error instanceof Error && error.message) {
				if (error.message === 'Something went wrong while processing your request.') {
					errorMessage = 'Enter the credentials!';
				} else if (error.message === 'Failed to authenticate.') {
					errorMessage = 'Incorrect Username or Password!';
				}
			} else {
				errorMessage = 'Unknown error occurred during authentication:';
			}
		}
		buttonText = 'Log In';
	}

	async function resetPassword() {
		try {
			await pb.collection('users').requestPasswordReset(email);
			email = '';
			openModal(SuccessModal, {
				title: 'Success!',
				message: 'Check your Mail for the Reset Link!'
			});
		} catch (error) {
			if (
				error instanceof Error &&
				error.message &&
				error.message === 'An error occurred while validating the form.'
			) {
				// alert("Enter your Outlook ID");
				errorMessage = 'Please enter a valid email';
			}
		}
	}

	function toggleReset() {
		isReset = !isReset;
		email = '';
		password = '';
		errorMessage = ' ';
	}
</script>

<div class="absolute left-0 right-0 m-auto my-12 h-fit w-96 py-28 text-center font-bold text-white">
	{#if isReset}
		<!-- <h1 class="text-4xl">Reset Password</h1> -->
		<br />
		<p class="pb-6 pt-8 text-2xl font-bold">Outlook Mail</p>
		<input class="inputBox" type="email" placeholder="Your Email" bind:value={email} />
		{#if errorMessage}
			<p style="color: #ff3333; text-align: center;">&nbsp;{errorMessage}</p>
		{/if}
		<button
			class="pt-6 text-3xl transition-colors duration-300 hover:text-red-600"
			on:click={resetPassword}>Reset Password</button
		><br />
		<button
			class="pt-4 text-sm transition-colors duration-300 hover:text-red-600"
			on:click={toggleReset}>Back to Login</button
		>
	{:else}
		<h1 class="text-4xl text-red-600">Welcome Back</h1>
		<br />
		<form on:submit|preventDefault>
			<p class="pb-4 pt-8 text-2xl font-bold">Email or Username</p>
			<input class="inputBox" type="text" placeholder="Email ID or Username" bind:value={email} />

			<p class="pb-4 pt-6 text-2xl">Password</p>
			<input class="inputBox" type="password" placeholder="Password" bind:value={password} /><br />
			<p
				class="cursor-pointer text-sm transition-colors duration-300 hover:text-red-600"
				on:click={toggleReset}
			>
				Forgot Password?
			</p>
			<br />
			<p style="color: #ff3333; text-align: center;">&nbsp;{errorMessage}</p>
			<button
				class="pt-2 text-2xl transition-colors duration-300 hover:text-red-600"
				on:click={login}>{buttonText}</button
			>
		</form>
	{/if}
</div>
<Modals>
	<!-- <div slot="backdrop" class="backdrop" on:click={closeModal} /> -->
</Modals>

<style>
	.inputBox {
		@apply h-14 w-full rounded-lg border border-gray-700 bg-black bg-transparent text-center text-xl text-white outline-none;
	}
</style>
