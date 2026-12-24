<script>
  import { onMount } from "svelte";
  import { Page, Block, Link } from "framework7-svelte";
  import CustomNavbar from "../assets/navbar.svelte";

  import store from "../js/store";
  import { profile } from "../data/profile";
  import { paragraphs } from "../js/markdown";
  const isIOS = store.getters.isIOS.value;

  import imageMeSrc from "../../static/Portfolio/ImageMe.webp";
  import bgImageSrc from "../../static/Portfolio/winter.webp";

  let bgVideoSrc = "";
  let fallbackLevel = 0;

  let bgVideoModule;

  let showShort = false;

  onMount(async () => {
    if (isIOS) {
      bgVideoModule = await import("../../static/Portfolio/winter.mp4");
    } else {
      bgVideoModule = await import("../../static/Portfolio/winter.webm");
    }
    bgVideoSrc = bgVideoModule.default;

    const video = document.createElement("video");
    video.src = bgVideoModule.default;
    video.onerror = async () => {
      fallbackLevel++;
    };
    video.oncanplay = () => {
      fallbackLevel = 0;
    };
    const image = new Image();
    image.src = bgImageSrc;
    image.onerror = () => {
      fallbackLevel++;
    };
  });
</script>

<Page name="portfolio" class="text-left">
  <!-- Portfolio Intro -->
  <Block class="flex flex-col md:grid md:grid-cols-2 overflow-hidden my-0">
    <CustomNavbar pageName="Portfolio" {fallbackLevel} />
    {#if fallbackLevel === 0}
      <video
        src={bgVideoSrc}
        autoplay
        muted
        loop
        playsinline
        class="absolute top-0 left-0 w-full h-full object-cover z-0"
      ></video>
    {:else if fallbackLevel === 1}
      <img
        src={bgImageSrc}
        alt="Could not load image"
        class="absolute top-0 left-0 w-full h-full object-cover z-0"
        aria-hidden="true"
      />
    {/if}

    <div class="absolute top-0 left-0 w-full h-full z-10 overlay"></div>

    <div class="z-20 flex justify-center items-center p-10 mb-10 col-start-1">
      <img
        src={imageMeSrc}
        alt="Could not load image"
        class="rounded-full border-4 border-white w-40 md:w-1/2 object-cover"
        aria-hidden="true"
      />
    </div>

    <div class="z-20 flex flex-col justify-end mb-20">
      <div class={fallbackLevel >= 2 ? "" : "text-white"}>
        <h2 class="text-4xl md:text-7xl tracking-tight">
          Henri<br />Karba
        </h2>
        <p
          class="mt-4 text-sm md:text-base uppercase tracking-[0.25em] opacity-80"
        >
          {profile.role}
        </p>
        <p class="mt-3 text-base md:text-lg opacity-90 max-w-md">
          {profile.tagline}
        </p>
        <Link
          href="/contact/"
          class="mt-6 inline-flex items-center gap-2 px-5 py-2 rounded-full ring-1 ring-current text-sm w-fit hover:opacity-80 transition-opacity"
        >
          Get in touch <i class="fas fa-arrow-right text-xs"></i>
        </Link>
      </div>
    </div>
  </Block>

  <!-- Portfolio About Me -->
  <Block class="grid grid-cols-1 md:grid-cols-2 p-4 md:p-20 my-0">
    <div class="md:ml-10 mb-5 md:mb-0">
      <p class="eyebrow mb-3">About</p>
      <h3 class="text-2xl md:text-3xl tracking-tight">About Me</h3>
    </div>
    <div class="text-lg">
      <button
        type="button"
        on:click={() => (showShort = !showShort)}
        aria-expanded={showShort}
        class="group mb-8 inline-flex items-center gap-2 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
      >
        <i
          class="fas {showShort
            ? 'fa-book-open'
            : 'fa-bolt'} text-xs opacity-70"
        ></i>
        {showShort
          ? "On second thought, give me the full story"
          : "Don't like reading much? Click for the short version"}
      </button>

      {#each paragraphs(showShort ? profile.aboutShort : profile.about) as text}
        <p class="mb-5">{@html text}</p>
      {/each}
    </div>
  </Block>
</Page>

<style>
  @media (prefers-color-scheme: dark) {
    .overlay {
      background-color: rgba(0, 0, 0, 0.3);
    }
  }
</style>
