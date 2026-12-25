<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import { page } from "$app/stores";
  import type { NavItem } from "$lib/types";

  export let items: NavItem[] = [];
  export let open = false;

  let triggerEl: HTMLButtonElement | undefined;
  let closeEl: HTMLButtonElement | undefined;
  let lastPath = "";

  function isActive(item: NavItem, pathname: string): boolean {
    return item.matchPrefix ? pathname.includes(item.href) : pathname === item.href;
  }

  async function openMenu() {
    open = true;
    await tick();
    closeEl?.focus();
  }

  async function closeMenu() {
    if (!open) return;
    open = false;
    await tick();
    triggerEl?.focus();
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && open) {
      closeMenu();
    }
  }

  $: if (typeof document !== "undefined") {
    document.body.style.overflow = open ? "hidden" : "";
  }

  $: if ($page.url.pathname !== lastPath) {
    lastPath = $page.url.pathname;
    if (open) open = false;
  }

  onDestroy(() => {
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
    }
  });
</script>

<svelte:window on:keydown={handleKeydown} />

<button
  bind:this={triggerEl}
  type="button"
  aria-label="Open navigation menu"
  aria-expanded={open}
  aria-controls="mobile-nav-overlay"
  on:click={openMenu}
  class="flex items-center gap-2 rounded-full border-2 border-retro-black bg-retro-white px-4 py-1.5 font-header text-lg text-retro-black shadow-[3px_3px_0px_0px_#232222] transition-transform active:translate-x-[1px] active:translate-y-[1px]">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke-width="2.2"
    stroke="currentColor"
    class="h-5 w-5"
    aria-hidden="true">
    <path
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </svg>
  <span>menu</span>
</button>

{#if open}
  <div
    id="mobile-nav-overlay"
    role="dialog"
    aria-modal="true"
    aria-label="Site navigation"
    class="bg-retro-black/95 fixed inset-0 z-50 flex flex-col justify-between p-6 text-retro-white backdrop-blur-sm">
    <div class="flex items-center justify-between">
      <span class="font-header text-2xl tracking-wide text-retro-white">Tinovation</span>
      <button
        bind:this={closeEl}
        type="button"
        aria-label="Close navigation menu"
        on:click={closeMenu}
        class="flex h-10 w-10 items-center justify-center rounded-full border-2 border-retro-white bg-retro-black font-header text-xl text-retro-white transition-colors hover:bg-retro-white hover:text-retro-black">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="2.2"
          stroke="currentColor"
          class="h-5 w-5"
          aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <nav class="flex flex-col gap-3 py-6 font-header text-4xl">
      {#each items as item}
        {@const active = isActive(item, $page.url.pathname)}
        <a
          href={item.href}
          on:click={() => (open = false)}
          class="w-fit rounded-xl px-3 py-1 transition-colors {active
            ? item.activeClass
            : `text-retro-white ${item.hoverClass}`}">
          {item.label}
        </a>
      {/each}
    </nav>

    <div class="border-retro-gray/40 border-t pt-4 font-header text-base text-retro-lightgray">
      <slot name="footer" />
    </div>
  </div>
{/if}
