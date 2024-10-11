<script lang="ts">
  // @ts-nocheck
  import { currentUser, pb, pbLink } from "$lib/pocketbase";
  import SidebarIcon from "./SidebarIcon.svelte";
  import { Popover, Button } from "flowbite-svelte";
  import MdSettings from "svelte-icons/md/MdSettings.svelte";
  import FaHome from "svelte-icons/fa/FaHome.svelte";
  import FaRunning from "svelte-icons/fa/FaRunning.svelte";
  import FaStoreAlt from "svelte-icons/fa/FaStoreAlt.svelte";
  import FaMedkit from "svelte-icons/fa/FaMedkit.svelte";
  import FaCalendarAlt from "svelte-icons/fa/FaCalendarAlt.svelte";

  import FaTrophy from "svelte-icons/fa/FaTrophy.svelte";
  import FaUserCog from "svelte-icons/fa/FaUserCog.svelte";
  import TiEye from 'svelte-icons/ti/TiEye.svelte'
  import FaSignOutAlt from "svelte-icons/fa/FaSignOutAlt.svelte";
  import FaFacebookMessenger from "svelte-icons/fa/FaFacebookMessenger.svelte";
  import { slide } from "svelte/transition";
  import { onMount } from "svelte";
  let urlParams:string;
  let placement: string = "right";
  let multiplier: number = 1;
  let streak: number = 0;
  

  function signout() {
    // window.location.href = "/";
    pb.authStore.clear();
    window.location.href = "/";
  }

  onMount(async () => {
    urlParams ="/" + window.location.href.toString().split(window.location.host)[1].split("/")[1];
    // console.log(urlParams);
  });

  async function getStreak() {
    // const record = await pb.collection("data").getList(1, 50, {
    //   filter: `user = "${$currentUser.id}"`,
    // });
    // // console.log($currentUser);
    // if (record.items == 0) {
    //   console.log("Empty");
    // } else {
    //   streak = record.items[0].streak;
    //   if (streak < 7) {
    //     multiplier = streak * 0.25 + 1;
    //   } else {
    //     multiplier = 2.5;
    //   }
    // }
  }

  let items = [
    { href: '/', icon: FaHome, text: 'Home' },
    { href: '/challenges', icon: FaRunning, text: 'Challenges' },
    { href: '/tournament', icon: FaTrophy, text: 'Tournament' },
    { href: '/events', icon: FaCalendarAlt, text: 'Events' },
    { href: '/store', icon: FaStoreAlt, text: 'Store' },
    { href: '/chat', icon: FaFacebookMessenger, text: 'Chat' },
    { href: '/help', icon: FaMedkit, text: 'Help' },
    // { href: '/analysis', icon: TiEye, text: 'Analysis' }
  ];

</script>

<div
  class="fixed top-0 left-0 h-screen w-20 m-0 flex flex-col shadow-lg bg-primary text-secondary z-[1]">
<div class="flex flex-col">
  {#each items as { href, icon, text }, index}
    <button type="button" class="flex flex-row items-center w-full">
      <div class={`w-1.5 h-12 mt-1 mr-2 ${href == urlParams ? 'bg-red-600' : ''}`}></div>
      <a href={href} class="flex items-center w-full"><SidebarIcon {icon} text={text} /></a>
    </button>
  {/each}
  {#if $currentUser.isAdmin}
  <button type="button" class="flex flex-row items-center w-full">
    <div class={`w-1.5 h-12 mt-1 mr-2 ${"/analysis" == urlParams ? 'bg-red-600' : ''}`}></div>
    <a href='/analysis' class="flex items-center w-full"><SidebarIcon icon={TiEye} text="Analysis" /></a>
  </button>
  {/if}
</div>

  <div class="flex flex-col items-center h-screen ml-2" >
    <Button
    on:mouseenter={getStreak}
      id="user"
      class="bottom-0 static flex items-center justify-center md:h-14 md:w-14 h-8 w-8 
            mt-auto mb-2 mx-auto bg-red-800 text-white hover:bg-red-800 p-2
             hover:text-white rounded-3xl hover:rounded-xl transition-all duration-100 
             ease-linear cursor-pointer border-2 border-black shadow-lg"
      ><SidebarIcon icon={FaUserCog} text="User" /></Button
    >

    <Popover
      triggeredBy="#user"
      trigger="hover"
      {placement}
      class="ml-2 pl-1 w-60 text-l font-light rounded-lg bg-primary border-none shadow-xl
       shadow-black"
      transition={slide}
    >
      <Button id="streak">
        <button class="userIcon mt-2">
          <div class="w-12 float-left left-24 fixed">
            <img
              class="max-w-8"
              src="https://media.tenor.com/VUH3A7tK-qgAAAAi/dm4uz3-foekoe.gif"
              alt=""
            />
          </div>
          <span class="iconText pt-2 pl-7 mb-4">{streak} days</span>
        </button>
      </Button>

      <Popover
        transition={slide}
        offset="10"
        class="userIcon font-bold ml-8 w- bg-transparent border-none text-white shadow-none"
        triggeredBy="#streak"
        trigger="hover"
        ><p>Current Multiplier</p>
        <span
          class="text-yellow-300 font-extrabold text-lg shadow-yellow-300 pt-0 mt-0"
          >{multiplier}x</span
        ></Popover
      >

      <a class="userIcon mb-0 mt-0" href="/user">
        <div class=" ml-1 text-gray-500">
          <img
            src={$currentUser?.avatar
              ? `${pbLink}/api/files/_pb_users_auth_/${$currentUser?.id}/${$currentUser?.avatar}`
              : `https://api.dicebear.com/8.x/identicon/svg?seed=${$currentUser?.name}`}
            alt=""
            class="h-12 w-12 object-contain rounded-full border-2 border-zinc-700"
          />
        </div>
        <span class="iconText pt-2 pl-1">{$currentUser.username}</span>
      </a>

      <a class="userIcon mb-2 mt-2" href="/me">
        <div
          class="h-10 w-12 float-left text-gray-500 hover:rotate-180 duration-1000"
        >
          <MdSettings />
        </div>
        <span class="iconText pt-1">Settings</span>
      </a>

      <button class="userIcon mb-2 mt-2" on:click={signout}>
        <div class="h-8 w-12 float-left text-gray-500">
          <FaSignOutAlt />
        </div>
        <span class="iconText pt-0">Logout</span>
      </button>
    </Popover>
  </div>
</div>

<style>
  .userIcon {
    display: flex;
    justify-content: flex-start;
  }
  .iconText {
    @apply left-10 text-xl text-left font-bold text-white;
  }
</style>
