<script lang="ts">
  //@ts-ignore
  import FaMoneyBillWave from "svelte-icons/fa/FaMoneyBillWave.svelte";
  import PurchaseConfirm from "$lib/Modal/PurchaseConfirm.svelte";
  import { openModal } from "svelte-modals";
  import { pb, currentUser } from "$lib/pocketbase";
  export let itemId: string = "null";
  export let name: string = "null";
  export let img: string = "null";
  export let cost: number = 0;
  export let stock: number = 0;
  export let token: number = 0;
  export let tier: number = 0;
  export let storeID: string="";
  let disabled = false;

  pb.collection("items").subscribe(storeID, function (e) {
      // console.log(e.action);
      stock=(e.record.stock);
    });


  async function openShop() {

    openModal(PurchaseConfirm, {
      itemId,
      name,
      img,
      cost,
      token,
      tier,
      storeID
    });
  }
</script>

<button
  class={`bg-primary w-72 p-1 rounded-xl
            ${tier == 5 ? "card" : ""}`}
  on:click={openShop}
  {disabled}
>
  <div class="bg-primary w-full rounded-xl z-10">
    <div class="relative bg-primary flex h-60 overflow-hidden rounded-xl">
      <img class="object-bottom w-full mt-4 mx-6 rounded-2xl" src={img} alt={itemId} />
      {#if token < cost}
        <div
          class="absolute mt-24 left-4 text-center rotate-12 text-red-600 text-2xl font-extrabold"
        >
          INSUFFICIENT FUNDS
        </div>
      {/if}

      <span
        class="absolute top-0 left-0 m-2 rounded-full bg-black px-2 text-center text-sm
      font-medium text-white"
      >
        {itemId}</span
      >
    </div>
    <div class="mt-4 px-5 pb-5">
      <h5 class="text-xl tracking-tight text-white font-bold">
        {name}
      </h5>

      <div class="mt-2 mb-5 flex items-center justify-between text-white">
        <div class="h-7 flex font-bold text-xl text-green-500">
          <FaMoneyBillWave />&nbsp;
          <span class="text-white">{cost}</span>
        </div>

        {#if stock == 0}
          <h1 class=" line-through text-red-600">Redeem</h1>
        {:else}
          <button class="text-green-400 font-bold text-lg">Redeem</button>
        {/if}
      </div>
      {#if stock == 0}
        <h1 class="text-red-600 font-bold">Out of Stock!</h1>
      {:else}
        <h1 class="text-white font-bold text-left">{stock} left!</h1>
      {/if}
    </div>
  </div>
</button>

<!-- <Modals></Modals> -->

<style>
  .card {
    background: #07182e;
    position: relative;
    display: flex;
    place-content: center;
    place-items: center;
    overflow: hidden;
  }

  .card::before {
    content: "";
    position: absolute;
    width: 100px;
    background-image: linear-gradient(
      180deg,
      rgb(0, 183, 255),
      rgb(255, 48, 255)
    );
    height: 130%;
    animation: rotBGimg 3s linear infinite;
    transition: all 0.2s linear;
  }

  @keyframes rotBGimg {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }

  .card::after {
    content: "";
    position: absolute;
    background: #07182e;

    inset: 5px;
    border-radius: 15px;
  }
  /* .card:hover:before {
  background-image: linear-gradient(180deg, rgb(81, 255, 0), purple);
  animation: rotBGimg 3.5s linear infinite;
} */
</style>
