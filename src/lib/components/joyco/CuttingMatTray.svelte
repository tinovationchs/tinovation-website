<script lang="ts">
  import {
    clearCuttingMatCount,
    cuttingMatChalkColor,
    cuttingMatSnap,
    cuttingMatSupplyKind,
    cuttingMatTool,
    type ChalkColorKey,
    type CraftSupplyKind,
    type CuttingMatTool,
  } from "$lib/joyco/siteState";

  const tools: { id: CuttingMatTool; label: string }[] = [
    { id: "screwdriver", label: "Screwdriver" },
    { id: "chalk", label: "Chalk" },
    { id: "knife", label: "Craft knife" },
    { id: "tape", label: "Masking tape" },
    { id: "note", label: "Sticky note" },
    { id: "glue", label: "Craft glue" },
    { id: "craft", label: "Craft supplies" },
    { id: "eraser", label: "Eraser" },
  ];

  const chalkColors: { id: ChalkColorKey; hex: string; label: string }[] = [
    { id: "white", hex: "#f8fafc", label: "White chalk" },
    { id: "gold", hex: "#ffd51d", label: "Gold chalk" },
    { id: "sky", hex: "#7dd3fc", label: "Sky chalk" },
    { id: "rose", hex: "#fda4af", label: "Rose chalk" },
  ];

  const supplyKinds: { id: CraftSupplyKind; label: string }[] = [
    { id: "button", label: "Buttons" },
    { id: "eye", label: "Googly eyes" },
    { id: "pom", label: "Pom-poms" },
    { id: "gem", label: "Stars & gems" },
  ];
</script>

