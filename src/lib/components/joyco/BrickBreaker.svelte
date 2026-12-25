<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { popConfettiBurst } from "$lib/confetti";
  import { readHighScore, writeHighScore } from "$lib/joyco/storage";
  import { TINOVATION_ACCENTS } from "$lib/joyco/tinovationColors";
  import { activeTheme } from "$lib/theme";

  type GameState = "idle" | "playing" | "paused" | "levelComplete" | "won" | "lost";
  type BrickKind = "N" | "S" | "M";

  interface Brick {
    x: number;
    y: number;
    w: number;
    h: number;
    kind: BrickKind;
    hp: number;
    maxHp: number;
  }

  const STORAGE_KEY = "tino-brickbreaker-highscore";
  const ASPECT_RATIO = 4 / 3;

  const LEVELS: { name: string; speed: number; rows: string[] }[] = [
    {
      name: "First Steps",
      speed: 4.4,
      rows: ["NNNNNNNN", "NNNNNNNN", "NNNNNNNN"],
    },
    {
      name: "Checkerboard",
      speed: 4.8,
      rows: ["N.N.N.N.", ".N.N.N.N", "N.N.N.N.", ".N.N.N.N"],
    },
    {
      name: "Strong Core",
      speed: 5.1,
      rows: ["NNNNNNNN", "NSSSSSSN", "NSNNNNNS", "NSSSSSSN"],
    },
    {
      name: "Metal Fort",
      speed: 5.4,
      rows: ["..MMMM..", ".SSSSSS.", "NNNNNNNN", "S.N..N.S"],
    },
  ];

  const BRICK_COLORS: Record<BrickKind, string> = {
    N: TINOVATION_ACCENTS.sky,
    S: TINOVATION_ACCENTS.rose,
    M: TINOVATION_ACCENTS.gold,
  };

  let containerEl: HTMLDivElement | undefined;
  let canvasEl: HTMLCanvasElement | undefined;
  let width = 360;
  let height = 270;

  let gameState: GameState = "idle";
  let score = 0;
  let highScore = 0;
  let levelIdx = 0;
  let lives = 3;
  let combo = 0;
  let newRecord = false;

  let bricks: Brick[] = [];
  let paddleX = 0;
  let paddleW = 72;
  let paddleH = 10;
  let paddleY = 0;
  let paddleVel = 0;

  let ballX = 0;
  let ballY = 0;
  let ballVX = 0;
  let ballVY = 0;
  let ballR = 6;
  let ballLaunched = false;
  let trail: { x: number; y: number }[] = [];

  let rafId = 0;
  let lastTime = 0;
  let resizeObserver: ResizeObserver | null = null;

  function buildBricks(idx: number) {
    const level = LEVELS[idx] ?? LEVELS[0];
    const rows = level.rows;
    const cols = rows[0]?.length ?? 8;
    const sidePad = width * 0.05;
    const topPad = height * 0.12;
    const gap = 4;
    const brickW = (width - sidePad * 2 - gap * (cols - 1)) / cols;
    const brickH = Math.max(12, Math.floor(height * 0.055));

    const built: Brick[] = [];
    rows.forEach((rowStr, r) => {
      for (let c = 0; c < rowStr.length; c++) {
        const ch = rowStr[c];
        if (ch !== "N" && ch !== "S" && ch !== "M") continue;
        const hp = ch === "M" ? 3 : ch === "S" ? 2 : 1;
        built.push({
          x: sidePad + c * (brickW + gap),
          y: topPad + r * (brickH + gap),
          w: brickW,
          h: brickH,
          kind: ch,
          hp,
          maxHp: hp,
        });
      }
    });
    bricks = built;
  }

  function resetPaddleAndBall() {
    paddleW = Math.max(52, width * 0.22);
    paddleH = Math.max(8, height * 0.036);
    paddleX = (width - paddleW) / 2;
    paddleY = height - height * 0.09;
    paddleVel = 0;

    ballR = Math.max(5, Math.min(8, width * 0.018));
    ballLaunched = false;
    ballX = paddleX + paddleW / 2;
    ballY = paddleY - ballR - 1;
    ballVX = 0;
    ballVY = 0;
    trail = [];
  }

  function launchBall() {
    if (ballLaunched || gameState !== "playing") return;
    const speed = LEVELS[levelIdx]?.speed ?? 4.5;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.55;
    ballVX = Math.cos(angle) * speed;
    ballVY = Math.sin(angle) * speed;
    ballLaunched = true;
  }

  function startLoop() {
    stopLoop();
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (typeof window !== "undefined" && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function startGame() {
    score = 0;
    levelIdx = 0;
    lives = 3;
    combo = 0;
    newRecord = false;
    buildBricks(0);
    resetPaddleAndBall();
    gameState = "playing";
    launchBall();
    draw();
    startLoop();
    canvasEl?.focus();
  }

  function nextLevel() {
    levelIdx += 1;
    combo = 0;
    buildBricks(levelIdx);
    resetPaddleAndBall();
    gameState = "playing";
    launchBall();
    startLoop();
    canvasEl?.focus();
  }

  function pauseGame() {
    if (gameState !== "playing") return;
    stopLoop();
    gameState = "paused";
    draw();
  }

  function resumeGame() {
    if (gameState !== "paused") return;
    gameState = "playing";
    startLoop();
    canvasEl?.focus();
  }

  function saveScoreIfHigh() {
    if (score > highScore) {
      highScore = score;
      newRecord = true;
      writeHighScore(STORAGE_KEY, highScore);
      popConfettiBurst();
    }
  }

  function loop(now: number) {
    if (gameState !== "playing") return;
    const dtScale = Math.min((now - lastTime) / (1000 / 60), 2.2);
    lastTime = now;

    // Move paddle from keyboard
    if (paddleVel !== 0) {
      paddleX = Math.max(0, Math.min(width - paddleW, paddleX + paddleVel * dtScale));
      if (!ballLaunched) {
        ballX = paddleX + paddleW / 2;
      }
    }

    if (ballLaunched) {
      trail = [...trail.slice(-5), { x: ballX, y: ballY }];
      ballX += ballVX * dtScale;
      ballY += ballVY * dtScale;

      // Wall bounce
      if (ballX - ballR <= 0) {
        ballX = ballR;
        ballVX = Math.abs(ballVX);
      } else if (ballX + ballR >= width) {
        ballX = width - ballR;
        ballVX = -Math.abs(ballVX);
      }

      if (ballY - ballR <= 0) {
        ballY = ballR;
        ballVY = Math.abs(ballVY);
      }

      // Paddle bounce
      if (
        ballVY > 0 &&
        ballY + ballR >= paddleY &&
        ballY - ballR <= paddleY + paddleH &&
        ballX >= paddleX - ballR * 0.5 &&
        ballX <= paddleX + paddleW + ballR * 0.5
      ) {
        const hitNorm = ((ballX - (paddleX + paddleW / 2)) / (paddleW / 2)) * (Math.PI / 3);
        const speed = Math.hypot(ballVX, ballVY);
        ballVX = Math.sin(hitNorm) * speed;
        ballVY = -Math.abs(Math.cos(hitNorm) * speed);
        ballY = paddleY - ballR;
        combo = 0;
      }

      // Brick collisions
      for (let i = bricks.length - 1; i >= 0; i--) {
        const b = bricks[i];
        const closestX = Math.max(b.x, Math.min(ballX, b.x + b.w));
        const closestY = Math.max(b.y, Math.min(ballY, b.y + b.h));
        const dx = ballX - closestX;
        const dy = ballY - closestY;
        if (dx * dx + dy * dy <= ballR * ballR) {
          const overlapLeft = ballX + ballR - b.x;
          const overlapRight = b.x + b.w - (ballX - ballR);
          const overlapTop = ballY + ballR - b.y;
          const overlapBottom = b.y + b.h - (ballY - ballR);
          const minOverlapX = Math.min(overlapLeft, overlapRight);
          const minOverlapY = Math.min(overlapTop, overlapBottom);

          if (minOverlapX < minOverlapY) {
            ballVX = -ballVX;
          } else {
            ballVY = -ballVY;
          }

          b.hp -= 1;
          combo = Math.min(combo + 1, 8);
          const basePts = b.kind === "M" ? 40 : b.kind === "S" ? 25 : 10;
          score += Math.round(basePts * (1 + (combo - 1) * 0.25));

          if (b.hp <= 0) {
            bricks.splice(i, 1);
          }
          break;
        }
      }

      // Level cleared?
      if (bricks.length === 0) {
        score += 200;
        stopLoop();
        if (levelIdx + 1 >= LEVELS.length) {
          gameState = "won";
          saveScoreIfHigh();
          popConfettiBurst();
        } else {
          gameState = "levelComplete";
        }
        draw();
        return;
      }

      // Ball missed bottom
      if (ballY - ballR > height) {
        lives -= 1;
        combo = 0;
        if (lives <= 0) {
          stopLoop();
          gameState = "lost";
          saveScoreIfHigh();
          draw();
          return;
        }
        resetPaddleAndBall();
      }
    }

    draw();
    rafId = requestAnimationFrame(loop);
  }

  function draw() {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = width * dpr;
    canvasEl.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = $activeTheme.colors.black;
    ctx.fillRect(0, 0, width, height);

    // Bricks
    for (const b of bricks) {
      ctx.globalAlpha = 0.45 + 0.55 * (b.hp / b.maxHp);
      ctx.fillStyle = BRICK_COLORS[b.kind];
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Trail
    trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / trail.length;
      ctx.globalAlpha = ratio * 0.35;
      ctx.fillStyle = TINOVATION_ACCENTS.gold;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ballR * (0.4 + 0.6 * ratio), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Ball
    ctx.fillStyle = $activeTheme.colors.white;
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballR, 0, Math.PI * 2);
    ctx.fill();

    // Paddle
    ctx.fillStyle = TINOVATION_ACCENTS.gold;
    ctx.beginPath();
    ctx.roundRect(paddleX, paddleY, paddleW, paddleH, paddleH / 2);
    ctx.fill();
  }

  function setPaddleCenter(clientX: number) {
    if (!canvasEl || gameState !== "playing") return;
    const rect = canvasEl.getBoundingClientRect();
    const localX = ((clientX - rect.left) / rect.width) * width;
    paddleX = Math.max(0, Math.min(width - paddleW, localX - paddleW / 2));
    if (!ballLaunched) {
      ballX = paddleX + paddleW / 2;
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!canvasEl || document.activeElement !== canvasEl) return;

    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
      event.preventDefault();
      paddleVel = -7.5;
    } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
      event.preventDefault();
      paddleVel = 7.5;
    } else if (event.key === " ") {
      event.preventDefault();
      if (gameState === "idle" || gameState === "won" || gameState === "lost") startGame();
      else if (gameState === "levelComplete") nextLevel();
      else if (gameState === "paused") resumeGame();
      else if (gameState === "playing" && !ballLaunched) launchBall();
      else if (gameState === "playing") pauseGame();
    } else if (event.key === "p" || event.key === "P" || event.key === "Escape") {
      event.preventDefault();
      if (gameState === "playing") pauseGame();
      else if (gameState === "paused") resumeGame();
    }
  }

  function handleKeyup(event: KeyboardEvent) {
    if (
      event.key === "ArrowLeft" ||
      event.key === "a" ||
      event.key === "A" ||
      event.key === "ArrowRight" ||
      event.key === "d" ||
      event.key === "D"
    ) {
      paddleVel = 0;
    }
  }

  function handleCanvasClick() {
    canvasEl?.focus();
    if (gameState === "idle" || gameState === "won" || gameState === "lost") startGame();
    else if (gameState === "levelComplete") nextLevel();
    else if (gameState === "paused") resumeGame();
    else if (gameState === "playing" && !ballLaunched) launchBall();
  }

  onMount(() => {
    highScore = readHighScore(STORAGE_KEY);
    const updateSize = () => {
      if (!containerEl) return;
      const w = Math.min(containerEl.clientWidth || 360, 460);
      width = Math.max(260, Math.floor(w));
      height = Math.floor(width / ASPECT_RATIO);
      if (gameState === "idle") {
        buildBricks(0);
        resetPaddleAndBall();
      }
      draw();
    };

    updateSize();
    if (containerEl) {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(containerEl);
    }
  });

  onDestroy(() => {
    stopLoop();
    resizeObserver?.disconnect();
  });
