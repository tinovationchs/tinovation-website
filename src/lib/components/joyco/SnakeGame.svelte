<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { popConfettiBurst } from "$lib/confetti";
  import { readHighScore, writeHighScore } from "$lib/joyco/storage";
  import { TINOVATION_ACCENTS } from "$lib/joyco/tinovationColors";
  import { activeTheme } from "$lib/theme";

  type GameState = "idle" | "playing" | "paused" | "gameOver";
  type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
  interface Point {
    x: number;
    y: number;
  }

  const GRID_SIZE = 20;
  const INITIAL_SPEED_MS = 140;
  const MIN_SPEED_MS = 60;
  const STORAGE_KEY = "tino-snake-highscore";

  const OPPOSITES: Record<Direction, Direction> = {
    UP: "DOWN",
    DOWN: "UP",
    LEFT: "RIGHT",
    RIGHT: "LEFT",
  };

  let containerEl: HTMLDivElement | undefined;
  let canvasEl: HTMLCanvasElement | undefined;
  let canvasSize = 260;

  let gameState: GameState = "idle";
  let score = 0;
  let highScore = 0;
  let newRecord = false;

  let snake: Point[] = createInitialSnake();
  let food: Point = generateFood(snake);
  let direction: Direction = "RIGHT";
  let lastMovedDirection: Direction = "RIGHT";
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let touchStart: Point | null = null;

  function createInitialSnake(): Point[] {
    const mid = Math.floor(GRID_SIZE / 2);
    return [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
  }

  function generateFood(occupied: Point[]): Point {
    let candidate: Point;
    do {
      candidate = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (occupied.some((p) => p.x === candidate.x && p.y === candidate.y));
    return candidate;
  }

  function stopLoop() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function scheduleTick() {
    stopLoop();
    const speed = Math.max(MIN_SPEED_MS, INITIAL_SPEED_MS - score * 2);
    timerId = setTimeout(tick, speed);
  }

  function startGame() {
    snake = createInitialSnake();
    food = generateFood(snake);
    direction = "RIGHT";
    lastMovedDirection = "RIGHT";
    score = 0;
    newRecord = false;
    gameState = "playing";
    draw();
    scheduleTick();
    canvasEl?.focus();
  }

  function pauseGame() {
    if (gameState !== "playing") return;
    stopLoop();
    gameState = "paused";
  }

  function resumeGame() {
    if (gameState !== "paused") return;
    gameState = "playing";
    scheduleTick();
    canvasEl?.focus();
  }

  function finishGame() {
    stopLoop();
    gameState = "gameOver";
    if (score > highScore) {
      highScore = score;
      newRecord = true;
      writeHighScore(STORAGE_KEY, highScore);
      popConfettiBurst();
    }
    draw();
  }

  function setDirection(next: Direction) {
    if (OPPOSITES[next] !== lastMovedDirection) {
      direction = next;
    }
  }

  function tick() {
    if (gameState !== "playing") return;

    const head = { ...snake[0] };
    lastMovedDirection = direction;

    if (direction === "UP") head.y -= 1;
    else if (direction === "DOWN") head.y += 1;
    else if (direction === "LEFT") head.x -= 1;
    else if (direction === "RIGHT") head.x += 1;

    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      finishGame();
      return;
    }

    const willEat = head.x === food.x && head.y === food.y;
    const bodyToCheck = willEat ? snake : snake.slice(0, -1);
    if (bodyToCheck.some((seg) => seg.x === head.x && seg.y === head.y)) {
      finishGame();
      return;
    }

    const nextSnake = [head, ...snake];
    if (willEat) {
      score += 1;
      food = generateFood(nextSnake);
    } else {
      nextSnake.pop();
    }

    snake = nextSnake;
    draw();
    scheduleTick();
  }

  function draw() {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = canvasSize * dpr;
    canvasEl.height = canvasSize * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const cell = canvasSize / GRID_SIZE;

    // Subtle grid backdrop using active Tinovation theme
    ctx.fillStyle = $activeTheme.colors.black;
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    ctx.strokeStyle = "rgba(236, 232, 224, 0.06)";
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID_SIZE; i++) {
      const pos = Math.floor(i * cell) + 0.5;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvasSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvasSize, pos);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = TINOVATION_ACCENTS.rose;
    ctx.fillRect(
      food.x * cell + 1,
      food.y * cell + 1,
      Math.max(2, cell - 2),
      Math.max(2, cell - 2)
    );

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? TINOVATION_ACCENTS.gold : TINOVATION_ACCENTS.emerald;
      ctx.fillRect(
        seg.x * cell + 1,
        seg.y * cell + 1,
        Math.max(2, cell - 2),
        Math.max(2, cell - 2)
      );
    });
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!canvasEl || document.activeElement !== canvasEl) return;

    const key = event.key;
    if (key === "ArrowUp" || key === "w" || key === "W") {
      event.preventDefault();
      if (gameState === "playing") setDirection("UP");
    } else if (key === "ArrowDown" || key === "s" || key === "S") {
      event.preventDefault();
      if (gameState === "playing") setDirection("DOWN");
    } else if (key === "ArrowLeft" || key === "a" || key === "A") {
      event.preventDefault();
      if (gameState === "playing") setDirection("LEFT");
    } else if (key === "ArrowRight" || key === "d" || key === "D") {
      event.preventDefault();
      if (gameState === "playing") setDirection("RIGHT");
    } else if (key === " ") {
      event.preventDefault();
      if (gameState === "idle" || gameState === "gameOver") startGame();
      else if (gameState === "playing") pauseGame();
      else if (gameState === "paused") resumeGame();
    } else if (key === "p" || key === "P" || key === "Escape") {
      event.preventDefault();
      if (gameState === "playing") pauseGame();
      else if (gameState === "paused") resumeGame();
    }
  }

  function handleTouchStart(event: TouchEvent) {
    const touch = event.touches[0];
    if (!touch) return;
    touchStart = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent) {
    if (!touchStart || gameState !== "playing") return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 24) setDirection("RIGHT");
      else if (dx < -24) setDirection("LEFT");
    } else {
      if (dy > 24) setDirection("DOWN");
      else if (dy < -24) setDirection("UP");
    }
    touchStart = null;
  }

  onMount(() => {
    highScore = readHighScore(STORAGE_KEY);
    if (containerEl) {
      const updateSize = () => {
        if (!containerEl) return;
        const maxSide = Math.min(containerEl.clientWidth || 280, 320);
        const snapped = Math.max(200, Math.floor(maxSide / GRID_SIZE) * GRID_SIZE);
        canvasSize = snapped;
        draw();
      };
      updateSize();
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(containerEl);
    } else {
      draw();
    }
  });

  onDestroy(() => {
    stopLoop();
    resizeObserver?.disconnect();
  });
