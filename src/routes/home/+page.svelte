<script lang="ts">
    import Carousel from "$lib/Carousels/Carousel.svelte";
    import { currentUser, pb } from "$lib/pocketbase";
    import { onMount } from "svelte";
  
    import ChallengesText from "$lib/HomeText/ChallengesText.svelte";
    import HelpText from "$lib/HomeText/HelpText.svelte";
    import StoreText from "$lib/HomeText/StoreText.svelte";
    import TournamentText from "$lib/HomeText/TournamentText.svelte";
    import Leaderboard from "$lib/HomeText/Leaderboard.svelte";
    import AdminCard from "$lib/User/AdminCard.svelte";
    import ThreeDCarousel from "$lib/Carousels/ThreeDCarousel.svelte";
	import Header from "$lib/Navbar/Header.svelte";
  
    let score = "0";
    let token = "0";
  
    let leaderboard: any[] = [];
    let tableRecord: any[] = [];
  
    let active = 1;
  
    async function getUserData() {
      tableRecord = await pb.collection("data").getFullList({
        sort: "-score",
        expand: "user",
      });
      const fullLeaderboard = tableRecord.map((element: any) => ({
        username: element.expand?.user?.username,
        score: element.score,
        token: element.token,
      }));
      tableRecord.forEach((element) => {
        if (element?.expand?.user?.isAdmin) {
          // console.log(element);
        }
      });
      leaderboard = fullLeaderboard.slice(0, 10);
  
      try {
        let flag = 0;
        fullLeaderboard.forEach((element) => {
          if (element.username == $currentUser.username) {
            flag = 1;
            score = element.score;
            token = element.token;
          }
        });
        if (flag == 0) {
          const data = {
            user: $currentUser.id,
            score,
            token,
          };
          const newRecord = await pb.collection("data").create(data);
        }
      } catch (error) {
        // console.error("Error in getUserData:", error);
      }
    }
  
    onMount(async () => {
      getUserData();
    });
  </script>
  
  <section>
    <div>
      <p class="text-xs">&nbsp;</p>
    </div>
    <div class="-mt-4">
      <Header name="ARCSAEP"/>
    </div>
      
    <div class="mt-2 mb-8 border-black z-[999]">
      <Carousel />
    </div>
  
    <main class="flex flex-row justify-between items-center">
      <div
        class="self-start pl-6 center mr-2 mt-0 px-2.5 min-w-40 bg-gray-500 py-2 font-bold
          rounded-xl text-secondary bg-opacity-30 backdrop-blur-md shadow-md"
      >
        <h5>Score: {score}</h5>
        <h5>Token: {token}</h5>
      </div>
  
      <div class="text-white   mt-5">
        <div class="text-gray-100 font-bold text-base 2xl:text-lg">
          <h1 class=" text-xl">&gt; Welcome to ARSAEP</h1>
            <br/><br/>
            Unleash your coding skills and rise to the top!
            <br/><br/>
            Welcome to ARCSAEP, your premier destination for thrilling coding competitions that push your<br/>
            problem - solving abilities to the limit. Join our vibrant community of coders to compete in <br/>
            tournaments and collaborate on solving complex problems. With each challenge you conquer, earn <br/>
            points to elevate your rank on our leaderboard and collect tokens redeemable for exciting rewards <br/>
            in our shop. Experience the thrill of competition, enhance your coding proficiency, and reap the <br/>
            rewards with exclusive prizes and gifts. Start your journey to becoming a coding master today!<br/>
        </div>
      </div>
      <div
        class=" ml-5 bg-gray-500 bg-opacity-30 grid px-10 mr-4
           rounded-xl backdrop-blur-md shadow-md"
      >
        <h1 class="font-bold py-2 text-secondary text-xl">Leader Board</h1>
        <div class="space-y-2 w-40 h-80">
          {#each leaderboard as { username, score }, index}
            <div class="flex justify-between text-left text-sm font-bold">
              {#if username == $currentUser.username}
                <span class=" text-yellow-400"
                  >{index + 1}. {username} (You): <span> </span>{score}</span
                >
              {:else}
                <span class="text-gray-300"
                  >{index + 1}. {username}: <span> </span>{score}</span
                >
              {/if}
            </div>
          {/each}
        </div>
      </div>
    </main>
  </section>
  <section>
    <!-- <video
      src="src\assets\bg_vid.mp4"
      autoplay
      muted
      loop
      class="fixed left-0 top-0 bottom-0 object-cover h-full w-full -z-10"
    ></video> -->
    <ThreeDCarousel />
  </section>
  
  <section>
    <div class="flex flex-row">
      <div class="flex flex-col gap-8 float-start mr-4">
        <h1 class="font-bold underline mt-4 text-2xl text-white">About</h1>
        <button
          on:click={() => (active = 1)}
          class={`aboutButton
          ${active === 1 ? "bg-gray-400 text-white " : "bg-gray-500"}`}
        >
          Challenges
        </button>
  
        <button
          on:click={() => (active = 2)}
          class={`aboutButton
          ${active === 2 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Tournaments
        </button>
  
        <button
          on:click={() => (active = 3)}
          class={`aboutButton
          ${active === 3 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Leaderboards
        </button>
  
        <button
          on:click={() => (active = 4)}
          class={`aboutButton
          ${active === 4 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Store
        </button>
  
        <button
          on:click={() => (active = 5)}
          class={`aboutButton
          ${active === 5 ? "bg-gray-400 text-white" : "bg-gray-500"}`}
        >
          Help
        </button>
      </div>
      <div class="duration-300">
        {#if active == 1}
          <ChallengesText />
        {:else if active == 2}
          <TournamentText />
        {:else if active == 3}
          <Leaderboard />
        {:else if active == 4}
          <StoreText />
        {:else if active == 5}
          <HelpText />
        {:else if active == 0}
          <div class="text-white mt-12 ml-4 container">
            <!-- <AdminCard /> -->
          </div>
        {/if}
      </div>
    </div>
  </section>
  <section>
    <div>
      <p class="text-xs">&nbsp;</p>
    </div>
    <div
      class="text-4xl py-4 px-2 mr-4 rounded-md bg-gradient-to-r from-blue-600 via-indigo-400 to-violet-400"
    >
      Developers
    </div>
    <div class="my-6 flex flex-wrap justify-center gap-10">
      {#each tableRecord as user}
        {#if user.expand.user.isAdmin}
          <AdminCard
            userid={user.user}
            username={user.expand.user.username}
            avatar={user.expand.user.avatar}
            batch={user.expand.user.batch}
            linked={user.expand.user.linkedIn}
          />
        {/if}
      {/each}
    </div>
  </section>
  <style>
    .aboutButton{
      @apply h-20 w-60 mx-0 
          rounded-xl border-2 border-gray-500 bg-opacity-30 backdrop-blur-md shadow-lg text-white
          transition-transform duration-200 flex items-center justify-center font-semibold;
    }
  </style>