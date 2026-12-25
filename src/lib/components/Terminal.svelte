<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import info from "$lib/info";
  import { activeTheme, allThemes, themesUnlocked, isThemeActiveForDate } from "$lib/theme";

  interface TerminalLine {
    text: string;
    type: "input" | "output" | "error" | "success" | "ascii";
  }

  const dispatch = createEventDispatcher<{ play: "bricks" | "snake" | "invaders" }>();

  let inputVal = "";
  let terminalLines: TerminalLine[] = [
    { text: "Welcome to the Tinovation Terminal v1.2.0", type: "success" },
    { text: "Type 'help' or click a command chip below. Tab autocompletes.", type: "output" },
  ];

  let commandHistory: string[] = [];
  let historyIndex = -1;

  let scrollContainer: HTMLDivElement;
  let inputEl: HTMLInputElement;

  const quickChips = ["help", "about", "officers", "sprints", "hack", "confetti", "play"];

  const commands: Record<string, string | (() => string | TerminalLine[])> = {
    help: "Available commands:\n  about        - What is Tinovation?\n  officers     - Meet the leadership team\n  sprints      - Learn about our code sprints\n  play [game]  - Launch arcade ('bricks', 'snake', or 'invaders')\n  theme <name> - Change theme (default, halloween, christmas, summer, july4th)\n  hack         - Unlock theme controls\n  clear        - Clear terminal logs\n  confetti     - Celebrate!",
    about:
      "Tinovation is Cupertino High School's premier programming and software development club! We build projects, host PioneerHacks, and run competitive coding workshops.",
    officers: () =>
      `Co-Presidents: ${info.co_presidents.join(", ")}\nVice President: ${
        info.vice_president
      }\nSecretary & Treasurer: ${info.secretary_treasurer}\nOfficers: ${info.officers.join(
        ", "
      )}\nClub Advisor: ${info.club_advisor}`,
    sprints:
      "Code Sprints are 2-week programming cycles. Build custom software, showcase it, earn points, and climb the leaderboard to win cool prizes at the semester's end!",
    confetti: () => {
      import("$lib/confetti").then((mod) => {
        mod.popConfettiBurst();
      });
      return [{ text: "🎉 BOOM! 🎉", type: "success" }];
    },
    snake: () => {
      dispatch("play", "snake");
      return [{ text: "Launching Snake in Fun & Games arcade...", type: "success" }];
    },
    bricks: () => {
      dispatch("play", "bricks");
      return [{ text: "Launching Brick Breaker in Fun & Games arcade...", type: "success" }];
    },
    invaders: () => {
      dispatch("play", "invaders");
      return [{ text: "Launching Space Invaders in Fun & Games arcade...", type: "success" }];
    },
    hack: () => {
      themesUnlocked.set(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("tino-themes-unlocked", "true");
      }

      const currentThemeName = $activeTheme.name;
      let ascii = "";
      let emoji = "💡";

      if (currentThemeName === "halloween") {
        emoji = "👻";
        ascii = `
     .-.
    (o.o)   👻
     |=|
    /   \\
   |     |
    \\___/
   SPOOKY SEASON!
`;
      } else if (currentThemeName === "christmas") {
        emoji = "🎄";
        ascii = `
       *
      / \\
     /   \\   🎄
    /     \\
   /       \\
   ---------
      |_|
   MERRY CS!
`;
      } else if (currentThemeName === "july4th") {
        emoji = "🎆";
        ascii = `
      \\ _ /
     '-.I.-'
    -== o ==-  🎆
     .-'I'-.
      /   \\
    BOOM! 🇺🇸
`;
      } else if (currentThemeName === "summer") {
        emoji = "☀️";
        ascii = `
      \\ _ /
    -= (_) =-  ☀️
      /   \\
    TINOVATION
`;
      } else {
        ascii = `
      ,---.
     /     \\
    |   💡  |
    |  TINO |
     \\     /
      \`---\`
      |___|
      |___|
      (( ))
`;
      }

      return [
        { text: "Unlocking theme controls...", type: "output" },
        { text: `Theme controls unlocked. ${emoji}`, type: "success" },
        { text: ascii, type: "ascii" },
      ];
    },
  };

  const allCommandNames = [...Object.keys(commands), "play", "theme", "clear"];

  function runCommandText(raw: string) {
    const rawInput = raw.trim();
    if (!rawInput) return;

    commandHistory = [rawInput, ...commandHistory.slice(0, 29)];
    historyIndex = -1;

    const args = rawInput.split(/\s+/);
    const cmd = args[0].toLowerCase();

    terminalLines = [...terminalLines, { text: `tinovation@chs:~$ ${rawInput}`, type: "input" }];

    if (cmd === "clear") {
      terminalLines = [];
    } else if (cmd === "play") {
      const arg = args[1]?.toLowerCase();
      const target = arg === "snake" ? "snake" : arg === "invaders" ? "invaders" : "bricks";
      dispatch("play", target);
      const label =
        target === "snake" ? "Snake" : target === "invaders" ? "Space Invaders" : "Brick Breaker";
      terminalLines = [
        ...terminalLines,
        {
          text: `Launching ${label} in Fun & Games arcade...`,
          type: "success",
        },
      ];
    } else if (cmd === "theme") {
      if (args.length < 2) {
        terminalLines = [
          ...terminalLines,
          { text: `Current theme: ${$activeTheme.name} ${$activeTheme.cursor}`, type: "output" },
          { text: `Usage: theme [${Object.keys(allThemes).join("|")}]`, type: "output" },
        ];
      } else {
        const targetThemeName = args[1].toLowerCase();
        if (targetThemeName in allThemes) {
          const isAvailable = isThemeActiveForDate(targetThemeName, new Date()) || $themesUnlocked;
          if (isAvailable) {
            activeTheme.set(allThemes[targetThemeName]);
            if (typeof window !== "undefined") {
              localStorage.setItem("tino-preferred-theme", targetThemeName);
            }
            terminalLines = [
              ...terminalLines,
              {
                text: `Theme successfully updated to: ${targetThemeName} ${allThemes[targetThemeName].cursor}`,
                type: "success",
              },
            ];
          } else {
            terminalLines = [
              ...terminalLines,
              {
                text: allThemes[targetThemeName].terminalOnly
                  ? `Theme '${targetThemeName}' is locked 🔒`
                  : `Theme '${targetThemeName}' is currently locked for this season 🔒`,
                type: "error",
              },
              {
                text: `Available: ${allThemes[targetThemeName].availableRange}. Run 'hack' to unlock theme controls.`,
                type: "output",
              },
            ];
          }
        } else {
          terminalLines = [
            ...terminalLines,
            {
              text: `Theme '${args[1]}' not recognized. Available: ${Object.keys(allThemes).join(
                ", "
              )}`,
              type: "error",
            },
          ];
        }
      }
    } else if (cmd in commands) {
      const result = commands[cmd];
      if (typeof result === "function") {
        const linesToAdd = result();
        if (Array.isArray(linesToAdd)) {
          terminalLines = [...terminalLines, ...linesToAdd];
        } else {
          const formattedLines: TerminalLine[] = linesToAdd
            .split("\n")
            .map((t) => ({ text: t, type: "output" }));
          terminalLines = [...terminalLines, ...formattedLines];
        }
      } else {
        const formattedLines: TerminalLine[] = result
          .split("\n")
          .map((t) => ({ text: t, type: "output" }));
        terminalLines = [...terminalLines, ...formattedLines];
      }
    } else {
      terminalLines = [
        ...terminalLines,
        { text: `bash: command not found: ${cmd}. Type 'help' for commands.`, type: "error" },
      ];
    }

    inputVal = "";
    autoScroll();
  }

  function executeCommand() {
    runCommandText(inputVal);
  }

  function handleInputKeydown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      executeCommand();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (commandHistory.length === 0) return;
      historyIndex = Math.min(commandHistory.length - 1, historyIndex + 1);
      inputVal = commandHistory[historyIndex] ?? "";
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex <= 0) {
        historyIndex = -1;
        inputVal = "";
      } else {
        historyIndex -= 1;
        inputVal = commandHistory[historyIndex] ?? "";
      }
    } else if (event.key === "Tab") {
      event.preventDefault();
      const trimmed = inputVal.trim().toLowerCase();
      if (!trimmed) return;
      const match = allCommandNames.find((name) => name.startsWith(trimmed));
      if (match) {
        inputVal = match;
      }
    }
  }

  function autoScroll() {
    setTimeout(() => {
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }, 10);
  }

  function focusInput() {
    inputEl?.focus();
  }
