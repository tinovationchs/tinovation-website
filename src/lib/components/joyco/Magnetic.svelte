<script lang="ts">
  import { onDestroy, onMount } from "svelte";

  /** How strongly inner content follows the cursor (0-1). */
  export let strength = 0.35;
  /** Return-to-center transition duration in ms. */
  export let ease = 350;

  let className = "";
  export { className as class };

  let rootEl: HTMLDivElement | undefined;
  let innerEl: HTMLDivElement | undefined;
  let mousePos = { x: 0, y: 0 };
  let current = { x: 0, y: 0 };
  let rafId = 0;
  let isLooping = false;
  let prefersReducedMotion = false;
  let mq: MediaQueryList | null = null;

  function applyTick(): boolean {
    if (prefersReducedMotion || !innerEl || !rootEl) return false;

    const rect = rootEl.getBoundingClientRect();
    const centerX = rect.left + window.scrollX + rect.width / 2;
    const centerY = rect.top + window.scrollY + rect.height / 2;

    const lerpFactor = 0.15;
    const settleThreshold = 0.1;
    const targetX = (mousePos.x - centerX) * strength;
    const targetY = (mousePos.y - centerY) * strength;

    current.x += (targetX - current.x) * lerpFactor;
    current.y += (targetY - current.y) * lerpFactor;

    const settled =
      Math.abs(targetX - current.x) < settleThreshold &&
      Math.abs(targetY - current.y) < settleThreshold;

    if (settled) {
      current.x = targetX;
      current.y = targetY;
      isLooping = false;
    }

    innerEl.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
    return !settled;
  }

  function tick() {
    if (applyTick()) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleMouseEnter() {
    if (prefersReducedMotion || !innerEl) return;
    innerEl.style.transition = "";
    if (!isLooping) {
      isLooping = true;
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleMouseMove(event: MouseEvent) {
    mousePos = { x: event.pageX, y: event.pageY };
    if (prefersReducedMotion || !innerEl || isLooping) return;
    innerEl.style.transition = "";
    isLooping = true;
    rafId = requestAnimationFrame(tick);
  }

  function handleMouseLeave() {
    cancelAnimationFrame(rafId);
    isLooping = false;
    if (prefersReducedMotion || !innerEl) return;
    current = { x: 0, y: 0 };
    innerEl.style.transition = `transform ${ease}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
    innerEl.style.transform = "translate3d(0, 0, 0)";
  }

  function onMotionChange(event: MediaQueryListEvent) {
    prefersReducedMotion = event.matches;
    if (event.matches && innerEl) {
      cancelAnimationFrame(rafId);
      isLooping = false;
      current = { x: 0, y: 0 };
      innerEl.style.transform = "translate3d(0, 0, 0)";
      innerEl.style.transition = "";
    }
  }

  onMount(() => {
    mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion = mq.matches;
    mq.addEventListener("change", onMotionChange);
  });

  onDestroy(() => {
    if (typeof window !== "undefined" && rafId) {
      cancelAnimationFrame(rafId);
    }
    mq?.removeEventListener("change", onMotionChange);
  });
</script>

<div
  bind:this={rootEl}
  role="presentation"
  class={`inline-block ${className}`}
  on:mouseenter={handleMouseEnter}
  on:mousemove={handleMouseMove}
  on:mouseleave={handleMouseLeave}>
  <div bind:this={innerEl} class="inline-block will-change-transform">
    <slot />
  </div>
</div>