<aside
  aria-label="Cutting mat tools"
  class="cutting-mat-tray bg-retro-white/95 fixed bottom-6 left-3 z-40 flex max-w-[calc(100vw-6rem)] flex-row flex-wrap items-center gap-1 rounded-2xl border-2 border-retro-black p-1.5 text-retro-black shadow-[4px_4px_0px_0px_#232222] backdrop-blur-sm md:bottom-auto md:left-4 md:top-1/2 md:max-w-none md:-translate-y-1/2 md:flex-col md:flex-nowrap md:gap-1.5 md:p-2">
  {#each tools as tool}
    {@const active = $cuttingMatTool === tool.id}
    <button
      type="button"
      title={tool.label}
      aria-label={tool.label}
      aria-pressed={active}
      on:click={() => cuttingMatTool.set(tool.id)}
      class="group relative flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-all md:h-10 md:w-10
        {active
        ? 'translate-x-[1px] translate-y-[1px] border-retro-black bg-[#ffd51d] text-[#232222] shadow-none'
        : 'border-retro-black/25 bg-retro-white hover:border-retro-black hover:shadow-[2px_2px_0px_0px_#232222]'}">
      {#if tool.id === "screwdriver"}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M4 4L8 5.8L9.6 9.6L5.8 8L4 4Z"
            fill="#9CA3AF"
            stroke="#232222"
            stroke-width="1.2" />
          <path d="M8.5 8.5L13.5 13.5" stroke="#6B7280" stroke-width="2.4" stroke-linecap="round" />
          <rect
            x="12"
            y="14"
            width="6"
            height="11"
            rx="2.6"
            transform="rotate(-45 15 14)"
            fill="#FFD51D"
            stroke="#232222"
            stroke-width="1.4" />
        </svg>
      {:else if tool.id === "chalk"}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect
            x="10.5"
            y="6"
            width="6"
            height="16"
            rx="1.6"
            transform="rotate(-40 13.5 14)"
            fill="#F8FAFC"
            stroke="#232222"
            stroke-width="1.5" />
          <rect
            x="10.5"
            y="12"
            width="6"
            height="7"
            transform="rotate(-40 13.5 14)"
            fill="#38BDF8"
            opacity="0.7" />
        </svg>
      {:else if tool.id === "knife"}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M4 4L10.5 7.5L7.5 10.5L4 4Z"
            fill="#E5E7EB"
            stroke="#232222"
            stroke-width="1.2" />
          <path d="M9 9L22 22" stroke="#9CA3AF" stroke-width="3.6" stroke-linecap="round" />
          <path d="M9 9L22 22" stroke="#232222" stroke-width="1.2" stroke-linecap="round" />
        </svg>
      {:else if tool.id === "tape"}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="13" cy="14" r="7.5" fill="#FDE68A" stroke="#232222" stroke-width="1.5" />
          <circle cx="13" cy="14" r="3" fill="#ECDFC8" stroke="#232222" stroke-width="1.2" />
          <path
            d="M18.5 10.5L24 8V13.5L19.5 15"
            fill="#FEF3C7"
            stroke="#232222"
            stroke-width="1.2" />
        </svg>
      {:else if tool.id === "note"}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M6 6H22V18L18 22H6V6Z"
            fill="#FEF08A"
            stroke="#232222"
            stroke-width="1.5"
            stroke-linejoin="round" />
          <path d="M18 22V18H22" stroke="#232222" stroke-width="1.3" stroke-linejoin="round" />
        </svg>
      {:else if tool.id === "glue"}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M4 4L10 6.5L6.5 10L4 4Z" fill="#FB923C" stroke="#232222" stroke-width="1.2" />
          <rect
            x="8"
            y="10"
            width="10"
            height="14"
            rx="3.5"
            transform="rotate(-45 13 13)"
            fill="#FFFFFF"
            stroke="#232222"
            stroke-width="1.5" />
          <rect
            x="9.5"
            y="15"
            width="7"
            height="5"
            rx="1"
            transform="rotate(-45 13 13)"
            fill="#FFD51D" />
        </svg>
      {:else if tool.id === "craft"}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="8.5" fill="#FB7185" stroke="#232222" stroke-width="1.5" />
          <circle cx="14" cy="14" r="6" stroke="#232222" stroke-opacity="0.28" stroke-width="1" />
          <circle cx="12" cy="12" r="1.2" fill="#232222" />
          <circle cx="16" cy="12" r="1.2" fill="#232222" />
          <circle cx="12" cy="16" r="1.2" fill="#232222" />
          <circle cx="16" cy="16" r="1.2" fill="#232222" />
        </svg>
      {:else}
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect
            x="7"
            y="9"
            width="14"
            height="10"
            rx="2"
            transform="rotate(-25 14 14)"
            fill="#FDA4AF"
            stroke="#232222"
            stroke-width="1.5" />
          <rect
            x="14"
            y="9"
            width="7"
            height="10"
            rx="1.5"
            transform="rotate(-25 14 14)"
            fill="#93C5FD"
            stroke="#232222"
            stroke-width="1.4" />
        </svg>
      {/if}
    </button>
  {/each}

  {#if $cuttingMatTool === "chalk"}
    <div class="mx-0.5 flex flex-row items-center gap-1 md:my-0.5 md:grid md:grid-cols-2">
      {#each chalkColors as c}
        <button
          type="button"
          title={c.label}
          aria-label={c.label}
          aria-pressed={$cuttingMatChalkColor === c.id}
          on:click={() => cuttingMatChalkColor.set(c.id)}
          class="h-4 w-4 rounded-full border border-retro-black transition-transform {$cuttingMatChalkColor ===
          c.id
            ? 'scale-110 ring-2 ring-[#232222]'
            : 'opacity-75 hover:opacity-100'}"
          style="background-color: {c.hex};" />
      {/each}
    </div>
  {:else if $cuttingMatTool === "craft"}
    <div class="mx-0.5 flex flex-row items-center gap-1 md:my-0.5 md:grid md:grid-cols-2">
      {#each supplyKinds as s}
        <button
          type="button"
          title={s.label}
          aria-label={s.label}
          aria-pressed={$cuttingMatSupplyKind === s.id}
          on:click={() => cuttingMatSupplyKind.set(s.id)}
          class="border-retro-black/40 flex h-5 w-5 items-center justify-center rounded-md border transition-transform {$cuttingMatSupplyKind ===
          s.id
            ? 'scale-110 border-retro-black bg-[#ffd51d]'
            : 'bg-retro-white opacity-80 hover:opacity-100'}">
          {#if s.id === "button"}
            <span class="h-3 w-3 rounded-full border border-[#232222] bg-[#fb7185]" />
          {:else if s.id === "eye"}
            <span
              class="flex h-3 w-3 items-center justify-center rounded-full border border-[#232222] bg-white">
              <span class="h-1.5 w-1.5 rounded-full bg-[#111827]" />
            </span>
          {:else if s.id === "pom"}
            <span class="h-3 w-3 rounded-full border border-dashed border-[#232222] bg-[#34d399]" />
          {:else}
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M6 1L7.5 4.2L11 4.7L8.5 7.2L9.1 10.7L6 9L2.9 10.7L3.5 7.2L1 4.7L4.5 4.2L6 1Z"
                fill="#38BDF8"
                stroke="#232222"
                stroke-width="1" />
            </svg>
          {/if}
        </button>
      {/each}
    </div>
  {/if}

  <div class="bg-retro-black/20 mx-0.5 h-6 w-px md:my-0.5 md:h-px md:w-7" />

  <button
    type="button"
    title="Grid snap"
    aria-label="Toggle grid snap"
    aria-pressed={$cuttingMatSnap}
    on:click={() => cuttingMatSnap.update((s) => !s)}
    class="flex h-8 w-8 items-center justify-center rounded-xl border transition-colors {$cuttingMatSnap
      ? 'border-retro-black bg-[#34d399] text-[#232222]'
      : 'text-retro-black/70 hover:border-retro-black/30 border-transparent'}">
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M6 2V16M12 2V16M2 6H16M2 12H16"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round" />
      <circle cx="6" cy="6" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  </button>

  <button
    type="button"
    title="Clear mat"
    aria-label="Clear mat"
    on:click={() => clearCuttingMatCount.update((n) => n + 1)}
    class="text-retro-black/75 flex h-8 w-8 items-center justify-center rounded-xl transition-colors hover:bg-retro-black hover:text-retro-white">
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M3.5 5H14.5M6.5 5V3.5H11.5V5M5 5L5.7 14.2H12.3L13 5"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round" />
    </svg>
  </button>
</aside>
