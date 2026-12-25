<script lang="ts">
  import Project from "$lib/components/Project.svelte";
  import info from "$lib/info";
  import showcaseProjects from "$lib/showcase";
  import type { Project as ProjectType } from "$lib/types";

  type FilterKey = "all" | "recent" | "guide" | "opensource" | "spatial";

  let query = "";
  let activeFilter: FilterKey = "all";

  const filterOptions: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "recent", label: "2025" },
    { key: "guide", label: "With Guide" },
    { key: "opensource", label: "Open Source" },
    { key: "spatial", label: "3D & VR" },
  ];

  function matchesFilter(project: ProjectType, filter: FilterKey): boolean {
    if (filter === "recent") return project.date.startsWith("2025");
    if (filter === "guide") return Boolean(project.guide_name);
    if (filter === "opensource") return Boolean(project.github_link);
    if (filter === "spatial") {
      const text = `${project.name} ${project.description}`.toLowerCase();
      return text.includes("three.js") || text.includes("3d") || text.includes("vr");
    }
    return true;
  }

  function matchesQuery(project: ProjectType, q: string): boolean {
    const normalized = q.trim().toLowerCase();
    if (!normalized) return true;
    const haystack = [project.name, project.description, ...project.authors]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  }

  $: indexedProjects = showcaseProjects.map((projectInfo, index) => ({
    projectInfo,
    index,
  }));

  $: filteredProjects = indexedProjects.filter(
    ({ projectInfo }) =>
      matchesFilter(projectInfo, activeFilter) && matchesQuery(projectInfo, query)
  );

  function resetFilters() {
    query = "";
    activeFilter = "all";
  }
</script>

<svelte:head>
  <title>{"Showcase - Tinovation"}</title>
  <meta property="og:title" content={"Showcase - Tinovation"} />
  <meta property="theme-color" content="#1d4ed8" />
  <meta property="description" content="Cool projects made by our members!" />

  <meta property="og:description" content="Cool projects made by our members!" />
  <meta property="og:image" content="https://tinovation.org/website/meta/showcase.webp" />

  <meta property="twitter:title" content={"Showcase - Tinovation"} />
  <meta property="twitter:description" content="Cool projects made by our members!" />
  <meta property="twitter:image" content="https://tinovation.org/website/meta/showcase.webp" />
</svelte:head>

<div class="absolute -z-10 h-full w-full fill-blue-300">
  <div class="h-64 bg-blue-300" />

  <div class="fill-inherit">
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 800 250"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      xml:space="preserve"
      style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;">
      <g transform="matrix(1.02389,0,0,2.15947,-2.73038,-2.73533)">
        <path
          d="M784,117.036C784,117.036 720.628,95.946 688.817,90.082C611.958,75.914 583.122,113.94 548.232,109.337C510.374,104.342 569.243,71.786 506.503,75.064C456.181,77.694 407.184,102.721 378.767,107.875C354.901,112.203 311.209,89.897 363.717,73.754C370.238,71.749 390.582,77.492 397.418,75.087C404.147,72.719 399.937,62.81 389.992,57.932C383.688,54.84 368.347,50.882 332.301,53.673C290.841,56.883 176.345,118.085 140.888,115.887C114.714,114.265 110.008,87.8 120.064,82.498C125.693,79.53 148.651,73.224 158.358,84.034C163.712,89.995 136.745,107.041 162.827,98.903C164.134,98.495 165.423,98.109 166.692,97.737C183.68,92.758 192.673,95.975 190.043,76.884C188.814,67.96 166.785,57.621 120.843,61.11C67.604,65.153 3.824,105.957 2.667,106.291L2.667,1.267L784,1.267L784,117.036Z" />
      </g>
    </svg>
  </div>
</div>

<div class="fixed -z-20 h-full min-h-screen w-full bg-retro-black" />

<div class="mb-8 flex flex-row justify-center">
  <div class="w-full max-w-[68rem]">
    <h1 class="text-center font-header text-5xl md:text-6xl">Showcase</h1>

    <a
      href={info.showcase_contribution_link}
      target="_blank"
      class="mb-2 block text-center font-header text-lg underline-offset-2 hover:text-blue-900 hover:underline">
      want to add your project?
    </a>

    <hr class="mx-4 mb-6 rounded-full border-2 border-retro-black" />

    <!-- Interactive filter & search controls -->
    <div
      class="mx-4 mb-8 flex flex-col gap-3 rounded-xl border-2 border-retro-black bg-retro-white p-4 text-retro-black shadow-[4px_4px_0px_0px_#232222] md:flex-row md:items-center md:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        {#each filterOptions as option}
          <button
            type="button"
            on:click={() => (activeFilter = option.key)}
            class="rounded-lg border-2 border-retro-black px-3 py-1 font-header text-sm transition-all {activeFilter ===
            option.key
              ? 'bg-blue-600 text-retro-white shadow-[2px_2px_0px_0px_#232222]'
              : 'bg-retro-white text-retro-black hover:bg-blue-100'}">
            {option.label}
          </button>
        {/each}
      </div>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="search"
          bind:value={query}
          placeholder="Search projects or authors..."
          aria-label="Search showcase projects"
          class="rounded-lg border-2 border-retro-black bg-white px-3 py-1.5 font-sans text-sm text-retro-black placeholder:text-retro-gray focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-64" />
        <span class="whitespace-nowrap font-mono text-xs text-retro-gray">
          {filteredProjects.length}/{showcaseProjects.length} shown
        </span>
      </div>
    </div>

    {#if filteredProjects.length > 0}
      <div class="mx-auto grid w-fit grid-cols-1 gap-9 px-4 lg:grid-cols-2">
        {#each filteredProjects as { projectInfo, index } (projectInfo.name)}
          <Project {index} {projectInfo} numProjects={showcaseProjects.length} />
        {/each}
      </div>
    {:else}
      <div
        class="mx-4 flex flex-col items-center gap-3 rounded-xl border-2 border-retro-black bg-retro-white p-8 text-center text-retro-black shadow-[4px_4px_0px_0px_#232222]">
        <p class="font-header text-2xl">No matching projects found</p>
        <button
          type="button"
          on:click={resetFilters}
          class="rounded-lg border-2 border-retro-black bg-blue-300 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] hover:bg-blue-400">
          Reset filters
        </button>
      </div>
    {/if}
  </div>
</div>
