<script lang="ts">
  import info from "$lib/info";
  import ScrambleButton from "$lib/components/joyco/ScrambleButton.svelte";
  import { leaderboardData, leaderboardLastUpdated } from "$lib/leaderboard";
  import LeaderboardMessage from "./LeaderboardMessage.svelte";
  import LeaderboardSwitcher from "./LeaderboardSwitcher.svelte";

  let memberSearch = "";
</script>

<div
  class="mx-4 flex flex-col rounded-lg border-2 border-retro-black bg-retro-white p-4 pt-3 font-mono text-lg sm:mx-12 md:w-[41rem]">
  <h1 class="mt-2 text-center font-header text-5xl md:text-6xl">Leaderboard</h1>

  <div class="grid grid-cols-3 items-baseline">
    <h2
      class="col-span-2 whitespace-nowrap font-header sm:col-span-1 sm:col-start-2 sm:justify-self-center">
      last updated:
      <span class="hidden sm:inline">{leaderboardLastUpdated.format("MMM Do, YYYY")}</span>
      <span class="inline sm:hidden">{leaderboardLastUpdated.format("YYYY-MM-DD")}</span>
    </h2>
    <span class="justify-self-end text-sm md:text-lg">
      <LeaderboardSwitcher />
    </span>
  </div>

  <hr class="mb-4 mt-2 border border-retro-black" />

  <div class="mb-4 rounded-lg bg-purple-100 p-3 font-sans text-base font-semibold text-retro-black">
    <h2 class="font-header text-2xl text-purple-700">How to earn points</h2>
    <p>
      Join {info.meeting_day} meetings, submit code sprint projects, play club activities, and add finished
      work to the showcase. Points help track participation through the semester.
    </p>
    <div class="mt-2 flex flex-wrap gap-3 font-header text-lg">
      <ScrambleButton
        href="/join"
        text="start here"
        class="text-rose-700 underline-offset-2 hover:underline" />
      <ScrambleButton
        href="/showcase"
        text="view showcase"
        class="text-blue-700 underline-offset-2 hover:underline" />
      <ScrambleButton
        href="/resources/scoring"
        text="scoring guide"
        class="text-purple-700 underline-offset-2 hover:underline" />
    </div>
  </div>

  {#await $leaderboardData}
    <LeaderboardMessage>loading data...</LeaderboardMessage>
  {:then data}
    {@const ranked = data.map((person, idx) => ({ person, rank: idx + 1 }))}
    {@const filtered = ranked.filter(({ person }) => {
      const q = memberSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        (person.name ?? "").toLowerCase().includes(q) ||
        (person.comment ?? "").toLowerCase().includes(q)
      );
    })}
    {#if data.length !== 0}
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <input
          type="search"
          bind:value={memberSearch}
          placeholder="Find member or comment..."
          aria-label="Filter leaderboard"
          class="w-full rounded-lg border-2 border-retro-black bg-white px-3 py-1 font-sans text-sm text-retro-black placeholder:text-retro-gray focus:outline-none focus:ring-2 focus:ring-purple-500 sm:w-64" />
        <span class="font-mono text-xs text-retro-gray">
          {filtered.length}/{data.length} members
        </span>
      </div>

      <div class="flex flex-row gap-3.5 pb-2 pl-4 pr-2 text-sm">
        <span>{"#"}</span>
        <span>{"name"}</span>
        <span class="invisible mx-auto md:visible">{"comment"}</span>
        <span>{"points"}</span>
      </div>

      {#if filtered.length > 0}
        <div>
          {#each filtered as { person, rank }}
            <div
              class="flex flex-row items-baseline gap-4 p-4 transition-colors first:rounded-t-lg last:rounded-b-lg {rank ===
              1
                ? 'bg-[#c49f25] text-retro-white'
                : rank === 2
                ? 'bg-[#8f8f8f] text-retro-white'
                : rank === 3
                ? 'bg-yellow-700 text-retro-white'
                : 'odd:bg-retro-lightgray even:bg-retro-white hover:bg-purple-100/80'}">
              <span class="md:w-[16rem]">
                <span>{rank}</span>
                <span>{person.name ?? "???"}</span>
              </span>
              <span class="invisible h-0 w-0 text-sm md:visible md:h-auto md:w-56"
                >{person.comment ?? ""}</span>
              <span class="ml-auto">{person.totalPoints ?? "???"}</span>
            </div>
          {/each}
        </div>
      {:else}
        <LeaderboardMessage>no matching members...</LeaderboardMessage>
      {/if}
    {:else}
      <LeaderboardMessage>no data yet...</LeaderboardMessage>
    {/if}
  {/await}
</div>
