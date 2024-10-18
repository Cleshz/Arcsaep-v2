<script lang="ts">
    import Header from '../Navbar/Header.svelte';
    let timer: string = new Date().toLocaleTimeString();
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
	import { Group } from 'flowbite-svelte';
  
    let countdownDate: Date = new Date('2024-12-30T23:59:59');
    let days: number;
    let hours: number;
    let minutes: number;
    let seconds: number;
    let status: string;

    async function register(){
      window.location.href = "/register";
      // goto("/register");
    }
  
    function updateCountdown() {
      const now = new Date().getTime();
      const distance = countdownDate.getTime() - now;
  
  
  
      if (distance > 0) {
  
        days = Math.floor(distance / (1000 * 60 * 60 * 24));
        hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        seconds = Math.floor((distance % (1000 * 60)) / 1000);
        status = "Ongoing";
  
  
  
  
      }
      else{
        days = 0;
        hours = 0;
        minutes = 0;
        seconds = 0;
        status = "Ended";
      }
    }
  
    onMount(() => {
      const interval = setInterval(updateCountdown, 1000);
      return () => clearInterval(interval);
    });
  </script>
  
  <Header name="Tournaments" />
  <!-- currently running -->
  <div class="m-12 mt-10 mb-2 text-3xl font-bold rounded-md">
    <h1
      class="fontcard bg-gradient-to-r from-purple-950 via-purple-800 to-purple-600 px-6 py-6 rounded-md"
    >
      Currently Running:
    </h1>
  </div>
  
  <div class="border-neutral-700 border-2 h-96 m-12 mt-4 rounded-lg">
    <div
      class="  border-yellow-400 border-2 h-16 z-[2] mt-0 rounded-t-md bg-gradient-to-r from-blue-900 via-blue-600 to-blue-400
                font-bold text-3xl py-3 px-6">Rakathon
                {#if status=="Ended"}
                  <span class="no_time text-3xl float-right">Ended</span>
                {:else}
                <span  class="enough_time text-2xl float-right animate-pulse">
                  {#if seconds==undefined}
                  <div class="flex flex-row gap-2 mt-3">
                    <div class="w-4 h-4 rounded-full bg-blue-700 animate-bounce"></div>
                    <div class="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.3s]"></div>
                    <div class="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.5s]"></div>
                  </div>
                  {:else}{days}d {hours}h {minutes}m {seconds}s
                  {/if}  </span>
                {/if}
  
      
    </div>
  
    <script lang="ts">
      // ... other imports and variables ...
    
      async function register() {
        // You can use goto for client-side navigation
        await goto("/register");  // Ensure you import { goto } from '$app/navigation';
      }
    </script>
    
    <div class="flex flex-row">
      <div class="image-tourny h-80 w-0 border-r-0 rounded-b-lg"></div>
      <div class="text-lg m-20 mt-8 w-96">
        Rakathon is a hackathon where tech enthusiasts collaborate to create
        innovative solutions, with mentorship, networking, and prizes enhancing
        the experience.
        <br />
        {#if status == "Ongoing"}
          <button
            class="text-center px-20 py-1 mt-10 mb-5 magic1 transition-colors duration-300 rounded-xl font-bold border border-gray-800"
            on:click={register}
          >
            Register!
          </button>
        {:else}
          <button
            class="text-center px-20 py-1 mt-10 mb-5 magic1 transition-colors duration-300 rounded-xl font-bold border border-gray-800 cursor-not-allowed opacity-50"
            disabled
          >
            Registration Closed
          </button>
        {/if}
      </div>
    </div>
    

  </div>
  
  <div class="m-12 mt-10 mb-2 text-3xl font-bold rounded-md">
    <h1
      class="fontcard bg-gradient-to-r from-slate-700 via-slate-500 to-slate-400 px-6 py-6 rounded-md"
    >
      Upcoming :
    </h1>
  </div>
  
  <div class="text-3xl text-center items-center text flex flex-row m-4">
    <div
      class=" fontcard3 border-neutral-700 border-2 h-96 w-96 m-12 mt-4 py-40 rounded-lg"
    >
      Coming soon...
    </div>
    <div
      class=" fontcard3 border-neutral-700 border-2 h-96 w-96 m-12 mt-4 py-40 rounded-lg"
    >
      Coming soon...
    </div>
  </div>
  
  <style>
    .fontcard {
      color: rgb(0, 0, 0);
      -webkit-text-fill-color: hwb(279 68% 7% / 0.969);
      -webkit-text-stroke-width: 1px;
    }
  
    .fontcard3 {
      color: rgb(0, 0, 0);
      -webkit-text-fill-color: hwb(304 41% 4% / 0.969);
      -webkit-text-stroke-width: 1px;
    }
    .enough_time {
      color: rgb(0, 255, 4);
      -webkit-text-fill-color: rgb(255, 255, 255);
      -webkit-text-stroke-width: 1px;
    }
    .no_time {
      color: rgb(255, 0, 0);
      -webkit-text-fill-color: rgb(107, 17, 17);
      -webkit-text-stroke-width: 1px;
      
    }
  
    .image-tourny {
      background-image: url("/assets/Banners/Banner1.png");
      background-size: contain;
      background-repeat: no-repeat;
      width: 100%;
    }
    .magic1:hover {
      background-color: #6d00a7;
    }
  </style>
  