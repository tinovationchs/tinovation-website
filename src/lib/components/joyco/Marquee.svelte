<script lang="ts">
  export let speedSeconds = 22;
  export let pauseOnHover = true;
  export let reverse = false;
  export let gapClass = "gap-8 md:gap-12";

  let className = "";
  export { className as class };
</script>

<div
  class={`marquee-shell group relative w-full overflow-hidden ${className}`}
  style={`--marquee-duration: ${speedSeconds}s;`}
  data-pause={pauseOnHover ? "true" : "false"}
  data-reverse={reverse ? "true" : "false"}>
  <div class="marquee-track flex w-max items-center">
    <div class={`flex shrink-0 items-center ${gapClass} pr-8 md:pr-12`}>
      <slot />
    </div>
    <div
      class={`marquee-clone flex shrink-0 items-center ${gapClass} pr-8 md:pr-12`}
      aria-hidden="true">
      <slot />
    </div>
  </div>
</div>

<style>
  .marquee-shell {
    mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
    -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
  }

  .marquee-track {
    animation: joyco-marquee var(--marquee-duration, 22s) linear infinite;
    will-change: transform;
  }

  .marquee-shell[data-reverse="true"] .marquee-track {
    animation-direction: reverse;
  }

  .marquee-shell[data-pause="true"]:hover .marquee-track,
  .marquee-shell[data-pause="true"]:focus-within .marquee-track {
    animation-play-state: paused;
  }

  @keyframes joyco-marquee {
    from {
      transform: translate3d(0, 0, 0);
    }
    to {
      transform: translate3d(-50%, 0, 0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .marquee-shell {
      mask-image: none;
      -webkit-mask-image: none;
    }

    .marquee-track {
      animation: none;
      width: 100%;
      flex-wrap: wrap;
      justify-content: center;
    }

    .marquee-clone {
      display: none;
    }
  }
</style>
