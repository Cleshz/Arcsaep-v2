<script lang="ts">
    import Profile from "$lib/User/Profile.svelte";
    import Security from "$lib/User/Security.svelte";
    import Header from "../Navbar/Header.svelte";
    let active: number = 0;
    let currentTab: string="User Settings > Profile";
  </script>
  
  <Header name="ARCSAEP"/>
  <h1 class="text-white font-bold text-4xl mt-6 mb-4 ml-4">{currentTab}</h1>
  <div class="flex flex-col gap-3 float-start">
    <button
      on:click={() => (active = 0, currentTab="User Settings > Profile")}
      class={`w-40 h-20 font-bold text-lg rounded-3xl my-3 transition-colors duration-700 
      hover:bg-red-600 hover:text-white
      ${active === 0 ? "bg-red-700 text-white " : "bg-gray-600"}`}>
      Profile
    </button>
    <button
      on:click={() => (active = 1, currentTab="User Settings > Security")}
      class={`w-40 h-20 font-bold text-lg rounded-3xl my-3 transition-colors duration-700
      hover:bg-red-600 hover:text-white
      ${active === 1 ? "bg-red-700 text-white" : "bg-gray-600"}`}>
      Security
    </button>
    <!-- <button
      on:click={() => (active = 2, currentTab="User Settings > Settings")}
      class={`w-40 h-20 font-bold text-lg rounded-3xl my-3 transition-colors duration-700
      hover:bg-red-600 hover:text-white
      ${active === 2 ? "bg-red-700 text-white" : "bg-gray-600"}`}>
      Settings
    </button> -->
  </div>
  <div class="ml-52 mt-10 transition-all duration-300">
    {#if active == 0}
      <Profile />
    {:else if active == 1}
      <Security/>
    {/if}
  </div>
  