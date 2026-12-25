<script lang="ts">
  import Footer from "$lib/components/Footer.svelte";
  import Navbar from "$lib/components/Navbar.svelte";
  import ThemeSwitcher from "$lib/components/ThemeSwitcher.svelte";
  import CustomCursor from "$lib/components/CustomCursor.svelte";
  import KonamiCode from "$lib/components/KonamiCode.svelte";
  import CommandPalette from "$lib/components/joyco/CommandPalette.svelte";
  import CuttingMatTray from "$lib/components/joyco/CuttingMatTray.svelte";
  import ScrollProgress from "$lib/components/joyco/ScrollProgress.svelte";
  import ThemeBackground from "$lib/components/joyco/ThemeBackground.svelte";
  import { activeTheme, getThemeCraftMode, initTheme } from "$lib/theme";
  import { initializeScrollAtTop } from "$lib/scroll.js";
  import "../app.css";
  import { page } from "$app/stores";
  import { onMount } from "svelte";

  onMount(() => {
    initializeScrollAtTop(window);
    initTheme();
  });

  $: craftThemeMode = getThemeCraftMode($activeTheme.name);

  $: if (typeof document !== "undefined" && $activeTheme) {
    document.documentElement.style.setProperty("--color-retro-black", $activeTheme.colors.black);
    document.documentElement.style.setProperty("--color-retro-gray", $activeTheme.colors.gray);
    document.documentElement.style.setProperty(
      "--color-retro-lightgray",
      $activeTheme.colors.lightgray
    );
    document.documentElement.style.setProperty("--color-retro-white", $activeTheme.colors.white);
  }
</script>

<CustomCursor />
<KonamiCode />
<CommandPalette />
<ScrollProgress />

{#if craftThemeMode}
  <ThemeBackground mode={craftThemeMode} />
{/if}

<div class="flex min-h-screen flex-col">
  <Navbar />

  {#if $page.url.pathname !== "/"}
    <div class="h-28 md:h-32" />
  {/if}

  <slot />

  {#if $page.url.pathname !== "/"}
    <Footer />
  {/if}

  <ThemeSwitcher />

  {#if $activeTheme.name === "cuttingmat"}
    <CuttingMatTray />
  {/if}
</div>
