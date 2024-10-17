<script lang="ts">
    import { goto } from '$app/navigation';
</script>

<div class="bg-gradient-to-br from-blue-500 to-purple-600 min-h-screen flex flex-col">
  <h1 class="text-5xl font-bold text-white mb-4 drop-shadow-lg py-4 px-6">
    ARCSAEP
  </h1>
  
  <div class="flex flex-col items-center justify-center flex-grow">
    <p class="text-white text-xl mb-6 text-center w-9/12">
      
Welcome to <span class="text-xl font-extrabold">ARCSAEP</span>, the competitive programming platform where your coding skills can win you real rewards! Dive into exciting challenges, compete with coders from around the world, and watch yourself climb the leaderboards.<br/><br/> With rewards up for grabs, every problem you solve brings you closer to victory.<br/><br/><span class="font-extrabold"> Ready to level up your coding and earn awesome rewards?</span><br/><span class="font-extrabold text-2xl">Join ARCSAEP and start competing today!</span> 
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
