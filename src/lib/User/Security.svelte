<script lang="ts">
  import { currentUser, pb } from "../pocketbase";
  import { Modals, closeModal } from "svelte-modals";
  import { openModal } from "svelte-modals";
  import Confirmation from "$lib/Modal/Confirmation.svelte";

  let email: string = $currentUser.email;
  let message: string = "";

  async function deleteAccount() {
    // await pb.collection("users").delete(`${$currentUser.id}`);
    openModal(Confirmation, {
        title: `Type "Confirm" to Delete?`,
        
      });
  }

  async function resetPassword() {
    await pb.collection("users").requestPasswordReset(email);
    message = "Check your Mail for the Reset Link!";
    // setTimeout(message="",12000);
  }

</script>

<div class="security w-3/5">
  <div class="email mb-8">
    <p class="label">Email</p>
    <input class="inputBox pointer-events-none" value={email} />
  </div>

  <div class="border-b-gray-800 border-spacing-5 w-96 border-b"></div>

  <div class="changePass mb-8 mt-8">
    <p class="label">Change Password</p>
    <button
      class="rounded-md p-2 w-52 outline-none text-white bg-red-700"
      on:click={resetPassword}>Change / Reset Password</button
    >
    <p class="text-green-600 mt-3">{message} &nbsp;</p>
  </div>

  <div class="border-b-gray-800 border-spacing-5 w-96"></div>

  <div class="changePass mb-8 mt-5">
    <p class="label">Delete Account</p>
    <button
      class="rounded-md p-2 w-52 outline-none text-white bg-red-700"
      on:click={deleteAccount}>Delete Account</button
    >
  </div>
</div>
<Modals></Modals>

<style>
  .label {
    @apply font-extrabold pb-3 text-gray-200;
  }

  .inputBox {
    @apply bg-primary rounded-md p-2 w-96 outline-none text-white;
  }
</style>
