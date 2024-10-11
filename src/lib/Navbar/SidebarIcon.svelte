<script lang="ts">
  export let icon;
  export let text = "";
</script>

{#if text == "User"}
  <div>
    <svelte:component this={icon} />
  </div>
{:else}
  <div class="sidebar-icon group">
    <svelte:component this={icon} />
    <span class="sidebar-tooltip group-hover:scale-100">
      {text}
    </span>
  </div>
{/if}
