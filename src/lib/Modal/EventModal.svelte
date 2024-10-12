<script lang="ts">
  //@ts-nocheck
  import IoMdCloseCircle from "svelte-icons/io/IoMdCloseCircle.svelte";
  import { closeModal } from "svelte-modals";
  import { fly } from "svelte/transition";
  import { onDestroy } from "svelte";

  export let isOpen;
  export let record;

  let visible = false;

  function disableBodyScroll() {
    document.body.style.overflow = 'hidden';
  }

  function enableBodyScroll() {
    document.body.style.overflow = '';
  }

  $: if (isOpen) {
    disableBodyScroll();
  } else {
    enableBodyScroll();
  }

  onDestroy(() => {
    enableBodyScroll();
  });

  setTimeout(() => (visible = true), 100);
</script>

{#if isOpen}
  <div
    role="dialog"
    class="fixed top-0 flex justify-center items-center left-0 right-0 bottom-0
      bg-black bg-opacity-40 backdrop-blur-sm duration-50 transition-all p-52"
    transition:fly|global
  >
    <div class="contents m-0 w-full rounded-3xl">
      <body>
        <div class="actions right-96 fixed z-20 px-10 top-14">
          <button class="size-10" on:click={closeModal}
            ><IoMdCloseCircle /></button
          >
        </div>

        {#each record as image}
          <section class="container">
            <article class="content">
              {image.description}
            </article>
            <div class="px-40 -ml-20">
            <img src={image.url} alt={image} class="border"/>
          </div>
          </section>
        {/each}
      </body>
    </div>
  </div>
{/if}

<style>
  .contents {
    background: rgb(0, 0, 0);
    z-index: 10;
    opacity: 10;
  }

  body {
    height: 650px;
    font-family: sans-serif;
    background-color: rgb(23, 23, 23);
    padding-left: 50px;
    border-radius: 5px;
    overflow-y: scroll;
    padding-top: 30px;
  }

  .container {
    width: 700px;
    height: fit-content;
    position: relative;
    overflow: hidden;
    padding: 0;
    background-color: rgb(23, 23, 23);
    margin: 2px;
  }

  .container img {
    width: 600px;
    height: full;
    transition: all 1s;
    margin: 25px;
    border-radius: 10px;
  }

  .content {
    position: absolute;
    top: 0;
    left: 0;
    width: 30rem;
    height: 30rem;
    padding: 10px;
    /* center the text */
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    color: #fff;
    transition: all 1s;
    background: rgb(23, 23, 23);
    transform: translateX(-100%);
  }

  .container:hover .content {
    transform: translateX(0);
  }

  .container:hover img {
    transform: translateX(100%);
  }
</style>
