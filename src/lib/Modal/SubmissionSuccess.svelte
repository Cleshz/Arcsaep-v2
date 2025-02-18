<script lang="ts">
    // @ts-ignore
    import FaCheck from "svelte-icons/fa/FaCheck.svelte";
    import { closeModal } from "svelte-modals";
    import { fly, scale } from "svelte/transition";
    export let isOpen;
    export let title;
    export let message;
    let visible = false;
    setTimeout(() => (visible = true), 100);
    function redirect(){
        closeModal()
        window.location.href='/challenges'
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
        class="mt-20 min-w-80 rounded-3xl p-4 contents shadow-2xl shadow-black"
      >
        {#if visible}
          <div class="w-20 mx-auto text-green-600" transition:scale>
            <FaCheck />
          </div>
          {:else}
          <div class="h-20">&nbsp;</div>
        {/if}
        <h2 class="text-center text-4xl text-white mb-3 mt-5">{title}</h2>
        <p class="text-center text-lg text-white mb-6 px-5">{message}</p>
        <p class="text-center text-lg text-white mb-6 px-5 text-wrap w-96">Press the button below to redirect back to Challenges</p>
        <div class="actions text-center">
          <button
            class="text-white font-bold w-40 h-10 bg-green-500 mb-3 rounded-md
            hover:bg-green-400 hover:scale-110"
            on:click={redirect}>OK</button
          >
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
  