</script>

<div bind:this={containerEl} class="flex w-full flex-col items-center gap-3">
  <div class="flex w-full max-w-[320px] items-center justify-between font-mono text-xs sm:text-sm">
    <span class="rounded border border-retro-black bg-retro-white px-2 py-0.5 text-retro-black">
      SCORE: <b>{score}</b>
    </span>
    <span class="rounded border border-retro-black bg-yellow-200 px-2 py-0.5 text-retro-black">
      HI: <b>{highScore}</b>
    </span>
  </div>

  <div
    class="relative overflow-hidden rounded-xl border-2 border-retro-black shadow-[4px_4px_0px_0px_#232222]">
    <canvas
      bind:this={canvasEl}
      tabindex="0"
      aria-label="Snake game canvas. Use arrow keys or WASD to steer, Space to start or pause."
      style={`width: ${canvasSize}px; height: ${canvasSize}px;`}
      class="block cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500"
      on:keydown={handleKeydown}
      on:touchstart|passive={handleTouchStart}
      on:touchend|passive={handleTouchEnd}
      on:click={() => {
        canvasEl?.focus();
        if (gameState === "idle" || gameState === "gameOver") startGame();
      }} />

    {#if gameState !== "playing"}
      <div
        class="bg-retro-black/80 absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-retro-white">
        {#if gameState === "gameOver"}
          <div class="font-header text-2xl text-rose-400">
            {newRecord ? "NEW HIGH SCORE!" : "GAME OVER"}
          </div>
          <div class="font-mono text-sm">Score: {score}</div>
          <button
            type="button"
            on:click={startGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-emerald-400 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Play Again
          </button>
        {:else if gameState === "paused"}
          <div class="font-header text-2xl text-yellow-300">PAUSED</div>
          <button
            type="button"
            on:click={resumeGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-yellow-300 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Resume
          </button>
        {:else}
          <div class="font-header text-2xl text-emerald-300">SNAKE</div>
          <p class="font-sans text-xs text-retro-lightgray">WASD / Arrows or Swipe</p>
          <button
            type="button"
            on:click={startGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-emerald-400 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Start Game
          </button>
        {/if}
      </div>
    {/if}
  </div>

  <!-- On-screen directional buttons for touch / mouse convenience -->
  <div class="flex flex-col items-center gap-1 sm:hidden" aria-label="Snake directional controls">
    <button
      type="button"
      aria-label="Move up"
      on:click={() => (gameState === "playing" ? setDirection("UP") : startGame())}
      class="flex h-9 w-12 items-center justify-center rounded-md border-2 border-retro-black bg-retro-white font-mono text-sm font-bold text-retro-black active:bg-emerald-200">
      ↑
    </button>
    <div class="flex gap-1">
      <button
        type="button"
        aria-label="Move left"
        on:click={() => (gameState === "playing" ? setDirection("LEFT") : startGame())}
        class="flex h-9 w-12 items-center justify-center rounded-md border-2 border-retro-black bg-retro-white font-mono text-sm font-bold text-retro-black active:bg-emerald-200">
        ←
      </button>
      <button
        type="button"
        aria-label="Move down"
        on:click={() => (gameState === "playing" ? setDirection("DOWN") : startGame())}
        class="flex h-9 w-12 items-center justify-center rounded-md border-2 border-retro-black bg-retro-white font-mono text-sm font-bold text-retro-black active:bg-emerald-200">
        ↓
      </button>
      <button
        type="button"
        aria-label="Move right"
        on:click={() => (gameState === "playing" ? setDirection("RIGHT") : startGame())}
        class="flex h-9 w-12 items-center justify-center rounded-md border-2 border-retro-black bg-retro-white font-mono text-sm font-bold text-retro-black active:bg-emerald-200">
        →
      </button>
    </div>
  </div>
</div>
