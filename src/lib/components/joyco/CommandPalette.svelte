<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/stores";
  import { onDestroy, onMount, tick } from "svelte";
  import { popConfettiBurst, popTinoCs } from "$lib/confetti";
  import info from "$lib/info";
  import { commandPaletteOpen, closeCommandPalette } from "$lib/joyco/commandPalette";
  import { pendingArcadeGame, type ArcadeGameId } from "$lib/joyco/siteState";
  import showcaseProjects from "$lib/showcase";
  import { activeTheme, allThemes, isThemeActiveForDate, themesUnlocked } from "$lib/theme";

  interface PaletteEntry {
    id: string;
    group: "Navigate" | "Arcade" | "Actions" | "Themes" | "Projects";
    label: string;
    hint: string;
    terminalOnly?: boolean;
    run: () => void | Promise<void>;
  }

  async function launchArcade(game: ArcadeGameId) {
    pendingArcadeGame.set(game);
    if ($page.url.pathname !== "/") {
      await goto("/");
    }
  }

  let query = "";
  let selectedIndex = 0;
  let inputEl: HTMLInputElement | undefined;
  let statusNotice = "";

  const baseEntries: PaletteEntry[] = [
    { id: "nav-home", group: "Navigate", label: "Home", hint: "/", run: () => goto("/") },
    {
      id: "nav-resources",
      group: "Navigate",
      label: "Coding Resources",
      hint: "/resources",
      run: () => goto("/resources"),
    },
    {
      id: "nav-join",
      group: "Navigate",
      label: "Join Tinovation",
      hint: "/join",
      run: () => goto("/join"),
    },
    {
      id: "nav-showcase",
      group: "Navigate",
      label: "Project Showcase",
      hint: "/showcase",
      run: () => goto("/showcase"),
    },
    {
      id: "nav-blogs",
      group: "Navigate",
      label: "Blogs",
      hint: "/blogs",
      run: () => goto("/blogs"),
    },
    {
      id: "nav-leaderboard",
      group: "Navigate",
      label: "Leaderboard",
      hint: "/leaderboard",
      run: () => goto("/leaderboard"),
    },
    {
      id: "nav-partners",
      group: "Navigate",
      label: "Industry Partners",
      hint: "/partners",
      run: () => goto("/partners"),
    },
    {
      id: "arc-bricks",
      group: "Arcade",
      label: "Play Brick Breaker",
      hint: "arcade",
      run: () => launchArcade("bricks"),
    },
    {
      id: "arc-snake",
      group: "Arcade",
      label: "Play Snake",
      hint: "arcade",
      run: () => launchArcade("snake"),
    },
    {
      id: "arc-invaders",
      group: "Arcade",
      label: "Play Space Invaders",
      hint: "arcade",
      run: () => launchArcade("invaders"),
    },
    {
      id: "act-confetti",
      group: "Actions",
      label: "Pop Confetti Burst",
      hint: "celebrate",
      run: () => popConfettiBurst(),
    },
    {
      id: "act-tino",
      group: "Actions",
      label: "Launch Cupertino C's",
      hint: "easter egg",
      run: () => popTinoCs(),
    },
    {
      id: "act-copy-email",
      group: "Actions",
      label: `Copy Club Email (${info.email})`,
      hint: "clipboard",
      run: async () => {
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(info.email);
        }
        statusNotice = `Copied ${info.email}`;
      },
    },
    {
      id: "act-unlock",
      group: "Actions",
      label: "Unlock Seasonal Themes",
      hint: "hack",
      run: () => {
        themesUnlocked.set(true);
        if (typeof window !== "undefined") {
          localStorage.setItem("tino-themes-unlocked", "true");
        }
      },
    },
    ...Object.entries(allThemes).map(([key, theme]) => ({
      id: `theme-${key}`,
      group: "Themes" as const,
      label: `${theme.cursor} Theme: ${theme.displayName}`,
      hint: theme.availableRange,
      terminalOnly: Boolean(theme.terminalOnly),
      run: () => {
        const needsUnlock = !isThemeActiveForDate(key, new Date());
        if (needsUnlock) {
          themesUnlocked.set(true);
        }
        activeTheme.set(theme);
        if (typeof window !== "undefined") {
          if (needsUnlock) {
            localStorage.setItem("tino-themes-unlocked", "true");
          }
          localStorage.setItem("tino-preferred-theme", key);
        }
      },
    })),
    ...showcaseProjects.map((project) => ({
      id: `proj-${project.name}`,
      group: "Projects" as const,
      label: project.name,
      hint: project.authors.join(", "),
      run: () => {
        if (typeof window !== "undefined") {
          window.open(project.main_link, "_blank", "noopener,noreferrer");
        }
      },
    })),
  ];

  $: visibleEntries = baseEntries.filter((item) => !item.terminalOnly || $themesUnlocked);

  $: filtered = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return visibleEntries.slice(0, 12);
    return visibleEntries
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.hint.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  })();

  $: if (selectedIndex >= filtered.length) {
    selectedIndex = Math.max(0, filtered.length - 1);
  }

  $: if ($commandPaletteOpen) {
    statusNotice = "";
    tick().then(() => inputEl?.focus());
  }

  $: if (typeof document !== "undefined") {
    document.body.style.overflow = $commandPaletteOpen ? "hidden" : "";
  }

  async function executeItem(entry: PaletteEntry) {
    await entry.run();
    query = "";
    closeCommandPalette();
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
    if (isCmdK) {
      event.preventDefault();
      commandPaletteOpen.update((v) => !v);
      return;
    }

    if (!$commandPaletteOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeCommandPalette();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length > 0) selectedIndex = (selectedIndex + 1) % filtered.length;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length > 0) {
        selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length;
      }
    } else if (event.key === "Enter" && filtered[selectedIndex]) {
      event.preventDefault();
      executeItem(filtered[selectedIndex]);
    }
  }

  onMount(() => {
    window.addEventListener("keydown", handleWindowKeydown);
    return () => {
      window.removeEventListener("keydown", handleWindowKeydown);
    };
  });

  onDestroy(() => {
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
    }
  });
