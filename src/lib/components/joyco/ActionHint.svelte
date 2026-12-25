<script lang="ts">
  import { onDestroy } from "svelte";

  export let align: "start" | "center" | "end" = "center";
  export let margin = 6;
  export let duration = 1400;

  let className = "";
  export { className as class };

  interface HintParticle {
    id: number;
    text: string;
  }

  let particles: HintParticle[] = [];
  let nextId = 0;
  let timerId: ReturnType<typeof setTimeout> | null = null;

  /** Emit a transient hint particle above the wrapped trigger. */
  export function emit(text: string) {
    const id = nextId++;
    particles = [{ id, text }];

    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(() => {
      particles = particles.filter((p) => p.id !== id);
    }, duration);
  }

  $: alignClass =
    align === "start" ? "left-0" : align === "end" ? "right-0" : "left-1/2 -translate-x-1/2";

  onDestroy(() => {
    if (timerId) clearTimeout(timerId);
  });
</script>

<span class={`relative inline-flex items-center ${className}`}>
  <slot {emit} />

  {#each particles as particle (particle.id)}
    <span
      role="status"
      aria-live="polite"
      class={`action-hint-particle pointer-events-none absolute top-0 z-50 whitespace-nowrap rounded-md border-2 border-retro-black bg-[#ffd51d] px-2 py-0.5 font-header text-xs font-bold text-retro-black shadow-[2px_2px_0px_0px_#232222] ${alignClass}`}
      style={`--hint-margin: -${margin}px; --hint-duration: ${duration}ms;`}>
      {particle.text}
    </span>
  {/each}
</span>

<style>
  .action-hint-particle {
    transform: translateY(-100%);
    animation: action-hint-fade var(--hint-duration, 1400ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  .left-1\/2.action-hint-particle {
    transform: translateX(-50%) translateY(-100%);
  }

  @keyframes action-hint-fade {
    0% {
      opacity: 1;
      margin-top: var(--hint-margin, -6px);
    }
    70% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      margin-top: calc(var(--hint-margin, -6px) - 1rem);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .action-hint-particle {
      animation: none;
      margin-top: var(--hint-margin, -6px);
    }
  }
</style>
