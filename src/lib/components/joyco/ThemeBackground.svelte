<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { activeTheme } from "$lib/theme";
  import {
    clearCuttingMatCount,
    cuttingMatChalkColor,
    cuttingMatSnap,
    cuttingMatSupplyKind,
    cuttingMatTool,
  } from "$lib/joyco/siteState";
  import {
    clearCuttingMatWork,
    createCraftCanvasState,
    handleCraftPointerDown,
    handleCraftPointerMove,
    handleCraftPointerUp,
    renderCraftScene,
    renderGlueOverlayScene,
    stepCraftPointer,
    type CraftSceneMode,
    type UiLedge,
  } from "$lib/joyco/craftCanvas";

  export let mode: CraftSceneMode = "cuttingmat";

  let canvasEl: HTMLCanvasElement | undefined;
  let overlayEl: HTMLCanvasElement | undefined;
  let width = 1280;
  let height = 800;
  let rafId = 0;
  let prefersReducedMotion = false;
  let mq: MediaQueryList | null = null;
  let lastClearCount = $clearCuttingMatCount;
  let cachedLedges: UiLedge[] = [];
  const state = createCraftCanvasState();

  $: if ($clearCuttingMatCount !== lastClearCount) {
    lastClearCount = $clearCuttingMatCount;
    clearCuttingMatWork(state);
    if (prefersReducedMotion && typeof performance !== "undefined") {
      render(performance.now());
    }
  }

  function syncCanvas2d(el: HTMLCanvasElement | undefined): CanvasRenderingContext2D | null {
    if (!el) return null;
    const ctx = el.getContext("2d");
    if (!ctx) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.floor(width * dpr);
    const targetH = Math.floor(height * dpr);
    if (el.width !== targetW || el.height !== targetH) {
      el.width = targetW;
      el.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return ctx;
  }

  function refreshUiLedges() {
    if (typeof document === "undefined" || mode !== "cuttingmat") {
      cachedLedges = [];
      return;
    }
    const nodes = document.querySelectorAll(
      "button, a, [role='button'], .rounded-xl, .rounded-2xl"
    );
    const next: UiLedge[] = [];
    nodes.forEach((node) => {
      if (node.closest(".cutting-mat-tray, .theme-switcher-container")) return;
      const rect = node.getBoundingClientRect();
      if (rect.width < 16 || rect.height < 14) return;
      if (rect.bottom < 0 || rect.top > height) return;
      next.push({
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      });
    });
    cachedLedges = next;
  }

  function render(now: number) {
    const ctx = syncCanvas2d(canvasEl);
    if (ctx) {
      stepCraftPointer(state, now, 0);
      renderCraftScene(
        ctx,
        state,
        mode,
        width,
        height,
        now,
        prefersReducedMotion,
        $activeTheme.colors.white
      );
    }

    if (mode === "cuttingmat") {
      const overlayCtx = syncCanvas2d(overlayEl);
      if (overlayCtx) {
        renderGlueOverlayScene(overlayCtx, state, width, height, now, prefersReducedMotion);
      }
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
    }
  }

  function isProtectedControl(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest("aside, .theme-switcher-container"));
  }

  function isInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return Boolean(
      target.closest(
        "a, button, input, select, textarea, canvas, aside, .theme-switcher-container, [role='button'], [role='option']"
      )
    );
  }

  function handlePointerMove(event: PointerEvent) {
    const nx = Math.max(0, Math.min(1, event.clientX / Math.max(width, 1)));
    const ny = Math.max(0, Math.min(1, event.clientY / Math.max(height, 1)));
    handleCraftPointerMove(
      state,
      nx,
      ny,
      width,
      height,
      performance.now(),
      prefersReducedMotion,
      mode,
      !isProtectedControl(event.target),
      $cuttingMatTool,
      $cuttingMatSnap,
      cachedLedges
    );
  }

  function handlePointerDown(event: PointerEvent) {
    if (prefersReducedMotion || isInteractiveTarget(event.target)) return;
    if ($cuttingMatTool === "glue") {
      refreshUiLedges();
    }
    const nx = event.clientX / Math.max(width, 1);
    const ny = event.clientY / Math.max(height, 1);
    handleCraftPointerDown(
      state,
      nx,
      ny,
      width,
      height,
      performance.now(),
      mode,
      $cuttingMatTool,
      $cuttingMatChalkColor,
      $cuttingMatSnap,
      $cuttingMatSupplyKind,
      cachedLedges
    );
  }

  function handlePointerUp() {
    handleCraftPointerUp(state, width, height, performance.now());
  }

  function handlePointerLeave() {
    state.targetPointer.active = false;
    handleCraftPointerUp(state, width, height, performance.now());
  }

  function updateViewportSize() {
    if (typeof window === "undefined") return;
    width = Math.max(window.innerWidth, 1);
    height = Math.max(window.innerHeight, 1);
    refreshUiLedges();
    if (prefersReducedMotion) render(performance.now());
  }

  onMount(() => {
    mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion = mq.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (!prefersReducedMotion) rafId = requestAnimationFrame(render);
      else render(performance.now());
    };
    mq.addEventListener("change", onMotionChange);

    updateViewportSize();
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(render);
    } else {
      render(performance.now());
    }

    window.addEventListener("resize", updateViewportSize);
    window.addEventListener("scroll", refreshUiLedges, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      mq?.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", updateViewportSize);
      window.removeEventListener("scroll", refreshUiLedges);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  });

  onDestroy(() => {
    if (typeof window !== "undefined" && rafId) {
      cancelAnimationFrame(rafId);
    }
  });
</script>

<div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-[15]">
  <canvas bind:this={canvasEl} class="block h-full w-full" />
</div>

{#if mode === "cuttingmat"}
  <div aria-hidden="true" class="pointer-events-none fixed inset-0 z-30">
    <canvas bind:this={overlayEl} class="block h-full w-full" />
  </div>
{/if}