</script>

{#if $commandPaletteOpen}
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Quick command palette"
    class="bg-retro-black/75 fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 backdrop-blur-sm">
    <button
      type="button"
      aria-label="Close command palette"
      tabindex="-1"
      on:click={closeCommandPalette}
      class="fixed inset-0 cursor-default" />

    <div
      class="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border-2 border-retro-black bg-retro-white text-retro-black shadow-[6px_6px_0px_0px_#232222]">
      <div class="flex items-center gap-2 border-b-2 border-retro-black bg-white px-4 py-3">
        <span class="font-mono text-xs font-bold text-retro-gray">⌘K</span>
        <input
          bind:this={inputEl}
          bind:value={query}
          type="text"
          placeholder="Jump to page, project, theme, or action..."
          aria-label="Search commands"
          class="w-full border-none bg-transparent font-sans text-sm text-retro-black placeholder:text-retro-gray focus:outline-none" />
        <button
          type="button"
          on:click={closeCommandPalette}
          class="rounded border border-retro-black px-1.5 py-0.5 font-mono text-[11px] hover:bg-retro-lightgray">
          ESC
        </button>
      </div>

      <div class="max-h-80 overflow-y-auto p-2">
        {#if filtered.length > 0}
          {#each filtered as entry, i (entry.id)}
            <button
              type="button"
              on:mouseenter={() => (selectedIndex = i)}
              on:click={() => executeItem(entry)}
              class="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors {i ===
              selectedIndex
                ? 'bg-retro-black text-retro-white'
                : 'text-retro-black hover:bg-[#ffd51d]/25'}">
              <span class="flex min-w-0 items-center gap-2">
                <span
                  class="rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase {i ===
                  selectedIndex
                    ? 'border-retro-white/40 text-[#ffd51d]'
                    : 'border-retro-black/30 text-retro-gray'}">
                  {entry.group}
                </span>
                <span class="truncate font-header text-base">{entry.label}</span>
              </span>
              <span class="shrink-0 font-mono text-xs opacity-70">{entry.hint}</span>
            </button>
          {/each}
        {:else}
          <div class="p-6 text-center font-mono text-sm text-retro-gray">No matching commands</div>
        {/if}
      </div>

      <div
        class="border-retro-black/20 bg-retro-lightgray/40 flex items-center justify-between border-t px-4 py-2 font-mono text-[11px] text-retro-gray">
        <span>↑↓ navigate · Enter run</span>
        <span>{statusNotice || "Tinovation Hub"}</span>
      </div>
    </div>
  </div>
{/if}
