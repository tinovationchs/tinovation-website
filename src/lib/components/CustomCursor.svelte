<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { cuttingMatChalkColor, cuttingMatSupplyKind, cuttingMatTool } from "$lib/joyco/siteState";
  import { activeTheme } from "$lib/theme";

  const CHALK_CURSOR_HEX = {
    white: "#F8FAFC",
    gold: "#FFD51D",
    sky: "#7DD3FC",
    rose: "#FDA4AF",
  };

  let clientX = -100;
  let clientY = -100;
  let isVisible = false;
  let isClicking = false;
  let isHovering = false;
  let cursorEnabled = false;

  const INTERACTIVE_SELECTOR =
    "a, button, input, select, textarea, [role='button'], [role='option']";

  function syncHoverState(target: EventTarget | null) {
    isHovering = target instanceof Element ? Boolean(target.closest(INTERACTIVE_SELECTOR)) : false;
  }

  function enableCustomCursor() {
    if (cursorEnabled || typeof document === "undefined") return;
    cursorEnabled = true;
    if (!document.getElementById("custom-cursor-style")) {
      const style = document.createElement("style");
      style.id = "custom-cursor-style";
      style.textContent = "* { cursor: none !important; }";
      document.head.appendChild(style);
    }
  }

  function handlePointerMove(e: MouseEvent | PointerEvent) {
    if ("pointerType" in e && e.pointerType === "touch") return;
    enableCustomCursor();
    clientX = e.clientX;
    clientY = e.clientY;
    syncHoverState(e.target);
    if (!isVisible) isVisible = true;
  }

  function handleMouseLeave() {
    isVisible = false;
    isClicking = false;
  }

  function handleMouseEnter(e: MouseEvent) {
    clientX = e.clientX;
    clientY = e.clientY;
    syncHoverState(e.target);
    isVisible = true;
  }

  function handlePointerDown(e: MouseEvent | PointerEvent) {
    if ("pointerType" in e && e.pointerType === "touch") return;
    isClicking = true;
    syncHoverState(e.target);
  }

  function handlePointerUp(e: MouseEvent | PointerEvent) {
    if ("pointerType" in e && e.pointerType === "touch") return;
    isClicking = false;
    // Defer hover re-check in case clicking closed a menu/button under the cursor
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        if (typeof document !== "undefined") {
          const el = document.elementFromPoint(clientX, clientY);
          syncHoverState(el);
        }
      });
    }
  }

  onMount(() => {
    if (window.matchMedia("(pointer: fine), (any-pointer: fine)").matches) {
      enableCustomCursor();
    }
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
  });

  onDestroy(() => {
    if (typeof window !== "undefined") {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);

      const style = document.getElementById("custom-cursor-style");
      if (style) style.remove();
    }
  });

  $: isWorkbench = $activeTheme.name === "cuttingmat";
  $: activeTool = $cuttingMatTool;
</script>

