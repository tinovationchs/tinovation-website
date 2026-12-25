<script lang="ts">
  import { popConfettiBurst } from "$lib/confetti";

  let tiltX = 0;
  let tiltY = 0;
  let hovering = false;

  function handleMouseMove(event: MouseEvent) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const target = event.currentTarget as HTMLButtonElement;
    const rect = target.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY = nx * 24;
    tiltX = -ny * 24;
    hovering = true;
  }

  function handleMouseLeave() {
    tiltX = 0;
    tiltY = 0;
    hovering = false;
  }

  function popConfetti() {
    popConfettiBurst();
  }
</script>

<span class="pointer-events-none absolute z-10 w-0 translate-y-9" />

<button
  type="button"
  aria-label="Celebrate with confetti"
  style={`transform: perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${
    hovering ? 1.08 : 1
  });`}
  class="z-20 h-auto w-40 cursor-pointer stroke-retro-white transition-transform duration-150 ease-out active:scale-95"
  on:mousemove={handleMouseMove}
  on:mouseleave={handleMouseLeave}
  on:click={popConfetti}>
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 256 256"
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    xmlns:xlink="http://www.w3.org/1999/xlink"
    xml:space="preserve"
    style="fill-rule:evenodd;clip-rule:evenodd;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:1.5;">
    <g transform="matrix(2.17273,0,0,2.03492,-712.179,-817.082)">
      <path
        d="M406.035,496.172C408.394,486.46 412.662,480.084 417.865,473.872C423.963,466.593 429.676,451.619 426.999,438.223C423.801,422.216 411.074,414.462 390.508,410.726C376.265,408.138 360.9,414.014 354.202,421.201C344.652,431.45 341.765,444.861 343.229,454.546C344.56,463.353 352.465,473.748 356.368,478.041C359.17,481.124 366.063,490.216 367.752,497.762"
        style="fill:none;stroke-width:2.38px;" />
    </g>
    <g transform="matrix(2.65849,0,0,2.48987,-911.859,-1020.05)">
      <path
        d="M411.81,453.066C403.002,453.59 388.052,458.184 381.538,460.99C374.438,464.05 374.385,463.513 373.901,463.454C373.475,463.402 373.174,462.902 373.607,462.296C374.807,460.616 375.417,459.805 377.341,458.491C380.195,456.542 383.172,455.059 387.117,455.969C388.647,456.322 389.604,457.148 389.817,459.491C390.408,466.016 388.898,472.829 387.516,479.21C386.874,482.175 386.227,484.813 385.492,487.751"
        style="fill:none;stroke-width:1.94px;" />
    </g>
    <g transform="matrix(1.09262,0,0,1.09262,-9.90216,3.30666)">
      <path
        d="M112.456,174.886C107.653,183.297 91.79,184.454 90.032,187.452C88.539,190.001 90.538,190.815 91.712,191.191C97.349,192.996 133.529,190.448 133.807,190.425C147.543,189.261 162.229,186.505 163.381,185.733C165.977,183.995 164.109,183.295 163.798,182.983C161.708,180.893 114.007,185.812 108.632,187.016"
        style="fill:none;stroke-width:4.58px;" />
    </g>
    <g transform="matrix(1.09262,0,0,1.09262,-10.6014,18.4285)">
      <path
        d="M109.272,173.176C101.254,174.194 94.437,177.662 92.733,181.108C91.703,183.19 94.061,186.035 97.742,187.374C100.453,188.36 116.051,188.058 131.139,187.644C145.363,187.253 161.58,183.461 162.755,182.674C165.351,180.936 163.609,179.978 163.172,179.924C157.376,179.211 117.646,181.833 106.259,183.493"
        style="fill:none;stroke-width:4.58px;" />
    </g>
    <g transform="matrix(1.09262,0,0,1.09262,-12.1311,30.338)">
      <path
        d="M107.659,172.593C99.41,173.199 96.59,176.555 95.352,178.19C94.295,179.586 93.445,183.396 96.837,184.963C100.91,186.843 116.449,188.377 127.654,188.036C148.75,187.394 161.231,182.589 162.406,181.801C165.002,180.064 159.596,180.245 159.156,180.218C153.257,179.862 116.478,181.335 105.138,182.878"
        style="fill:none;stroke-width:4.58px;" />
    </g>
    <g transform="matrix(1.09262,0,0,1.09262,-12.3482,40.6044)">
      <path
        d="M105.337,173.482C98.396,174.473 97.205,174.922 95.404,177.179C94.212,178.673 94.673,180.005 96.156,181.214C97.789,182.545 116.107,186.815 132.017,185.35C152.817,183.433 159.839,180.354 161.495,179.647"
        style="fill:none;stroke-width:4.58px;" />
    </g>
  </svg>
</button>

<style>
  span {
    content: "";
    border-radius: 50%;
    box-shadow: 0 0 100px 40px white /* inner white */,
      0 0 140px 80px #ffd51d /* outer yellow glow */;
  }
</style>
