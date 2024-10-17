<script lang="ts">
    import { goto } from '$app/navigation';
</script>

<div class="bg-gradient-to-br from-blue-500 to-purple-600 min-h-screen flex flex-col">
  <h1 class="text-5xl font-bold text-white mb-4 drop-shadow-lg py-4 px-6">
    ARCSAEP
  </h1>
  
  <div class="flex flex-col items-center justify-center flex-grow">
    <p class="text-white text-xl mb-6 text-center">
      Host Exciting Coding Competitions
    </p>
    <button
      class="px-8 py-4 text-lg font-semibold text-white bg-black rounded-lg shadow-lg hover:bg-blue-300 hover:text-black focus:outline-none focus:ring-2 focus:ring-green-300 transition duration-200"
      on:click={() => {
        console.log("Join Now button clicked!");
        goto('/login'); 
      }}
    >
      Join Now
    </button>
  </div>
</div>

<style>
  
</style>
