<script lang="ts">
  // @ts-ignore
  import Carousel from "svelte-carousel";
  const images = [
    {
      url: "https://miro.medium.com/v2/resize:fit:663/1*JncYA4b78C_b_2sVBGPNLg.png",
      description: "hackerrank",
      href: "https://www.hackerrank.com/",
    },
    {
      url: "https://assets.leetcode.com/static_assets/public/images/LeetCode_Sharing.png",
      description: "leetcode",
      href: "https://leetcode.com/",
    },
    {
      url: "https://s.udemycdn.com/meta/default-meta-image-v2.png",
      description: "udemy",
      href: "https://www.udemy.com/",
    },
    {
      url: "https://www.bughunter.me/wp-content/uploads/2023/04/tryhackme-banner.jpg",
      description: "tryhackme",
      href: "https://tryhackme.com/",
    },
    {
      url: "https://miro.medium.com/v2/resize:fit:1100/format:webp/1*1sDyhew8Sm5PdXLgqwppqA.png",
      description: "hackthebox",
      href: "https://www.hackthebox.com/",
    },
    {
      url: "https://www.endpointdev.com/blog/2020/12/svelte-a-compiled-js-framework/banner.png",
      description: "svelte",
      href: "https://svelte.dev/",
    },
    {
      url: "https://www.shapedivider.app/static/assets/images/shape_divider_app_share.png",
      description: "shapedivider",
      href: "https://www.shapedivider.app/",
    },

  ];
  let len = images.length;
  // @ts-ignore
  let carousel; // for calling methods of the carousel instance
  const handleNextClick = () => {
    // @ts-ignore
    carousel.goToNext();
  };
</script>

<Carousel
  bind:this={carousel}
  let:loaded
  particlesToShow={len}
  particlesToScroll={2}
  autoplay
  autoplayDuration={5000}
  arrows={true}
>
    {#each images as src, imageIndex (src)}
      <div class="flex justify-center items-center gap-0 overflow-hidden ">
        {#if loaded.includes(imageIndex)}
        <a href={src.href} class="w-64" target="_blank">
          <img src={src.url} alt={src.description} class="h-20 px-1 w-full rounded-xl object-cover" />
        </a>
        {/if}
      </div>
    {/each}
</Carousel>
