<script lang="ts">
  //credit={token}
  //@ts-ignore
  import FaTimes from "svelte-icons/fa/FaTimes.svelte";
  import ItemCard from "../ItemCard.svelte";
  export let tier: number;
  export let Items;
  import { closeModal } from "svelte-modals";
  import { fly } from "svelte/transition";
  export let isOpen;
  export let token;
</script>

{#if isOpen}
  <div
    role="dialog"
    class="fixed top-0 flex justify-center items-center left-0 right-0 bottom-0
    bg-black bg-opacity-40 backdrop-blur-sm duration-50 transition-all"
    transition:fly|global
  >
    <div id="tier1">
      <div
        class="grid grid-cols-4 gap-6 mt-10 mr-28 ml-44 bg-zinc-950 rounded-3xl
        pr-10 pl-7 pt-32 border-gray-800 pb-10"
      >
        <div class="top-28 left-96 pl-72 text-3xl text-white absolute">
          <div class="codepen-button">
            <span class="font-bold"> Black Market </span>
          </div>
        </div>
        <button
          on:click={closeModal}
          class="top-28 right-32 absolute text-xl h-12 bottom-0 text-red-500"
        >
          <FaTimes />
        </button>
        {#each Items as item}
          {#if item.tier == tier}
            <ItemCard
              itemId={item.id}
              name={item.name}
              img={item.img}
              cost={item.cost}
              stock={item.stock}
              tier={item.tier}
              {token}
            />
          {/if}
        {/each}
      </div>
    </div>
  </div>
{/if}

<!-- {#if isOpen}
<div id="tier1">
  <h1 class="text-white">TIER I</h1>
  <div class="grid grid-cols-4 gap-4 mr-10">
    {#each allItems as item}
      {#if item.tier == tier}
        <ItemCard
          id={item.id}
          name={item.name}
          img={item.img}
          cost={item.cost}
          stock={item.stock}
        />
        <button
        class="text-white font-bold w-40 h-10 bg-green-500 mb-3 rounded-md
        hover:bg-green-400 hover:scale-110"
        on:click={closeModal}>OK</button
      >
      {/if}
    {/each}
  </div>
</div>
{/if} -->
<style>
  /* Yoinked from CodePen, but improved the animation
so that it is smooth among other more minor things */

  .codepen-button {
    display: block;
    cursor: pointer;
    color: white;
    margin: 0 auto;
    position: relative;
    text-decoration: none;
    font-weight: 600;
    border-radius: 6px;
    overflow: hidden;
    padding: 3px;
    isolation: isolate;
  }

  .codepen-button::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 400%;
    height: 100%;
    background: linear-gradient(
      115deg,
      #4fcf70,
      #fad648,
      #a767e5,
      #12bcfe,
      #44ce7b
    );
    background-size: 25% 100%;
    animation: an-at-keyframe-css-at-rule-that-translates-via-the-transform-property-the-background-by-negative-25-percent-of-its-width-so-that-it-gives-a-nice-border-animation_-We-use-the-translate-property-to-have-a-nice-transition-so-it_s-not-a-jerk-of-a-start-or-stop
      0.75s linear infinite;
    animation-play-state: paused;
    translate: -5% 0%;
    transition: translate 0.25s ease-out;
  }

  .codepen-button::before {
    animation-play-state: running;
    transition-duration: 0.75s;
    translate: 0% 0%;
  }

  @keyframes an-at-keyframe-css-at-rule-that-translates-via-the-transform-property-the-background-by-negative-25-percent-of-its-width-so-that-it-gives-a-nice-border-animation_-We-use-the-translate-property-to-have-a-nice-transition-so-it_s-not-a-jerk-of-a-start-or-stop {
    to {
      transform: translateX(-25%);
    }
  }

  .codepen-button span {
    position: relative;
    display: block;
    padding: 0.5rem 1.5rem;
    font-size: 1.9rem;
    background: #000;
    border-radius: 3px;
    height: 100%;
  }
</style>
