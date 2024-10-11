<script lang="ts">
  // @ts-nocheck
  import FaTimes from "svelte-icons/fa/FaTimes.svelte";
  import FaUserSlash from "svelte-icons/fa/FaUserSlash.svelte";
  import { closeModal } from "svelte-modals";
  import { fly, scale } from "svelte/transition";
  export let isOpen;
  export let title;
  import { currentUser, pb } from "../../lib/pocketbase";
  let visible = false;
  setTimeout(() => (visible = true), 100);
  let confirm = "";

  async function delUser() {
    if (confirm == "Confirm") {
      await pb.collection("users").delete($currentUser.id);
      closeModal();
      pb.authStore.clear();
      window.location.href = "/";
    }
  }
</script>

{#if isOpen}
  <div
    role="dialog"
    class="fixed top-0 flex justify-center items-center left-0 right-0 bottom-0
      bg-black bg-opacity-40 backdrop-blur-sm duration-50 transition-all"
    transition:fly|global
  >
    <div
      class="mt-20 min-w-80 rounded-3xl px-8 py-4 contents shadow-2xl shadow-black"
    >
      {#if visible}
        <div class="w-20 mx-auto text-red-600" transition:scale>
          <FaUserSlash />
        </div>
      {:else}
        <div class="h-20">&nbsp;</div>
      {/if}
      <h2 class="text-center text-2xl text-white mb-3 mt-5">{title}</h2>
      <input
        class="h-10 rounded-lg text-center"
        bind:value={confirm}
        placeholder="Confirm"
      />
      <p class="text-center text-lg text-white mb-6 px-5"></p>
      <div class="actions text-center flex flex-col ml-auto mr-auto">
        <button
          class={`text-white font-bold w-40 h-10  mb-3 rounded-md transition-colors duration-150
              ${confirm == "Confirm" ? "bg-red-500 hover:bg-red-400 hover:scale-110" : "bg-gray-600"}`}
          on:click={delUser}>OK</button
        >
        <button
          class="text-red-600 font-bold w-40 h-10 mb-3 rounded-md"
          on:click={closeModal}
          >Cancel
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .contents {
    background: rgb(10, 1, 32);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    pointer-events: auto;
    z-index: 10;
    opacity: 10;
  }
</style>
