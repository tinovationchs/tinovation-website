<script lang="ts">
  import info from "$lib/info";

  type RoleGroup = "all" | "leadership" | "officers";

  interface OfficerProfile {
    name: string;
    role: string;
    group: Exclude<RoleGroup, "all">;
    badgeClass: string;
    dotClass: string;
  }

  const profiles: OfficerProfile[] = [
    ...info.co_presidents.map((name) => ({
      name,
      role: "Co-President",
      group: "leadership" as const,
      badgeClass: "bg-purple-200 text-purple-900",
      dotClass: "bg-purple-500",
    })),
    {
      name: info.vice_president,
      role: "Vice President",
      group: "leadership",
      badgeClass: "bg-sky-200 text-sky-900",
      dotClass: "bg-sky-500",
    },
    {
      name: info.secretary_treasurer,
      role: "Secretary / Treasurer",
      group: "leadership",
      badgeClass: "bg-emerald-200 text-emerald-900",
      dotClass: "bg-emerald-500",
    },
    ...info.officers.map((name) => ({
      name,
      role: "Officer",
      group: "officers" as const,
      badgeClass: "bg-rose-200 text-rose-900",
      dotClass: "bg-rose-500",
    })),
    {
      name: info.club_advisor,
      role: "Club Advisor",
      group: "leadership",
      badgeClass: "bg-amber-200 text-amber-900",
      dotClass: "bg-amber-500",
    },
  ];

  let activeGroup: RoleGroup = "all";
  let selectedName: string | null = null;

  $: visibleProfiles =
    activeGroup === "all" ? profiles : profiles.filter((p) => p.group === activeGroup);
</script>

<div class="mt-4 flex flex-col gap-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="font-header text-4xl">The Officer Team</h2>

    <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter officer team">
      {#each [{ key: "all", label: `All (${profiles.length})` }, { key: "leadership", label: "Exec & Advisor" }, { key: "officers", label: "Officers" }] as tab}
        <button
          type="button"
          on:click={() =>
            (activeGroup = tab.key === "leadership" || tab.key === "officers" ? tab.key : "all")}
          class="rounded-lg border-2 border-retro-black px-3 py-1 font-header text-sm transition-all {activeGroup ===
          tab.key
            ? 'bg-retro-white text-retro-black shadow-[2px_2px_0px_0px_#232222]'
            : 'bg-retro-black/40 hover:bg-retro-black/70 text-retro-white'}">
          {tab.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
    {#each visibleProfiles as person (person.name)}
      {@const isSelected = selectedName === person.name}
      <button
        type="button"
        on:click={() => (selectedName = isSelected ? null : person.name)}
        class="group flex flex-col items-start gap-2 rounded-xl border-2 border-retro-black bg-retro-white p-3.5 text-left text-retro-black transition-all duration-150 hover:-translate-y-1 hover:shadow-[5px_5px_0px_0px_#232222] {isSelected
          ? '-translate-y-0.5 shadow-[5px_5px_0px_0px_#232222] ring-2 ring-yellow-400'
          : 'shadow-[3px_3px_0px_0px_#232222]'}">
        <span
          class="inline-flex items-center gap-1.5 rounded-full border border-retro-black px-2 py-0.5 font-mono text-[11px] font-bold uppercase {person.badgeClass}">
          <span class="h-2 w-2 rounded-full {person.dotClass}" />
          {person.role}
        </span>
        <span class="font-header text-xl leading-tight text-retro-black group-hover:text-amber-700">
          {person.name}
        </span>
      </button>
    {/each}
  </div>
</div>