</script>

<div bind:this={containerEl} class="flex w-full flex-col items-center gap-3">
  <div
    class="flex w-full max-w-[460px] flex-wrap items-center justify-between gap-2 font-mono text-xs sm:text-sm">
    <span class="rounded border border-retro-black bg-retro-white px-2 py-0.5 text-retro-black">
      SCORE: <b>{score}</b>
      {#if combo > 1 && gameState === "playing"}
        <span class="ml-1 text-indigo-600">x{(1 + (combo - 1) * 0.25).toFixed(2)}</span>
      {/if}
    </span>
    <span class="rounded border border-retro-black bg-indigo-100 px-2 py-0.5 text-retro-black">
      LVL {levelIdx + 1}/{LEVELS.length} · ♥ {lives}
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
      aria-label="Brick Breaker game canvas. Move paddle with mouse, touch, or arrow keys."
      style={`width: ${width}px; height: ${height}px;`}
      class="block cursor-pointer touch-none outline-none focus:ring-2 focus:ring-indigo-500"
      on:keydown={handleKeydown}
      on:keyup={handleKeyup}
      on:mousemove={(e) => setPaddleCenter(e.clientX)}
      on:touchstart|preventDefault={(e) => {
        if (e.touches[0]) setPaddleCenter(e.touches[0].clientX);
        if (gameState === "idle" || gameState === "won" || gameState === "lost") startGame();
        else if (gameState === "playing" && !ballLaunched) launchBall();
      }}
      on:touchmove|preventDefault={(e) => {
        if (e.touches[0]) setPaddleCenter(e.touches[0].clientX);
      }}
      on:click={handleCanvasClick} />

    {#if gameState !== "playing"}
      <div
        class="bg-retro-black/80 absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-retro-white">
        {#if gameState === "levelComplete"}
          <div class="font-header text-2xl text-sky-300">LEVEL CLEAR!</div>
          <div class="font-mono text-sm">Next: {LEVELS[levelIdx + 1]?.name}</div>
          <button
            type="button"
            on:click={nextLevel}
            class="mt-1 rounded-lg border-2 border-retro-black bg-sky-300 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Next Level
          </button>
        {:else if gameState === "won" || gameState === "lost"}
          <div
            class="font-header text-2xl {gameState === 'won'
              ? 'text-emerald-400'
              : 'text-rose-400'}">
            {newRecord ? "NEW HIGH SCORE!" : gameState === "won" ? "YOU WIN!" : "GAME OVER"}
          </div>
          <div class="font-mono text-sm">Score: {score}</div>
          <button
            type="button"
            on:click={startGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-indigo-400 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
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
          <div class="font-header text-2xl text-indigo-300">BRICK BREAKER</div>
          <p class="font-sans text-xs text-retro-lightgray">
            Mouse, Touch, or A/D / Arrows · Space to launch
          </p>
          <button
            type="button"
            on:click={startGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-indigo-400 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Start Game
          </button>
        {/if}
      </div>
    {/if}
  </div>
</div>
