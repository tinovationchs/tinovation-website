<script lang="ts">
  import { page } from "$app/stores";
  import info from "$lib/info";
  import type { NavItem } from "$lib/types";
  import MobileMenu from "$lib/components/joyco/MobileMenu.svelte";
  import { openCommandPalette } from "$lib/joyco/commandPalette";

  const navItems: NavItem[] = [
    { href: "/", label: "home", activeClass: "text-amber-700", hoverClass: "hover:text-amber-700" },
    {
      href: "/resources",
      label: "resources",
      activeClass: "text-pink-700",
      hoverClass: "hover:text-pink-700",
      matchPrefix: true,
    },
    {
      href: "/join",
      label: "join",
      activeClass: "text-rose-700",
      hoverClass: "hover:text-rose-700",
    },
    {
      href: "/showcase",
      label: "showcase",
      activeClass: "text-blue-700",
      hoverClass: "hover:text-blue-700",
    },
    {
      href: "/blogs",
      label: "blogs",
      activeClass: "text-emerald-700",
      hoverClass: "hover:text-emerald-700",
      matchPrefix: true,
    },
    {
      href: "/leaderboard",
      label: "leaderboard",
      activeClass: "text-purple-700",
      hoverClass: "hover:text-purple-700",
    },
    {
      href: "/partners",
      label: "partners",
      activeClass: "text-orange-700",
      hoverClass: "hover:text-orange-700",
    },
  ];

  function isActive(item: NavItem, pathname: string): boolean {
    return item.matchPrefix ? pathname.includes(item.href) : pathname === item.href;
  }
</script>

<div class="fixed z-30 flex w-full flex-col items-center gap-3 px-4 py-4">
  <!-- Desktop pill navigation -->
  <nav
    aria-label="Primary navigation"
    class="text-semibold hidden max-w-[calc(100vw-2rem)] flex-row items-center justify-center gap-x-8 rounded-3xl bg-retro-white px-10 py-1.5 font-header text-2xl opacity-95 shadow-md shadow-transparent transition ease-in hover:-translate-y-0.5 hover:shadow-retro-white md:flex">
    {#each navItems as item}
      {@const active = isActive(item, $page.url.pathname)}
      <a href={item.href} class="transition ease-in {active ? item.activeClass : item.hoverClass}">
        {item.label}
      </a>
    {/each}
    <button
      type="button"
      on:click={openCommandPalette}
      aria-label="Open quick command palette"
      title="Quick search & actions (⌘K)"
      class="rounded-lg border-2 border-retro-black bg-yellow-200 px-2 py-0.5 font-mono text-xs font-bold text-retro-black transition-transform hover:-translate-y-0.5">
      ⌘K
    </button>
  </nav>

  <!-- Mobile menu trigger + compact meeting pill -->
  <div class="flex w-full items-center justify-between gap-2 md:hidden">
    <div class="flex items-center gap-2">
      <MobileMenu items={navItems}>
        <div slot="footer">
          {info.school_year} meetings:
          <span class="text-sky-400">{info.meeting_day}</span>
          @ {info.meeting_time}, {info.meeting_room}
        </div>
      </MobileMenu>
      <button
        type="button"
        on:click={openCommandPalette}
        aria-label="Open quick command palette"
        class="rounded-full border-2 border-retro-black bg-yellow-200 px-2.5 py-1.5 font-mono text-xs font-bold text-retro-black shadow-[2px_2px_0px_0px_#232222]">
        ⌘K
      </button>
    </div>

    <div
      class="rounded-full border-2 border-retro-black bg-retro-white px-3 py-1 font-header text-sm text-retro-black shadow-[2px_2px_0px_0px_#232222] sm:text-base">
      <span class="text-sky-600">{info.meeting_day}</span> @ {info.meeting_time}, {info.meeting_room}
    </div>
  </div>

  <!-- Desktop meeting pill -->
  <div class="hidden rounded-3xl bg-retro-white px-4 py-1 font-header text-2xl md:block">
    {info.school_year} meetings:
    <span class="text-sky-600">{info.meeting_day}</span>
    @ {info.meeting_time}, {info.meeting_room}
  </div>
</div>
