<script>
  //@ts-ignore
  import MdInsertEmoticon from "svelte-icons/md/MdInsertEmoticon.svelte";
  import { EmojiButton } from "@joeattardi/emoji-button";
  import { createEventDispatcher } from "svelte";

  const dispatch = createEventDispatcher();

  const picker = new EmojiButton();
  /**
   * @type {HTMLElement}
   */
  let trigger;

  picker.on("emoji", (selection) => {
    dispatch("change", selection);
  });
  picker.setTheme("dark");

  function togglePicker() {
    picker.togglePicker(trigger);
  }
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<!-- svelte-ignore a11y-click-events-have-key-events -->
<div class="text-zinc-400 transition hover:text-red-400" bind:this={trigger} on:click={togglePicker}>
  <div class="h-6 w-6 sm:h-7 sm:w-7"><MdInsertEmoticon /></div>
</div>
