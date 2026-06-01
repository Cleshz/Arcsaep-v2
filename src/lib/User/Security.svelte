<script lang="ts">
  import { currentUser, pb } from "../pocketbase";
  import { Modals } from "svelte-modals";
  import { openModal } from "svelte-modals";
  import Confirmation from "$lib/Modal/Confirmation.svelte";

  let email: string = $currentUser.email;
  let message: string = "";

  async function deleteAccount() {
    openModal(Confirmation, {
        title: `Type "Confirm" to Delete?`,
      });
  }

  async function resetPassword() {
    await pb.collection("users").requestPasswordReset(email);
    message = "Check your email for the reset link.";
  }
</script>

<div class="max-w-md space-y-8">
  <div class="field">
    <p class="label">Email</p>
    <input class="inputBox pointer-events-none opacity-80" value={email} readonly />
  </div>

  <div class="field">
    <p class="label">Change password</p>
    <button type="button" class="btn-action" on:click={resetPassword}>
      Send reset link
    </button>
    {#if message}
      <p class="mt-3 text-sm text-emerald-400/90">{message}</p>
    {/if}
  </div>

  <div class="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
    <p class="label text-red-400/90">Danger zone</p>
    <p class="mt-1 text-sm text-zinc-400">
      Permanently delete your account and all associated data.
    </p>
    <button type="button" class="btn-danger mt-4" on:click={deleteAccount}>
      Delete account
    </button>
  </div>
</div>
<Modals></Modals>

<style>
  .label {
    @apply text-xs font-medium uppercase tracking-wider text-zinc-500;
  }

  .field {
    @apply space-y-2;
  }

  .inputBox {
    @apply w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-white outline-none;
  }

  .btn-action {
    @apply rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500;
  }

  .btn-danger {
    @apply rounded-xl border border-red-500/40 bg-red-600/20 px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-600/40 hover:text-white;
  }
</style>
