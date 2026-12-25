<script lang="ts">
  import Footer from "$lib/components/Footer.svelte";
  import HomePageLogo from "$lib/components/HomePageLogo.svelte";
  import SocialsBar from "$lib/components/SocialsBar.svelte";
  import Terminal from "$lib/components/Terminal.svelte";
  import ActionHint from "$lib/components/joyco/ActionHint.svelte";
  import BrickBreaker from "$lib/components/joyco/BrickBreaker.svelte";
  import FeaturedWorkPreview from "$lib/components/joyco/FeaturedWorkPreview.svelte";
  import Magnetic from "$lib/components/joyco/Magnetic.svelte";
  import Marquee from "$lib/components/joyco/Marquee.svelte";
  import ScrambleButton from "$lib/components/joyco/ScrambleButton.svelte";
  import SnakeGame from "$lib/components/joyco/SnakeGame.svelte";
  import SpaceInvaders from "$lib/components/joyco/SpaceInvaders.svelte";
  import OfficerCarousel from "$lib/components/OfficerCarousel.svelte";
  import { copyWithHint } from "$lib/joyco/clipboard";
  import { scrambleOnHover } from "$lib/joyco/scramble";
  import { pendingArcadeGame, type ArcadeGameId } from "$lib/joyco/siteState";
  import { activeTheme, getThemeCraftMode } from "$lib/theme";
  import info from "$lib/info";
  import showcaseProjects from "$lib/showcase";

  let arcadeOpen = false;
  let activeGame: ArcadeGameId = "bricks";
  let funGamesSection: HTMLDivElement | undefined;

  type PillarKey = "build" | "learn" | "showcase";
  let activePillar: PillarKey = "build";

  const pillars: {
    key: PillarKey;
    title: string;
    summary: string;
    detail: string;
    ctaLabel: string;
    ctaHref: string;
    cardClass: string;
    activeClass: string;
    titleClass: string;
  }[] = [
    {
      key: "build",
      title: "Build",
      summary: "Join short project sprints and ship something real with friends.",
      detail:
        "Every ~2 weeks we kick off a focused sprint. Team up or go solo, pick any stack, and demo what you built.",
      ctaLabel: "How sprints work →",
      ctaHref: "/join",
      cardClass: "bg-yellow-100 hover:bg-yellow-200/70",
      activeClass: "ring-2 ring-retro-black shadow-[3px_3px_0px_0px_#232222]",
      titleClass: "text-amber-700",
    },
    {
      key: "learn",
      title: "Learn",
      summary: "Use guides, workshops, and officer help even if you are new to coding.",
      detail:
        "Browse beginner-to-advanced guides on Web Dev, Python, Git, and APIs, or grab live debugging help during meetings.",
      ctaLabel: "Explore guides →",
      ctaHref: "/resources",
      cardClass: "bg-blue-100 hover:bg-blue-200/70",
      activeClass: "ring-2 ring-retro-black shadow-[3px_3px_0px_0px_#232222]",
      titleClass: "text-blue-700",
    },
    {
      key: "showcase",
      title: "Showcase",
      summary: "Submit projects for points, prizes, and the club project gallery.",
      detail:
        "Published projects earn leaderboard points toward end-of-semester prizes and a permanent spot in our member showcase.",
      ctaLabel: "View leaderboard →",
      ctaHref: "/leaderboard",
      cardClass: "bg-green-100 hover:bg-green-200/70",
      activeClass: "ring-2 ring-retro-black shadow-[3px_3px_0px_0px_#232222]",
      titleClass: "text-green-700",
    },
  ];

  $: selectedPillar = pillars.find((p) => p.key === activePillar) ?? pillars[0];

  function openArcade(game: ArcadeGameId, scroll = false) {
    activeGame = game;
    arcadeOpen = true;
    if (scroll && funGamesSection) {
      funGamesSection.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  $: if ($pendingArcadeGame && typeof window !== "undefined") {
    const requested = $pendingArcadeGame;
    pendingArcadeGame.set(null);
    openArcade(requested, true);
  }

  const partnerLogos = [
    { src: "/website/twitch_full.svg", alt: "Twitch" },
    { src: "/website/figma_full.svg", alt: "Figma" },
    { src: "/website/mongodb_full.svg", alt: "MongoDB" },
    { src: "/website/koss.svg", alt: "Koss" },
    { src: "/website/soldered.png", alt: "Soldered Electronics" },
  ];
</script>

<svelte:head>
  <title>{"Tinovation"}</title>
  <meta property="og:title" content={"Tinovation"} />
  <meta property="theme-color" content="#cfb340" />
</svelte:head>

<!-- CONTENT STREAM -->
<div
  class="flex w-full flex-col text-lg text-retro-white md:items-center {getThemeCraftMode(
    $activeTheme.name
  )
    ? 'bg-transparent'
    : 'bg-retro-gray'}">
  <!-- BANNER/HEADER THINGY -->
  <div
    class="relative flex min-h-[45rem] w-full flex-col items-center justify-between overflow-hidden rounded-b-3xl pb-6 {getThemeCraftMode(
      $activeTheme.name
    )
      ? 'bg-transparent'
      : 'bg-retro-black'}">
    <div class="relative z-10 flex flex-col items-center pt-48 md:pt-56">
      <HomePageLogo />

      <h1 class="mt-4 font-header text-6xl font-semibold text-retro-white md:text-7xl">
        Tinovation
      </h1>
      <h3 use:scrambleOnHover class="font-header text-lg text-retro-white md:text-2xl">
        programming club at CHS
      </h3>

      {#if $activeTheme.badge}
        <span
          class="mt-3 animate-pulse rounded-full border-2 border-retro-black bg-retro-white px-4 py-1 font-header text-xs font-bold uppercase tracking-wider text-retro-black shadow-[2px_2px_0px_0px_#232222]">
          {$activeTheme.badge}
        </span>
      {/if}

      <SocialsBar />
    </div>
  </div>

  <!-- ACTUAL CONTENT -->
  <div class="my-12 flex w-fit flex-col gap-4 px-4 md:w-[46rem]">
    <!-- ============== -->
    <!-- ABOUT US BLOCK -->
    <!-- ============== -->
    <h2 class="font-header text-4xl">About Us</h2>
    <p>
      Tinovation is the largest programming and software development club at Cupertino High School!
      At Tinovation, you will build innovative projects with your fellow programmers and improve
      upon your coding skills. Anyone can learn to bring an idea to life!
    </p>

    <!-- =================== -->
    <!-- THIS YEAR SNAPSHOT -->
    <!-- =================== -->
    <div
      class="my-4 rounded-lg border-2 border-retro-black bg-retro-white p-4 font-semibold text-retro-black shadow-[4px_4px_0px_0px_#232222]">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 class="font-header text-4xl text-amber-700">This Year</h2>
          <p class="mt-1 text-lg">
            {info.school_year}: {info.current_focus}.
          </p>
        </div>

        <Magnetic strength={0.22}>
          <ScrambleButton
            href="/join"
            text="start here"
            class="inline-block w-fit rounded-lg border-2 border-retro-black bg-rose-400 px-4 py-2 font-header text-lg text-retro-black shadow-[3px_3px_0px_0px_#232222] transition-all hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#232222] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_#232222]" />
        </Magnetic>
      </div>

      <div class="mt-4 grid grid-cols-1 gap-3 text-base sm:grid-cols-3">
        {#each pillars as pillar}
          {@const isSelected = pillar.key === activePillar}
          <button
            type="button"
            aria-pressed={isSelected}
            on:click={() => (activePillar = pillar.key)}
            class="rounded-lg p-3 text-left transition-all {pillar.cardClass} {isSelected
              ? pillar.activeClass
              : 'opacity-85 hover:opacity-100'}">
            <h3 class="font-header text-xl {pillar.titleClass}">{pillar.title}</h3>
            <p>{pillar.summary}</p>
          </button>
        {/each}
      </div>

      <div
        class="bg-retro-lightgray/40 mt-3 flex flex-col justify-between gap-2 rounded-lg border-2 border-retro-black px-3 py-2.5 text-sm sm:flex-row sm:items-center">
        <p class="font-normal text-retro-black">{selectedPillar.detail}</p>
        <ScrambleButton
          href={selectedPillar.ctaHref}
          text={selectedPillar.ctaLabel}
          class="shrink-0 font-header text-base font-bold text-retro-black underline underline-offset-2 hover:text-amber-700" />
      </div>
    </div>

    <!-- ================= -->
    <!-- CREDIBILITY BLOCK -->
    <!-- ================= -->
    <div class="grid grid-cols-1 gap-3 font-header text-retro-black sm:grid-cols-3">
      <div class="rounded-lg border-2 border-retro-black bg-pink-200 p-3 shadow-md">
        <div class="text-3xl text-pink-700">{showcaseProjects.length}+</div>
        <div class="text-lg">member projects</div>
      </div>
      <div class="rounded-lg border-2 border-retro-black bg-sky-200 p-3 shadow-md">
        <div class="text-3xl text-sky-700">100s</div>
        <div class="text-lg">of hackathon builders</div>
      </div>
      <div class="rounded-lg border-2 border-retro-black bg-emerald-200 p-3 shadow-md">
        <div class="text-3xl text-emerald-700">0</div>
        <div class="text-lg">experience required</div>
      </div>
    </div>

    <!-- ================== -->
    <!-- INDUSTRY PARTNERS  -->
    <!-- ================== -->
    <a
      href="/partners"
      class="mt-4 flex flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-retro-black bg-retro-white py-4 shadow-[4px_4px_0px_0px_#232222] transition-transform hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_#232222]">
      <h3 class="mb-3 font-header text-xl text-retro-black">Supported By</h3>
      <Marquee speedSeconds={22} class="opacity-85">
        {#each partnerLogos as logo}
          <img
            src={logo.src}
            alt={logo.alt}
            class="h-8 w-28 object-contain transition-transform hover:scale-110" />
        {/each}
      </Marquee>
    </a>

    <!-- =============== -->
    <!-- LINKS AND STUFF -->
    <!-- =============== -->
    <div
      class="mt-2 flex w-full flex-row flex-wrap gap-4 px-2 text-center text-retro-black lg:flex-nowrap">
      <a
        href="/join"
        class="flex w-full flex-col gap-1 rounded-lg border-2 border-retro-black bg-gradient-to-br from-rose-200 via-pink-300 to-orange-200 p-2 shadow-lg transition ease-in hover:-translate-y-0.5 hover:scale-[102%] hover:shadow-2xl">
        <h2 use:scrambleOnHover class="text-xl font-bold">Start Here</h2>
        <p>New to Tinovation? Learn how meetings, sprints, points, and project help work.</p>
      </a>
      <a
        href="/resources"
        class="flex w-full flex-col gap-1 rounded-lg border-2 border-retro-black bg-gradient-to-br from-purple-400 via-purple-600 to-purple-800 p-2 text-retro-white shadow-lg transition ease-in hover:-translate-y-0.5 hover:scale-[102%] hover:shadow-2xl">
        <h2 use:scrambleOnHover class="text-xl font-bold">Coding Resources</h2>
        <p>
          A collection of guides and external links designed to help members figure things out on
          their own.
        </p>
      </a>
      <a
        href="/showcase"
        class="flex w-full flex-col gap-1 rounded-lg border-2 border-retro-black bg-gradient-to-tl from-indigo-200 via-red-200 to-yellow-100 p-2 shadow-lg transition ease-in hover:-translate-y-0.5 hover:scale-[102%] hover:shadow-2xl">
        <h2 use:scrambleOnHover class="text-xl font-bold">Project Showcase</h2>
        <p>
          Several cool projects made by Tinovation members, both past and present. Use for
          inspiration!
        </p>
      </a>
    </div>

    <FeaturedWorkPreview />

    <!-- =================== -->
    <!-- MEETING TIMES BLOCK -->
    <!-- =================== -->
    <h2 class="mt-4 font-header text-4xl">Meeting Times</h2>
    <div class="mb-4 flex flex-col gap-1 text-xl">
      <p>
        <em class="not-italic text-blue-300">{info.meeting_day}</em> during
        <em class="not-italic text-green-300">{info.meeting_time}</em>
        at
        <a
          href={info.meeting_room_link}
          target="_blank"
          class="text-red-300 transition duration-100 ease-in-out hover:underline"
          >{info.meeting_room}</a>
      </p>
    </div>

    <!-- ================== -->
    <!-- CODE SPRINTS BLOCK -->
    <!-- ================== -->
    <div
      class="my-4 rounded-lg bg-retro-white p-4 font-semibold text-retro-black shadow-md shadow-retro-white">
      <div class="flex flex-row items-center gap-4">
        <h2 class="font-header text-4xl text-rose-400">Code Sprints</h2>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="h-10 w-10 fill-yellow-400 stroke-rose-400 stroke-[1.5]">
          <path
            fill-rule="evenodd"
            d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z"
            clip-rule="evenodd" />
        </svg>
      </div>
      <hr class="my-2 rounded border-2 border-rose-400" />
      <p>
        Our club will mostly consist of code sprints that last ~2 weeks, where members will be able
        to learn and improve by creating their own projects in a short timeframe. They will be able
        to earn points that count towards winning prizes at the end of the semester!

        <ScrambleButton
          href="/leaderboard"
          text="check leaderboard"
          class="text-semibold group mt-2 flex w-fit flex-row items-center justify-center gap-1 self-center rounded-lg text-center text-lg font-bold text-rose-400 transition duration-100 ease-in hover:translate-x-1">
          <svg
            slot="trailing"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="3"
            stroke="currentColor"
            class="inline-block h-4 w-4 transition duration-[25ms] ease-in">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </ScrambleButton>
      </p>
    </div>

    <!-- ========== -->
    <!-- FUN? BLOCK -->
    <!-- ========== -->
    <div
      bind:this={funGamesSection}
      class="my-4 rounded-lg bg-slate-100 p-4 font-semibold text-retro-black shadow-md shadow-slate-100">
      <div class="flex flex-row items-center gap-4">
        <h2 class="font-header text-4xl text-indigo-500">Fun & Games?</h2>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="h-10 w-10 -translate-y-0.5 fill-pink-400 stroke-retro-black stroke-1">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.87c1.355 0 2.697.055 4.024.165C17.155 8.51 18 9.473 18 10.608v2.513m-3-4.87v-1.5m-6 1.5v-1.5m12 9.75l-1.5.75a3.354 3.354 0 01-3 0 3.354 3.354 0 00-3 0 3.354 3.354 0 01-3 0 3.354 3.354 0 00-3 0 3.354 3.354 0 01-3 0L3 16.5m15-3.38a48.474 48.474 0 00-6-.37c-2.032 0-4.034.125-6 .37m12 0c.39.049.777.102 1.163.16 1.07.16 1.837 1.094 1.837 2.175v5.17c0 .62-.504 1.124-1.125 1.124H4.125A1.125 1.125 0 013 20.625v-5.17c0-1.08.768-2.014 1.837-2.174A47.78 47.78 0 016 13.12M12.265 3.11a.375.375 0 11-.53 0L12 2.845l.265.265zm-3 0a.375.375 0 11-.53 0L9 2.845l.265.265zm6 0a.375.375 0 11-.53 0L15 2.845l.265.265z" />
        </svg>
      </div>
      <hr class="my-2 rounded border-2 border-indigo-500" />
      <p>
        To be honest, coding can be quite frustrating. That's why we want to maintain a relaxed,
        casual environment for anyone to work on their projects or just to hang out. We will also
        have fun interim activities to keep members engaged and even to win some points! :D
      </p>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <Magnetic strength={0.18}>
          <ScrambleButton
            text="Play Brick Breaker"
            on:click={() => openArcade("bricks")}
            class="rounded-lg border-2 border-retro-black px-3 py-1.5 font-header text-base shadow-[2px_2px_0px_0px_#232222] transition-all {arcadeOpen &&
            activeGame === 'bricks'
              ? 'bg-indigo-500 text-retro-white'
              : 'bg-indigo-200 text-retro-black hover:bg-indigo-300'}" />
        </Magnetic>
        <Magnetic strength={0.18}>
          <ScrambleButton
            text="Play Snake"
            on:click={() => openArcade("snake")}
            class="rounded-lg border-2 border-retro-black px-3 py-1.5 font-header text-base shadow-[2px_2px_0px_0px_#232222] transition-all {arcadeOpen &&
            activeGame === 'snake'
              ? 'bg-emerald-500 text-retro-white'
              : 'bg-emerald-200 text-retro-black hover:bg-emerald-300'}" />
        </Magnetic>
        <Magnetic strength={0.18}>
          <ScrambleButton
            text="Play Space Invaders"
            on:click={() => openArcade("invaders")}
            class="rounded-lg border-2 border-retro-black px-3 py-1.5 font-header text-base shadow-[2px_2px_0px_0px_#232222] transition-all {arcadeOpen &&
            activeGame === 'invaders'
              ? 'bg-rose-500 text-retro-white'
              : 'bg-rose-200 text-retro-black hover:bg-rose-300'}" />
        </Magnetic>
        {#if arcadeOpen}
          <button
            type="button"
            on:click={() => (arcadeOpen = false)}
            class="ml-auto rounded-lg border-2 border-retro-black bg-retro-white px-3 py-1.5 font-header text-sm text-retro-black hover:bg-rose-100">
            Hide Arcade
          </button>
        {/if}
      </div>

      {#if arcadeOpen}
        <div class="mt-4 rounded-xl border-2 border-retro-black bg-retro-white p-4">
          {#if activeGame === "bricks"}
            <BrickBreaker />
          {:else if activeGame === "snake"}
            <SnakeGame />
          {:else}
            <SpaceInvaders />
          {/if}
        </div>
      {/if}
    </div>

    <!-- ================== -->
    <!-- PIONEERHACKS BLOCK -->
    <!-- ================== -->
    <div
      class="my-4 rounded-lg bg-[#bde5ef] p-4 font-semibold text-[#653d24] shadow-md shadow-[#bde5ef]">
      <div class="flex flex-row items-center gap-4">
        <h2 class="font-header text-4xl text-[#cd8c4a] transition ease-in">PioneerHacks</h2>
        <img src="/website/pioneerhacks_logo.png" alt="pioneerhacks logo" class="inline w-12" />
      </div>

      <hr class="my-2 rounded border-2 border-[#cd8c4a]" />

      <p>
        Every year, Tinovation runs PioneerHacks, a hackathon where hundreds of teenagers across the
        Bay Area compete to build winning products with tech.
      </p>

      <ScrambleButton
        href={info.pioneerhacks_link}
        target="_blank"
        text="more info"
        class="text-semibold group mt-2 flex w-fit flex-row items-center justify-center gap-1 self-center rounded-lg text-center text-lg font-bold text-[#cd8c4a] transition duration-100 ease-in hover:translate-x-1">
        <svg
          slot="trailing"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="3"
          stroke="currentColor"
          class="inline-block h-4 w-4 transition duration-[25ms] ease-in">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
        </svg>
      </ScrambleButton>
    </div>

    <!-- ================== -->
    <!-- OFFICER TEAM BLOCK -->
    <!-- ================== -->
    <OfficerCarousel />

    <!-- ======================= -->
    <!-- INTERACTIVE TERMINAL CLI -->
    <!-- ======================= -->
    <div class="mt-12 w-full">
      <h2 class="font-header text-4xl">Interactive CLI</h2>
      <Terminal on:play={(e) => openArcade(e.detail, true)} />
    </div>
  </div>

  <!-- ===================== -->
  <!-- CONTACT INFO & FOOTER -->
  <!-- ===================== -->
  <Footer isBgTransparent={false}>
    <div class="flex flex-row justify-center">
      <div class="my-16 flex w-fit flex-col justify-center gap-2">
        <h2 class="text-4xl">Contact Us</h2>

        <div class="flex w-fit flex-col gap-2 p-4 pt-2 text-left">
          <div>
            <span class="select-none">Instagram: </span><a
              href={info.instagram_link}
              target="_blank"
              class="inline underline underline-offset-4 hover:text-purple-400"
              >{info.instagram_link.replace(/(www.)|(https:\/\/)/g, "")}</a>
          </div>
          <div>
            <span class="select-none">{"Email: "}</span>
            <ActionHint let:emit>
              <button
                type="button"
                title="Click to copy email"
                on:click={() => copyWithHint(info.email, emit)}
                class="inline cursor-pointer underline underline-offset-4 transition-colors hover:text-blue-400">
                {info.email}
              </button>
            </ActionHint>
          </div>
          <div>
            <span class="select-none">{"Club Advisor Email: "}</span>
            <ActionHint let:emit>
              <button
                type="button"
                title="Click to copy advisor email"
                on:click={() => copyWithHint(info.club_advisor_email, emit)}
                class="inline cursor-pointer underline underline-offset-4 transition-colors hover:text-blue-400">
                {info.club_advisor_email}
              </button>
            </ActionHint>
          </div>
          <div>
            <span class="select-none">GitHub: </span><a
              href={info.github_link}
              target="_blank"
              class="inline underline underline-offset-4 hover:text-purple-400"
              >{info.github_link.replace(/(www.)|(https:\/\/)/g, "")}</a>
          </div>
        </div>

        <!-- <hr class="border rounded border-retro-white mx-2"/> -->
      </div>
    </div>
  </Footer>
</div>
