<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import Magnetic from "$lib/components/joyco/Magnetic.svelte";

  let progress = 0;
  let showTop = false;

  function updateScroll() {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    showTop = scrollTop > 420;
  }

  function scrollToTop() {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  onMount(() => {
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
  });

  onDestroy(() => {
    if (typeof window !== "undefined") {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    }
  });
</script>

<!-- Top scroll progress hairline -->
<div
  aria-hidden="true"
  class="pointer-events-none fixed left-0 top-0 z-40 h-1 w-full bg-transparent">
  <div
    class="h-full bg-gradient-to-r from-[#ffd51d] via-rose-400 to-sky-400 transition-[width] duration-75"
    style={`width: ${(progress * 100).toFixed(2)}%`} />
</div>

{#if showTop}
  <div class="fixed bottom-6 left-6 z-40">
    <Magnetic strength={0.25}>
      <button
        type="button"
        on:click={scrollToTop}
        aria-label="Scroll back to top"
        class="flex items-center gap-1.5 rounded-full border-2 border-retro-black bg-retro-white px-3.5 py-2 font-header text-sm font-bold text-retro-black shadow-[3px_3px_0px_0px_#232222] transition-transform hover:-translate-y-0.5 active:translate-y-0">
        <span>↑</span>
        <span>top</span>
      </button>
    </Magnetic>
  </div>
{/if}