</script>

<div
  class="my-12 flex w-full flex-col rounded-2xl border-2 border-retro-black bg-retro-black font-jetbrains text-sm text-retro-white shadow-[6px_6px_0px_0px_#232222]"
  on:click={focusInput}
  on:keydown={(e) => e.key === "Enter" && focusInput()}
  role="textbox"
  tabindex="0">
  <!-- Window Header Bar (macOS style) -->
  <div
    class="bg-retro-gray/30 flex select-none flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-retro-black px-4 py-3">
    <div class="flex items-center gap-2">
      <div class="h-3 w-3 rounded-full bg-[#ff5f56]" />
      <div class="h-3 w-3 rounded-full bg-[#ffbd2e]" />
      <div class="h-3 w-3 rounded-full bg-[#27c93f]" />
      <span class="text-retro-white/50 ml-3 font-header text-xs tracking-wider"
        >tinovation@chs: ~</span>
    </div>

    <div class="flex flex-wrap gap-1.5">
      {#each quickChips as chip}
        <button
          type="button"
          on:click|stopPropagation={() => {
            runCommandText(chip);
            focusInput();
          }}
          class="border-retro-white/25 bg-retro-black/60 rounded-md border px-2 py-0.5 text-xs text-retro-lightgray transition-colors hover:border-green-400 hover:text-green-300">
          {chip}
        </button>
      {/each}
    </div>
  </div>

  <!-- Terminal Body -->
  <div
    bind:this={scrollContainer}
    class="hide-scrollbar flex h-64 select-text flex-col gap-1.5 overflow-y-auto p-4">
    {#each terminalLines as line}
      {#if line.type === "ascii"}
        <pre class="select-none font-mono text-xs leading-none text-yellow-400">{line.text}</pre>
      {:else}
        <div
          class="whitespace-pre-wrap leading-relaxed
            {line.type === 'input' ? 'text-blue-300' : ''}
            {line.type === 'error' ? 'text-red-400' : ''}
            {line.type === 'success' ? 'font-bold text-green-400' : ''}
            {line.type === 'output' ? 'text-retro-white' : ''}">
          {line.text}
        </div>
      {/if}
    {/each}

    <!-- Input Line -->
    <div class="mt-1 flex items-center gap-2">
      <span class="select-none text-blue-300">tinovation@chs:~$</span>
      <input
        bind:this={inputEl}
        bind:value={inputVal}
        on:keydown={handleInputKeydown}
        type="text"
        placeholder="type a command..."
        class="placeholder:text-retro-lightgray/40 flex-1 border-none bg-transparent p-0 font-jetbrains text-retro-white caret-green-400 outline-none focus:outline-none focus:ring-0"
        aria-label="Terminal Input" />
    </div>
  </div>
</div>

<style>
  .hide-scrollbar {
    scrollbar-width: none;
  }
  .hide-scrollbar::-webkit-scrollbar {
    display: none;
  }
</style>