{#if isVisible}
  <div
    class="pointer-events-none fixed left-0 top-0 z-[200]"
    style="
      left: {clientX}px;
      top: {clientY}px;
      transform: translate({isWorkbench && !isHovering
      ? '-3px'
      : isHovering
      ? '-9px'
      : '-8px'}, {isWorkbench && !isHovering
      ? '-3px'
      : isHovering
      ? '-1px'
      : '-2px'}) scale({isClicking ? 0.92 : 1}) rotate({isWorkbench && !isHovering && isClicking
      ? activeTool === 'screwdriver'
        ? '-18deg'
        : '-8deg'
      : '0deg'});
      transform-origin: top left;
      filter: drop-shadow(0px 2px 4px rgba(0, 0, 0, 0.45));
    ">
    {#if isWorkbench && !isHovering}
      {#if activeTool === "screwdriver"}
        <svg
          width="58"
          height="58"
          viewBox="0 0 60 60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <path
            d="M2.5 2.5L9.5 5.8L13.8 13.8L5.8 9.5L2.5 2.5Z"
            fill="#9CA3AF"
            stroke="#232222"
            stroke-width="1.5"
            stroke-linejoin="round" />
          <path d="M4 4L11.5 11.5" stroke="#4B5563" stroke-width="1.1" stroke-linecap="round" />
          <path d="M11 11L26 26" stroke="#232222" stroke-width="6.4" stroke-linecap="round" />
          <path d="M11 11L26 26" stroke="#E5E7EB" stroke-width="4.2" stroke-linecap="round" />
          <path d="M11.5 10.5L25 24" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" />
          <rect
            x="21.5"
            y="25"
            width="7"
            height="7.5"
            rx="1.6"
            transform="rotate(-45 25 25)"
            fill="#232222" />
          <rect
            x="22.5"
            y="29"
            width="13"
            height="26"
            rx="5.5"
            transform="rotate(-45 29 29)"
            fill="#FFD51D"
            stroke="#232222"
            stroke-width="2" />
          <path d="M34 34L45 45" stroke="#CFB340" stroke-width="3" stroke-linecap="round" />
          <path d="M36 31.5L46.5 42" stroke="#FEF08A" stroke-width="1.3" stroke-linecap="round" />
        </svg>
      {:else if activeTool === "chalk"}
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <!-- Chalk dust tip at top-left -->
          <path
            d="M3 3L11 6.5L6.5 11L3 3Z"
            fill={CHALK_CURSOR_HEX[$cuttingMatChalkColor]}
            stroke="#232222"
            stroke-width="1.4"
            stroke-linejoin="round" />
          <!-- Matte cylindrical chalk body -->
          <rect
            x="7"
            y="10"
            width="10"
            height="30"
            rx="2.5"
            transform="rotate(-45 12 10)"
            fill={CHALK_CURSOR_HEX[$cuttingMatChalkColor]}
            stroke="#232222"
            stroke-width="1.8" />
          <!-- Blue paper chalk wrapper -->
          <rect
            x="7"
            y="20"
            width="10"
            height="16"
            rx="1"
            transform="rotate(-45 12 10)"
            fill="#38BDF8"
            stroke="#232222"
            stroke-width="1.4" />
        </svg>
      {:else if activeTool === "knife"}
        <svg
          width="54"
          height="54"
          viewBox="0 0 56 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <!-- #11 X-Acto steel blade -->
          <path
            d="M2.5 2.5L15 8.5L10.5 13.5L2.5 2.5Z"
            fill="#F3F4F6"
            stroke="#232222"
            stroke-width="1.4"
            stroke-linejoin="round" />
          <!-- Blade bevel -->
          <path d="M4.5 4.5L12 11" stroke="#9CA3AF" stroke-width="1" stroke-linecap="round" />
          <!-- Knurled chuck collar -->
          <rect
            x="11.5"
            y="14"
            width="7"
            height="7"
            rx="1.2"
            transform="rotate(-45 15 14)"
            fill="#6B7280"
            stroke="#232222"
            stroke-width="1.5" />
          <!-- Brushed aluminum handle -->
          <rect
            x="15.5"
            y="19"
            width="7"
            height="30"
            rx="2.5"
            transform="rotate(-45 19 19)"
            fill="#D1D5DB"
            stroke="#232222"
            stroke-width="1.8" />
          <path d="M25 25L39 39" stroke="#F9FAFB" stroke-width="1.4" stroke-linecap="round" />
        </svg>
      {:else if activeTool === "tape"}
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <!-- Leading tape tab at top-left -->
          <path
            d="M3 4L18 9L14 17L4 11L3 4Z"
            fill="#FEF3C7"
            stroke="#232222"
            stroke-width="1.6"
            stroke-linejoin="round" />
          <!-- Crepe masking tape roll -->
          <circle cx="26" cy="26" r="14" fill="#FDE68A" stroke="#232222" stroke-width="2" />
          <circle cx="26" cy="26" r="6" fill="#E5D3B3" stroke="#232222" stroke-width="1.8" />
        </svg>
      {:else if activeTool === "note"}
        <svg
          width="46"
          height="46"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <path
            d="M4 5H34V27L26 35H4V5Z"
            fill="#FEF08A"
            stroke="#232222"
            stroke-width="2"
            stroke-linejoin="round" />
          <path
            d="M26 35V27H34"
            fill="#FDE047"
            stroke="#232222"
            stroke-width="1.6"
            stroke-linejoin="round" />
          <path d="M10 14H27M10 21H22" stroke="#232222" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      {:else if activeTool === "glue"}
        <svg
          width="52"
          height="52"
          viewBox="0 0 56 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <!-- Orange glue nozzle pointing top-left -->
          <path
            d="M2.5 2.5L13.5 8L8 13.5L2.5 2.5Z"
            fill="#FB923C"
            stroke="#232222"
            stroke-width="1.5"
            stroke-linejoin="round" />
          <!-- Twist cap collar -->
          <rect
            x="9.5"
            y="12.5"
            width="10"
            height="6"
            rx="1.5"
            transform="rotate(-45 14.5 14.5)"
            fill="#EA580C"
            stroke="#232222"
            stroke-width="1.5" />
          <!-- Translucent white craft glue bottle -->
          <rect
            x="11"
            y="18"
            width="18"
            height="28"
            rx="6"
            transform="rotate(-45 20 18)"
            fill="#FFFFFF"
            stroke="#232222"
            stroke-width="2" />
          <!-- Tinovation gold bottle label -->
          <rect
            x="14"
            y="25"
            width="12"
            height="12"
            rx="2"
            transform="rotate(-45 20 18)"
            fill="#FFD51D"
            stroke="#232222"
            stroke-width="1.2" />
        </svg>
      {:else if activeTool === "craft"}
        <svg
          width="42"
          height="42"
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          {#if $cuttingMatSupplyKind === "eye"}
            <circle cx="20" cy="20" r="14" fill="#FFFFFF" stroke="#232222" stroke-width="2" />
            <circle cx="17" cy="17" r="6" fill="#111827" />
            <circle cx="15" cy="15" r="2" fill="#FFFFFF" />
          {:else if $cuttingMatSupplyKind === "pom"}
            <circle
              cx="20"
              cy="20"
              r="13"
              fill="#34D399"
              stroke="#232222"
              stroke-width="2"
              stroke-dasharray="4 2" />
          {:else if $cuttingMatSupplyKind === "gem"}
            <path
              d="M20 4L24.5 13.5L35 15L27.5 22.5L29.3 33L20 28L10.7 33L12.5 22.5L5 15L15.5 13.5L20 4Z"
              fill="#38BDF8"
              stroke="#232222"
              stroke-width="2" />
          {:else}
            <circle cx="20" cy="20" r="14" fill="#FB7185" stroke="#232222" stroke-width="2" />
            <circle
              cx="20"
              cy="20"
              r="10"
              stroke="#232222"
              stroke-opacity="0.28"
              stroke-width="1.4" />
            <circle cx="16.5" cy="16.5" r="2" fill="#232222" />
            <circle cx="23.5" cy="16.5" r="2" fill="#232222" />
            <circle cx="16.5" cy="23.5" r="2" fill="#232222" />
            <circle cx="23.5" cy="23.5" r="2" fill="#232222" />
          {/if}
        </svg>
      {:else}
        <svg
          width="46"
          height="46"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <!-- Pink & blue bevelled block eraser -->
          <path
            d="M4 12L17 4L38 25L25 34L4 12Z"
            fill="#FDA4AF"
            stroke="#232222"
            stroke-width="1.8"
            stroke-linejoin="round" />
          <path
            d="M20 18L31 11L41 21L30 29L20 18Z"
            fill="#93C5FD"
            stroke="#232222"
            stroke-width="1.8"
            stroke-linejoin="round" />
        </svg>
      {/if}
    {:else if isHovering}
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path
          d="M10,13.8c-0.2-0.3-0.5-0.8-0.9-1.5c-0.2-0.4-0.9-1.1-1.1-1.4c-0.2-0.3-0.2-0.5-0.1-0.8c0.1-0.5,0.5-0.8,1-0.8c0.4,0,0.8,0.3,1,0.5c0.2,0.2,0.4,0.5,0.5,0.6c0.1,0.2,0.1,0.2,0.3,0.4c0.2,0.2,0.2,0.4,0.1,0.1C10.7,10.5,10.6,9.9,10.5,9.3C10.4,8.9,10.3,8.8,10.2,8.5C10.1,8.1,10.1,7.9,10,7.5C9.9,7.3,9.8,6.7,9.8,6.4C9.7,6,9.7,5.3,10,5C10.2,4.8,10.7,4.7,11,4.9c0.4,0.2,0.6,0.8,0.7,1c0.2,0.4,0.3,0.9,0.4,1.5c0.2,0.8,0.4,1.9,0.4,2.1c0-0.3-0.1-0.8,0-1.1c0.1-0.2,0.2-0.5,0.5-0.6C13.2,7.7,13.5,7.7,13.7,7.7c0.2,0.1,0.5,0.2,0.6,0.4c0.3,0.5,0.3,1.4,0.3,1.4c0.1-0.3,0.1-0.9,0.2-1.2c0.1-0.2,0.4-0.3,0.5-0.4c0.2-0.1,0.5-0.1,0.8,0c0.2,0,0.5,0.2,0.5,0.4C16.8,8.5,16.8,9.3,16.9,9.6c0,0.1,0.1-0.3,0.2-0.5c0.3-0.5,1.4-0.6,1.4,0.5c0,0.5,0,0.5,0,0.8c0,0.4,0,0.6,0,0.9c0,0.3-0.1,1-0.2,1.3c-0.1,0.2-0.3,0.8-0.5,1.1c0,0-0.8,0.9-0.9,1.4c-0.1,0.5-0.1,0.5-0.1,0.8c0,0.3,0.1,0.7,0.1,0.7s-0.6,0.1-0.9,0c-0.3-0.1-0.7-0.6-0.8-0.8c-0.2-0.2-0.4-0.2-0.5,0c-0.2,0.3-0.5,0.8-0.8,0.8c-0.5,0.1-1.6,0-2.3,0c0,0,0.2-0.8-0.2-1.1c-0.2-0.2-0.6-0.6-0.8-0.8L10,13.8z"
          fill="black"
          stroke="white"
          stroke-width="1.2"
          stroke-linejoin="round" />
      </svg>
    {:else}
      <svg
        width="24"
        height="24"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path
          d="M10.15 3.19C9.72 2.76 9 3.06 9 3.67V27.39C9 28.02 9.75 28.31 10.17 27.84L14.93 22.56L19.46 31.25C19.64 31.6 20.06 31.75 20.42 31.56L23.47 29.98C23.82 29.79 23.97 29.37 23.8 29.02L19.26 20.4H25.32C25.93 20.4 26.23 19.65 25.79 19.24L10.15 3.19Z"
          fill="black"
          stroke="white"
          stroke-width="1.5"
          stroke-linejoin="round" />
      </svg>
    {/if}
  </div>
{/if}
