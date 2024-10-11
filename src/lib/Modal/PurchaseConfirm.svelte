<script lang="ts">
  //@ts-ignore
  import FaMoneyBillWave from "svelte-icons/fa/FaMoneyBillWave.svelte";
  //@ts-ignore
  import FaTimes from "svelte-icons/fa/FaTimes.svelte";
  import { closeModal } from "svelte-modals";
  import { fly } from "svelte/transition";
  import { pb, currentUser } from "../../lib/pocketbase";
  import { onMount, onDestroy } from "svelte";
  export let itemId: string = "null";
  export let name: string = "null";
  export let img: string = "null";
  export let cost: number = 0;
  let stock: number;
  export let token: number = 0;
  export let tier: number = 0;
  let recordItem;
  export let storeID: string = "";
  export let isOpen;
  let visible = false;
  let value = "0";

  async function getStock() {
    recordItem = await pb.collection("items").getOne(storeID);
    stock = recordItem.stock;
  }

  async function handleOnChange(event: any) {
    // console.log(event.target.value);
    if (event.target.value == 100) {
      const data = {
        stock: stock - 1,
      };
      // console.log(storeID);
      await pb.collection("items").update(storeID, data); //decrement from store

      const trdata = {
        user: $currentUser.id,
        item: storeID,
      };
      await pb.collection("transaction").create(trdata); //add to transaction db

      const record = await pb
        .collection("data")
        .getFirstListItem(`user = "${$currentUser.id}"`);
      // console.log(record.id);
      const udata = {
        token:token-cost
      };
      await pb.collection("data").update(record.id, udata); //decrement tokens/credits

      closeModal();
      enableBodyScroll();
      // window.location.href="/store";
    }
  }
  onMount(async () => {
    getStock();
  });
  function disableBodyScroll() {
    document.body.style.overflow = 'hidden';
  }

  function enableBodyScroll() {
    document.body.style.overflow = '';
  }

  $: if (isOpen && stock > 0 && token >= cost) {
    disableBodyScroll();
  } else {
    enableBodyScroll();
  }

  onDestroy(() => {
    enableBodyScroll();
  });

  setTimeout(() => (visible = true), 100);
</script>

{#if isOpen && stock > 0 && token >= cost}
  <div
    role="dialog"
    class="fixed top-0 flex justify-center left-0 right-0 bottom-0 duration-50 transition-all
      transform-gpu bg-opacity-50 bg-black z-30"
    transition:fly|global
  >
    <button
      on:click={closeModal}
      class="top-24 right-96 mr-10 absolute text-xl h-12 bottom-0 text-red-500"
    >
      <FaTimes />
    </button>
    <div
      class="mt-20 min-w-80 h-96 rounded-3xl p-4 bg-zinc-900 shadow-2xl grid grid-cols-2 gap-4"
    >
      <div
        class="itemPreview rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-red-500 ...
      my-3"
      >
        <img
          class="object-bottom w-80 h-80 mt-1 mx-1 rounded-3xl"
          src={img}
          alt={itemId}
        />
      </div>
      <div class="details flex flex-col w-56 text-white pt-10">
        <h1>Tier {tier}</h1>
        <h1>{itemId}</h1>
        <h5 class="text-xl tracking-tight text-white font-bold text-wrap">
          {name}
        </h5>
        <div class="mt-2 mb-5 flex items-center justify-between text-white">
          <div class="h-8 flex font-bold text-xl text-green-500">
            <FaMoneyBillWave />&nbsp;
            <span class="text-white">{cost}</span>
          </div>
        </div>
        <h1 class="text-white font-bold text-left">{stock} left!</h1>
        <h1>&nbsp;</h1>
        <div class="confirm">
          <div class="slider">
            <span class="absolute pl-20 font-bold pointer-events-none -mt-1"
              >Slide to Redeem</span
            >
            <input
              type="range"
              min="0"
              max="100"
              bind:value
              on:change={handleOnChange}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    background: transparent;
    cursor: pointer;
    width: 17rem;
  }

  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none; /* Override default look */
    appearance: none;
    border: none;
    border-radius: 100%;
    background-color: white;
    background-image: url("src\\assets\\slider-thumb.png");
    background-position: 2px;
    height: 3.5rem;
    width: 3.5rem;
    z-index: 60px;
    margin-top: -18px;
  }

  .slider {
    background-color: #129f6b;
    border-radius: 10rem;
    height: 4.7rem;
    width: 18.25rem;
    padding: 28px 20px 28px 10px;
  }

  input[type="range"]::-moz-range-thumb {
    border: none;
    border-radius: 100%;
    background-color: white;
    background-image: url("src\\assets\\slider-thumb.png");
    background-position: 2px;
    height: 3.5rem;
    width: 3.5rem;
    z-index: 60px;
  }
</style>
