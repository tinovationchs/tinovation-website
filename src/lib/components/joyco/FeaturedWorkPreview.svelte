<script lang="ts">
  import showcaseProjects from "$lib/showcase";
  import { scrambleOnHover } from "$lib/joyco/scramble";
  import ScrambleButton from "$lib/components/joyco/ScrambleButton.svelte";

  const clayable = showcaseProjects.find((p) => p.name.toLowerCase() === "clayable");
  const otherMemberProjects = showcaseProjects
    .filter((p) => !p.authors.some((a) => a.toLowerCase().includes("prakruti")))
    .slice(0, 4);

  const featured = [...(clayable ? [clayable] : []), ...otherMemberProjects];

  let activeIndex = 0;
  let tiltX = 0;
  let tiltY = 0;

  $: activeProject = featured[activeIndex] ?? featured[0];

  function handlePreviewMove(event: MouseEvent) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY = nx * 8;
    tiltX = -ny * 8;
  }

  function resetPreviewTilt() {
    tiltX = 0;
    tiltY = 0;
  }

  function handleRowKeydown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % featured.length;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + featured.length) % featured.length;
    }
  }
</script>

<section
  aria-label="Featured member projects"
  class="my-4 rounded-lg border-2 border-retro-black bg-retro-white p-4 text-retro-black shadow-[4px_4px_0px_0px_#232222]">
  <div class="flex flex-wrap items-baseline justify-between gap-2">
    <div>
      <h2 class="font-header text-3xl text-retro-black sm:text-4xl">Featured Projects</h2>
      <p class="font-mono text-xs text-retro-gray">hover, click, or use ↑↓ to inspect</p>
    </div>

    <ScrambleButton
      href="/showcase"
      text={`all ${showcaseProjects.length} projects →`}
      class="font-header text-lg font-bold text-blue-700 underline-offset-2 hover:underline" />
  </div>

  <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
    <!-- Interactive project index rows -->
    <div
      role="listbox"
      aria-label="Featured projects list"
      tabindex="0"
      on:keydown={handleRowKeydown}
      class="divide-retro-black/15 flex flex-col divide-y-2 border-2 border-retro-black bg-white outline-none focus:ring-2 focus:ring-blue-500 md:col-span-6">
      {#each featured as project, i}
        {@const isSelected = i === activeIndex}
        <button
          type="button"
          role="option"
          aria-selected={isSelected}
          on:mouseenter={() => (activeIndex = i)}
          on:focus={() => (activeIndex = i)}
          on:click={() => (activeIndex = i)}
          class="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors {isSelected
            ? 'bg-retro-black text-retro-white'
            : 'text-retro-black hover:bg-yellow-100'}">
          <span class="flex min-w-0 flex-col">
            <span class="flex items-baseline gap-2">
              <span class="font-mono text-xs opacity-60">0{i + 1}</span>
              <span use:scrambleOnHover={project.name} class="truncate font-header text-xl">
                {project.name}
              </span>
            </span>
            <span class="pl-6 font-mono text-[11px] opacity-70">
              {project.authors.join(", ")}
            </span>
          </span>
          <span class="shrink-0 font-mono text-xs opacity-75">
            {project.date.slice(0, 4)}
          </span>
        </button>
      {/each}
    </div>

    <!-- Interactive 3D-tilt live preview stage -->
    {#if activeProject}
      <div
        role="presentation"
        on:mousemove={handlePreviewMove}
        on:mouseleave={resetPreviewTilt}
        style={`transform: perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg);`}
        class="bg-retro-lightgray/40 flex flex-col justify-between gap-3 border-2 border-retro-black p-3 transition-transform duration-150 ease-out md:col-span-6">
        <a
          href={activeProject.main_link}
          target="_blank"
          rel="noopener noreferrer"
          class="group block overflow-hidden rounded border-2 border-retro-black bg-retro-black">
          <img
            src={`/showcase/${activeProject.thumbnail_image}`}
            alt={`${activeProject.name} preview`}
            class="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        </a>

        <div>
          <div class="flex items-baseline justify-between gap-2">
            <h3 class="font-header text-2xl text-retro-black">{activeProject.name}</h3>
            <span class="font-mono text-xs text-retro-gray">
              {activeProject.authors.join(", ")}
            </span>
          </div>
          <p class="mt-1 text-sm font-normal leading-snug text-retro-black">
            {activeProject.description}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <ScrambleButton
            href={activeProject.main_link}
            target="_blank"
            text="open project ↗"
            class="rounded-md border-2 border-retro-black bg-blue-300 px-3 py-1 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5" />
          {#if activeProject.github_link}
            <a
              href={activeProject.github_link}
              target="_blank"
              rel="noopener noreferrer"
              class="font-mono text-xs font-bold text-retro-black underline underline-offset-2 hover:text-blue-700">
              source code
            </a>
          {/if}
        </div>
      </div>
    {/if}
  </div>
</section>
