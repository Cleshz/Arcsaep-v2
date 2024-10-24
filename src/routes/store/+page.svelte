<script lang="ts">
    import { onMount } from "svelte";
    import { currentUser, pb } from "$lib/pocketbase";
    import ItemCard from "./ItemCard.svelte";
    // import BlackMarket from "$lib/Modal/BlackMarket.svelte";
    import { Modals, closeModal } from "svelte-modals";
    import { openModal } from "svelte-modals";
    import Header from "../Navbar/Header.svelte";
  
    let score: number = 0;
    let token: number = 0;
    let percent: number = 0;
    let max: number = 10000;
    let active: number = 0;
    let userId: any;
  
    let allItems: any[] = [];
  
    async function getItems() {
      const record = await pb.collection("items").getFullList({
        sort: "tier",
      });
  
      // console.log(record);
      allItems = record.map((element) => ({
        storeID: element.id,
        tier: element.tier,
        id: element.itemID,
        name: element.name,
        img: element.img,
        cost: element.cost,
        stock: element.stock,
      }));
    }
  
    getItems();
  
    async function getUserData() {
      const record = await pb
        .collection("data")
        .getFirstListItem(`user = "${$currentUser.id}"`);
      score = record["score"];
      token = record["token"];
      userId = record.id;
      pb.collection("data").subscribe(userId, function (e) {
        token = e.record.token;
      });
      percent = parseFloat(((score / max) * 100).toFixed(2));
      // console.log(percent/25);
      let tiers = [
        { id: "t1", threshold: 20 },
        { id: "t2", threshold: 40 },
        { id: "t3", threshold: 60 },
        { id: "t4", threshold: 80 },
      ];
  
      tiers.forEach((tier) => {
        const element = document.getElementById(tier.id);
        if (element) {
          const val =
            percent >= tier.threshold
              ? element.removeAttribute("disabled")
              : element.setAttribute("disabled", "");
        }
      });
    }
  
  //   function openTier(tier: number) {
  //   openModal(BlackMarket, {
  //     Items: allItems,
  //     tier,
  //     token,
  //   });
  // }
  
    onMount(async () => {
      getUserData();
    });
  </script>
  
  <div>
    <Header name="Store" />
    <div class="flex items-center mt-6">
      <div
        class="pl-4 center mr-2 px-2.5 w-40 border-2 border-gray-500 bg-gray-500 py-2 font-bold
          rounded-xl text-blue-600 bg-opacity-30 backdrop-blur-md shadow-md"
      >
        <h5>Score: {score}</h5>
        <h5>Token: {token}</h5>
      </div>
  
      <!--simple progress bar, could be better-->
      <div class="flex flex-col mx-2 w-9/12">
        <div class="flex justify-between mb-1">
          <span class="text-base font-medium text-blue-700 dark:text-white"
            >Scorebar</span>
          <span class="text-sm font-medium text-blue-700 dark:text-white">{percent}%</span>
          <!-- <button
            on:click={() => openTier(5)}
            class="absolute right-0 pl-4 top-28 center mr-2 px-2.5 w-40 border-2 border-gray-500
           bg-gray-500 py-2 font-bold h-16
          rounded-full text-blue-600 bg-opacity-30 backdrop-blur-md shadow-md"
            >Night Market</button> -->
        
            
          <!-- <button
            on:click={() => openTier(5)}
            class="absolute right-0 pl-4 top-28 center mr-2 px-2.5 w-40 border-2 border-gray-500
           bg-gray-500 py-2 font-bold h-16
          rounded-full text-blue-600 bg-opacity-30 backdrop-blur-md shadow-md"
            >Black Market</button
          > -->
        </div>
  
        <div class="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
          <div
            class="bg-white h-2.5 rounded-full"
            style="width: {percent}%"
          ></div>
        </div>
      </div>
    </div>
  </div>
  
  <div class="mt-10 flex flex-wrap justify-center items-center gap-12">

    <button
      on:click={() => (active = 1)}
      class={`rounded-md [width:246px] h-96
      ${active === 1 ? "card" : "active:[transform:rotateY(45deg)] duration-500"}`}
      id="t1"
    >
      <div class="card-inner">
        <div class="card-front bronze">
          <p class="font-bold text-4xl cursor-pointer mt-56">Tier I</p>
        </div>
        <div class="card-back">
          <div class="text-2xl font-extrabold text-yellow-400">
            <p>Currently</p>
            <p>Selected</p>
          </div>
        </div>
      </div>
    </button>
  
    <button
      on:click={() => (active = 2)}
      class={`rounded-md [width:246px] h-96
      ${active === 2 ? "card" : "active:[transform:rotateY(45deg)] duration-500"}`}
      id="t2"
    >
      <div class="card-inner">
        <div class="card-front silver">
          <p class="font-bold text-4xl cursor-pointer mt-56">Tier II</p>
        </div>
        <div class="card-back">
          <div class="text-2xl font-extrabold text-yellow-400">
            <p>Currently</p>
            <p>Selected</p>
          </div>
        </div>
      </div>
    </button>
    <button
      on:click={() => (active = 3)}
      class={`rounded-md [width:246px] h-96
      ${active === 3 ? "card" : "active:[transform:rotateY(45deg)] duration-500"}`}
      id="t3"
    >
      <div class="card-inner">
        <div class="card-front gold">
          <p class="font-bold text-4xl cursor-pointer mt-56">Tier III</p>
        </div>
        <div class="card-back">
          <div class="text-2xl font-extrabold text-yellow-400">
            <p>Currently</p>
            <p>Selected</p>
          </div>
        </div>
      </div>
    </button>
  
    <button
      on:click={() => (active = 4)}
      class={`rounded-md [width:246px] h-96
      ${active === 4 ? "card" : "active:[transform:rotateY(45deg)] duration-500"}`}
      id="t4"
    >
      <div class="card-inner">
        <div class="card-front platinum">
          <p class="font-bold text-4xl cursor-pointer mt-56">Tier IV</p>
        </div>
        <div class="card-back">
          <div class="text-2xl font-extrabold text-yellow-400">
            <p>Currently</p>
            <p>Selected</p>
          </div>
        </div>
      </div>
    </button>
    <br />
  </div>
  <div id="tier">
    {#if active != 0}
      <!-- <h1 class="text-white">TIER {active}</h1> -->
      <div class="grid grid-cols-4 gap-16 mr-10 mb-10 mt-5">
        {#each allItems as item}
          {#if item.tier == active && item.tier <= percent / 20}
            <ItemCard
              itemId={item.id}
              name={item.name}
              img={item.img}
              cost={item.cost}
              stock={item.stock}
              {token}
              tier={item.tier}
              storeID={item.storeID}
            />
          {/if}
        {/each}
      </div>
    {/if}
  </div>
  
  <Modals>
  </Modals>
  

  
  <style>
    /* .shopCard {
      @apply w-24 h-48 md:w-60 md:h-96 hover:scale-105 flex justify-center items-center hover:shadow-white
      border-2 border-gray-500 rounded-md bg-gray-500 bg-opacity-30 backdrop-blur-md  text-white flex-col;
    } */
    .card {
      perspective: 1000px;
    }
  
    .card-inner {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.999s;
    }
  
    .card .card-inner {
      transform: rotateY(180deg);
    }
  
    .card-front,
    .card-back {
      position: absolute;
      width: 100%;
      height: 100%;
      backface-visibility: hidden;
    }
  
    .card-front {
      color: #fff;
      display: flex;
      align-items: center;
      border: 4px solid #211f25;
      border-radius: 10px;
      justify-content: center;
      font-size: 24px;
      transform: rotateY(0deg);
    }
  
    .card-back {
      /* background-color: #f08a5d; */
      color: #fff;
      display: flex;
      align-items: center;
      border: 10px solid;
      border-radius: 10px;
      justify-content: center;
      font-size: 24px;
      transform: rotateY(180deg);
    }
  
    .bronze {
      background-image: url(/assets/Tiercards/Bronzecard.png);
    }
    .silver {
      background-image: url(/assets/Tiercards/Silvercard.png);
    }
    .gold {
      background-image: url(/assets/Tiercards/Goldcard.png);
    }
    .platinum {
      background-image: url(/assets/Tiercards/Platinumcard.png);
    }
  </style>
  