<script lang="ts">
  import { onDestroy } from "svelte";
  import { scrambleElement, type ScrambleHandle } from "$lib/joyco/scramble";

  export let text: string;
  export let href: string | undefined = undefined;
  export let target: string | undefined = undefined;
  export let rel: string | undefined = undefined;
  export let type: "button" | "submit" | "reset" = "button";
  export let chars: string | undefined = undefined;
  export let duration = 0;
  export let cycles = 2;
  export let chance = 1;
  export let overflow = true;
  export let scramble: boolean | undefined = undefined;

  let className = "";
  export { className as class };

  let textEl: HTMLSpanElement | undefined;
  let activeHandle: ScrambleHandle | null = null;
  let prevScramble: boolean | undefined = undefined;

  function runScramble() {
    if (!textEl) return;
    activeHandle?.kill();
    activeHandle = scrambleElement(textEl, {
      text,
      chars,
      duration,
      cycles,
      chance,
      overflow,
    });
  }

  function resetText() {
    activeHandle?.kill();
    activeHandle = null;
    if (textEl) {
      textEl.textContent = text;
    }
  }

  $: if (scramble !== undefined && scramble !== prevScramble) {
    if (scramble) runScramble();
    else resetText();
    prevScramble = scramble;
  }

  $: computedRel = target === "_blank" && !rel ? "noopener noreferrer" : rel;

  onDestroy(() => {
    activeHandle?.kill();
  });
</script>

{#if href}
  <a
    {href}
    {target}
    rel={computedRel}
    class={className}
    on:mouseenter={runScramble}
    on:focus={runScramble}
    on:mouseleave={resetText}
    on:blur={resetText}
    on:click
    {...$$restProps}>
    <span class="sr-only">{text}</span>
    <span class="inline-grid items-center justify-items-center" aria-hidden="true">
      <span class="invisible [grid-area:1/1]">{text}</span>
      <span bind:this={textEl} class="[grid-area:1/1]">{text}</span>
    </span>
    <slot name="trailing" />
  </a>
{:else}
  <button
    {type}
    class={className}
    on:mouseenter={runScramble}
    on:focus={runScramble}
    on:mouseleave={resetText}
    on:blur={resetText}
    on:click
    {...$$restProps}>
    <span class="sr-only">{text}</span>
    <span class="inline-grid items-center justify-items-center" aria-hidden="true">
      <span class="invisible [grid-area:1/1]">{text}</span>
      <span bind:this={textEl} class="[grid-area:1/1]">{text}</span>
    </span>
    <slot name="trailing" />
  </button>
{/if}
