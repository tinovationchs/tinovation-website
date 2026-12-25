<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { popConfettiBurst } from "$lib/confetti";
  import { readHighScore, writeHighScore } from "$lib/joyco/storage";
  import { TINOVATION_ACCENTS } from "$lib/joyco/tinovationColors";
  import { activeTheme } from "$lib/theme";

  type GamePhase = "idle" | "playing" | "paused" | "gameOver";
  type EnemyKind = "grunt" | "weaver" | "tank";

  interface Enemy {
    x: number;
    y: number;
    w: number;
    h: number;
    kind: EnemyKind;
    hp: number;
    speedY: number;
    age: number;
    spawnX: number;
    fireCooldown: number;
  }

  interface Boss {
    x: number;
    y: number;
    w: number;
    h: number;
    hp: number;
    maxHp: number;
    dirX: number;
    fireCooldown: number;
    patternTimer: number;
    pattern: "aimed" | "radial";
    hitFlash: number;
  }

  interface Bullet {
    x: number;
    y: number;
    vx: number;
    vy: number;
    w: number;
    h: number;
    owner: "player" | "enemy";
  }

  interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    size: number;
    color: string;
  }

  const STORAGE_KEY = "tino-invaders-highscore";
  const LOGICAL_W = 420;
  const LOGICAL_H = 480;
  const BOSS_EVERY = 5;

  type SpriteGrid = readonly (readonly number[])[];

  const SHIP_SPRITE: SpriteGrid = [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [1, 0, 1, 0, 1],
  ];

  const GRUNT_SPRITE: SpriteGrid = [
    [1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 1, 0, 0],
  ];

  const WEAVER_SPRITE: SpriteGrid = [
    [1, 0, 0, 0, 0, 0, 1],
    [1, 1, 0, 1, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0],
  ];

  const TANK_SPRITE: SpriteGrid = [
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 0, 1, 1, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
  ];

  const BOSS_SPRITE: SpriteGrid = [
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1],
    [0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0],
    [0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0],
  ];

  let canvasEl: HTMLCanvasElement | undefined;
  let phase: GamePhase = "idle";
  let score = 0;
  let highScore = 0;
  let lives = 3;
  let level = 1;
  let newRecord = false;

  let player = {
    x: LOGICAL_W / 2,
    y: LOGICAL_H - 44,
    w: 28,
    h: 24,
    fireCooldown: 0,
    invincibleFor: 0,
    muzzleFlash: 0,
  };

  let input = { up: false, down: false, left: false, right: false, fire: false };
  let bullets: Bullet[] = [];
  let enemies: Enemy[] = [];
  let particles: Particle[] = [];
  let boss: Boss | null = null;
  let spawnTimer = 0;
  let enemiesToSpawn = 0;
  let spawnedCount = 0;
  let frameCount = 0;
  let rafId = 0;
  let lastTime = 0;

  function overlaps(
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number }
  ): boolean {
    return Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
  }

  function spawnExplosion(x: number, y: number, color: string, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 50 + Math.random() * 110;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45,
        maxLife: 0.45,
        size: 3 + Math.random() * 3,
        color,
      });
    }
  }

  function startLevel(lvl: number) {
    level = lvl;
    spawnedCount = 0;
    if (lvl % BOSS_EVERY === 0) {
      const tier = Math.max(1, Math.floor(lvl / BOSS_EVERY));
      const maxHp = 22 + (tier - 1) * 10;
      boss = {
        x: LOGICAL_W / 2,
        y: 88,
        w: 76,
        h: 44,
        hp: maxHp,
        maxHp,
        dirX: 1,
        fireCooldown: 0.9,
        patternTimer: 4,
        pattern: "aimed",
        hitFlash: 0,
      };
      enemiesToSpawn = 0;
      spawnTimer = 0;
    } else {
      boss = null;
      enemiesToSpawn = 7 + (lvl - 1) * 2;
      spawnTimer = 0.45;
    }
  }

  function startGame() {
    score = 0;
    lives = 3;
    newRecord = false;
    bullets = [];
    enemies = [];
    particles = [];
    boss = null;
    player = {
      x: LOGICAL_W / 2,
      y: LOGICAL_H - 44,
      w: 28,
      h: 24,
      fireCooldown: 0,
      invincibleFor: 1.0,
      muzzleFlash: 0,
    };
    input = { up: false, down: false, left: false, right: false, fire: false };
    startLevel(1);
    phase = "playing";
    startLoop();
    canvasEl?.focus();
  }

  function pauseGame() {
    if (phase !== "playing") return;
    stopLoop();
    phase = "paused";
    render();
  }

  function resumeGame() {
    if (phase !== "paused") return;
    phase = "playing";
    startLoop();
    canvasEl?.focus();
  }

  function stopLoop() {
    if (typeof window !== "undefined" && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function startLoop() {
    stopLoop();
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function loseLife() {
    lives -= 1;
    spawnExplosion(player.x, player.y, "#fbbf24", 16);
    if (lives <= 0) {
      phase = "gameOver";
      stopLoop();
      if (score > highScore) {
        highScore = score;
        newRecord = true;
        writeHighScore(STORAGE_KEY, highScore);
        popConfettiBurst();
      }
      render();
      return;
    }
    player.x = LOGICAL_W / 2;
    player.y = LOGICAL_H - 44;
    player.invincibleFor = 1.6;
  }

  function step(dt: number) {
    frameCount += 1;

    // Player movement
    const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const speed = 225;
    player.x = Math.max(
      player.w / 2,
      Math.min(LOGICAL_W - player.w / 2, player.x + dx * speed * dt)
    );
    player.y = Math.max(
      player.h / 2 + 40,
      Math.min(LOGICAL_H - player.h / 2 - 8, player.y + dy * speed * dt)
    );

    if (player.invincibleFor > 0) player.invincibleFor = Math.max(0, player.invincibleFor - dt);
    if (player.fireCooldown > 0) player.fireCooldown = Math.max(0, player.fireCooldown - dt);
    if (player.muzzleFlash > 0) player.muzzleFlash = Math.max(0, player.muzzleFlash - dt);

    if (input.fire && player.fireCooldown === 0) {
      bullets.push({
        x: player.x,
        y: player.y - player.h / 2,
        vx: 0,
        vy: -390,
        w: 4,
        h: 11,
        owner: "player",
      });
      player.fireCooldown = 0.19;
      player.muzzleFlash = 0.06;
    }

    // Spawn wave enemies
    if (enemiesToSpawn > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const idx = spawnedCount++;
        const kind: EnemyKind =
          level >= 3 && idx % 5 === 4 ? "tank" : idx % 3 === 1 && level >= 2 ? "weaver" : "grunt";
        const t = (((idx * 0.618 + level * 0.137) % 1) + 1) % 1;
        const sx = 42 + t * (LOGICAL_W - 84);
        enemies.push({
          x: sx,
          y: -22,
          w: kind === "tank" ? 30 : 24,
          h: 20,
          kind,
          hp: kind === "tank" ? 3 : 1,
          speedY: kind === "tank" ? 42 : kind === "weaver" ? 64 : 58 + level * 4,
          age: 0,
          spawnX: sx,
          fireCooldown: Math.max(0.7, 1.8 - level * 0.12),
        });
        enemiesToSpawn -= 1;
        spawnTimer = Math.max(0.32, 0.9 - level * 0.06);
      }
    }

    // Update enemies
    for (const e of enemies) {
      e.age += dt;
      e.y += e.speedY * dt;
      if (e.kind === "weaver") {
        e.x = Math.max(
          e.w / 2,
          Math.min(LOGICAL_W - e.w / 2, e.spawnX + Math.sin(e.age * 3.5) * 44)
        );
      }
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0) {
        e.fireCooldown = Math.max(0.85, 2.1 - level * 0.1);
        bullets.push({
          x: e.x,
          y: e.y + e.h / 2,
          vx: 0,
          vy: 185 + level * 12,
          w: 4,
          h: 10,
          owner: "enemy",
        });
      }
    }
    enemies = enemies.filter((e) => e.y - e.h / 2 < LOGICAL_H + 20);

    // Update boss
    if (boss) {
      if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);
      boss.x += boss.dirX * 95 * dt;
      if (boss.x <= boss.w / 2 + 12) boss.dirX = 1;
      else if (boss.x >= LOGICAL_W - boss.w / 2 - 12) boss.dirX = -1;

      boss.patternTimer -= dt;
      if (boss.patternTimer <= 0) {
        boss.pattern = boss.pattern === "aimed" ? "radial" : "aimed";
        boss.patternTimer = 3.6;
      }

      boss.fireCooldown -= dt;
      if (boss.fireCooldown <= 0) {
        boss.fireCooldown = 0.85;
        const muzzleY = boss.y + boss.h / 2;
        if (boss.pattern === "aimed") {
          const base = Math.atan2(player.y - muzzleY, player.x - boss.x);
          for (const offset of [-0.24, 0, 0.24]) {
            const ang = base + offset;
            bullets.push({
              x: boss.x,
              y: muzzleY,
              vx: Math.cos(ang) * 195,
              vy: Math.sin(ang) * 195,
              w: 5,
              h: 5,
              owner: "enemy",
            });
          }
        } else {
          for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            bullets.push({
              x: boss.x,
              y: muzzleY,
              vx: Math.cos(ang) * 165,
              vy: Math.sin(ang) * 165,
              w: 5,
              h: 5,
              owner: "enemy",
            });
          }
        }
      }
    }

    // Move bullets
    for (const b of bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    bullets = bullets.filter(
      (b) => b.y > -20 && b.y < LOGICAL_H + 20 && b.x > -20 && b.x < LOGICAL_W + 20
    );

    // Player bullets vs enemies
    const spent = new Set<Bullet>();
    for (const b of bullets) {
      if (b.owner !== "player") continue;
      for (const e of enemies) {
        if (e.hp > 0 && overlaps(b, e)) {
          e.hp -= 1;
          spent.add(b);
          if (e.hp <= 0) {
            score += e.kind === "tank" ? 30 : e.kind === "weaver" ? 20 : 10;
            spawnExplosion(e.x, e.y, "#38bdf8", 10);
          }
          break;
        }
      }
      if (!spent.has(b) && boss && overlaps(b, boss)) {
        boss.hp -= 1;
        boss.hitFlash = 0.06;
        spent.add(b);
        spawnExplosion(b.x, b.y, "#fbbf24", 4);
      }
    }
    bullets = bullets.filter((b) => !spent.has(b));
    enemies = enemies.filter((e) => e.hp > 0);

    if (boss && boss.hp <= 0) {
      spawnExplosion(boss.x, boss.y, "#fb7185", 26);
      score += 250;
      lives = Math.min(5, lives + 1);
      boss = null;
      popConfettiBurst();
    }

    // Enemy hazards vs player
    if (player.invincibleFor === 0) {
      const hitBullet = bullets.find((b) => b.owner === "enemy" && overlaps(b, player));
      const hitEnemy = enemies.find((e) => overlaps(e, player));
      if (hitBullet || hitEnemy || (boss && overlaps(boss, player))) {
        if (hitBullet) bullets = bullets.filter((b) => b !== hitBullet);
        if (hitEnemy) {
          spawnExplosion(hitEnemy.x, hitEnemy.y, "#38bdf8", 10);
          enemies = enemies.filter((e) => e !== hitEnemy);
        }
        loseLife();
      }
    }

    // Update particles
    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    particles = particles.filter((p) => p.life > 0);

    if (phase === "playing" && enemiesToSpawn === 0 && enemies.length === 0 && !boss) {
      startLevel(level + 1);
    }
  }

  function drawSprite(
    ctx: CanvasRenderingContext2D,
    grid: SpriteGrid,
    cx: number,
    cy: number,
    w: number,
    h: number,
    color: string
  ) {
    const rows = grid.length;
    const cols = grid[0].length;
    const cw = w / cols;
    const ch = h / rows;
    const left = cx - w / 2;
    const top = cy - h / 2;
    ctx.fillStyle = color;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c]) {
          ctx.fillRect(
            Math.round(left + c * cw),
            Math.round(top + r * ch),
            Math.max(2, cw - 1),
            Math.max(2, ch - 1)
          );
        }
      }
    }
  }

  function render() {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = LOGICAL_W * dpr;
    canvasEl.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = $activeTheme.colors.black;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle scrolling starfield
    ctx.fillStyle = $activeTheme.colors.white;
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 24; i++) {
      const sx = (i * 73) % LOGICAL_W;
      const sy = (i * 59 + frameCount * (1 + (i % 3) * 0.4)) % LOGICAL_H;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;

    for (const b of bullets) {
      ctx.fillStyle = b.owner === "player" ? TINOVATION_ACCENTS.emerald : TINOVATION_ACCENTS.rose;
      ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
    }

    for (const e of enemies) {
      const sprite =
        e.kind === "tank" ? TANK_SPRITE : e.kind === "weaver" ? WEAVER_SPRITE : GRUNT_SPRITE;
      const color =
        e.kind === "tank"
          ? TINOVATION_ACCENTS.gold
          : e.kind === "weaver"
          ? TINOVATION_ACCENTS.rose
          : TINOVATION_ACCENTS.sky;
      drawSprite(ctx, sprite, e.x, e.y, e.w, e.h, color);
    }

    if (boss) {
      drawSprite(
        ctx,
        BOSS_SPRITE,
        boss.x,
        boss.y,
        boss.w,
        boss.h,
        boss.hitFlash > 0 ? $activeTheme.colors.white : TINOVATION_ACCENTS.rose
      );
      const barW = LOGICAL_W - 48;
      ctx.fillStyle = $activeTheme.colors.white;
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.fillText("REBEL CRUSHER", 24, 24);
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fillRect(24, 30, barW, 8);
      ctx.fillStyle = TINOVATION_ACCENTS.rose;
      ctx.fillRect(24, 30, Math.round(barW * Math.max(0, boss.hp / boss.maxHp)), 8);
    }

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    const blink = player.invincibleFor > 0 && Math.floor(player.invincibleFor * 10) % 2 === 0;
    if (!blink) {
      if (phase === "playing") {
        ctx.fillStyle = frameCount % 4 < 2 ? TINOVATION_ACCENTS.gold : TINOVATION_ACCENTS.rose;
        ctx.fillRect(player.x - 3, player.y + player.h / 2, 6, 6);
      }
      drawSprite(
        ctx,
        SHIP_SPRITE,
        player.x,
        player.y,
        player.w,
        player.h,
        $activeTheme.colors.white
      );
    }
  }

  function loop(now: number) {
    if (phase !== "playing") return;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    step(dt);
    render();
    if (phase === "playing") {
      rafId = requestAnimationFrame(loop);
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!canvasEl || document.activeElement !== canvasEl) return;
    const k = event.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") {
      event.preventDefault();
      input.left = true;
    } else if (k === "ArrowRight" || k === "d" || k === "D") {
      event.preventDefault();
      input.right = true;
    } else if (k === "ArrowUp" || k === "w" || k === "W") {
      event.preventDefault();
      input.up = true;
    } else if (k === "ArrowDown" || k === "s" || k === "S") {
      event.preventDefault();
      input.down = true;
    } else if (k === " ") {
      event.preventDefault();
      if (phase === "idle" || phase === "gameOver") startGame();
      else if (phase === "paused") resumeGame();
      else input.fire = true;
    } else if (k === "p" || k === "P" || k === "Escape") {
      event.preventDefault();
      if (phase === "playing") pauseGame();
      else if (phase === "paused") resumeGame();
    }
  }

  function handleKeyup(event: KeyboardEvent) {
    const k = event.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") input.left = false;
    else if (k === "ArrowRight" || k === "d" || k === "D") input.right = false;
    else if (k === "ArrowUp" || k === "w" || k === "W") input.up = false;
    else if (k === "ArrowDown" || k === "s" || k === "S") input.down = false;
    else if (k === " ") input.fire = false;
  }

  function moveByPointer(clientX: number) {
    if (!canvasEl || phase !== "playing") return;
    const rect = canvasEl.getBoundingClientRect();
    const lx = ((clientX - rect.left) / rect.width) * LOGICAL_W;
    player.x = Math.max(player.w / 2, Math.min(LOGICAL_W - player.w / 2, lx));
  }

  onMount(() => {
    highScore = readHighScore(STORAGE_KEY);
    render();
  });

  onDestroy(() => {
    stopLoop();
  });
</script>

<div class="flex w-full flex-col items-center gap-3">
  <div
    class="flex w-full max-w-[420px] flex-wrap items-center justify-between gap-2 font-mono text-xs sm:text-sm">
    <span class="rounded border border-retro-black bg-retro-white px-2 py-0.5 text-retro-black">
      SCORE: <b>{score}</b>
    </span>
    <span class="rounded border border-retro-black bg-rose-100 px-2 py-0.5 text-retro-black">
      LVL {level} · {"▲".repeat(Math.max(0, lives))}
    </span>
    <span class="rounded border border-retro-black bg-yellow-200 px-2 py-0.5 text-retro-black">
      HI: <b>{highScore}</b>
    </span>
  </div>

  <div
    class="relative w-full max-w-[420px] overflow-hidden rounded-xl border-2 border-retro-black shadow-[4px_4px_0px_0px_#232222]">
    <canvas
      bind:this={canvasEl}
      tabindex="0"
      aria-label="Space Invaders game canvas. Use WASD or arrow keys to move, Space to fire."
      class="aspect-[7/8] w-full cursor-crosshair touch-none outline-none focus:ring-2 focus:ring-rose-500"
      on:keydown={handleKeydown}
      on:keyup={handleKeyup}
      on:mousemove={(e) => moveByPointer(e.clientX)}
      on:mousedown={() => {
        if (phase === "playing") input.fire = true;
      }}
      on:mouseup={() => (input.fire = false)}
      on:touchstart|preventDefault={(e) => {
        if (phase === "idle" || phase === "gameOver") startGame();
        else if (phase === "playing") {
          input.fire = true;
          if (e.touches[0]) moveByPointer(e.touches[0].clientX);
        }
      }}
      on:touchmove|preventDefault={(e) => {
        if (e.touches[0]) moveByPointer(e.touches[0].clientX);
      }}
      on:touchend={() => (input.fire = false)}
      on:click={() => {
        canvasEl?.focus();
        if (phase === "idle" || phase === "gameOver") startGame();
      }} />

    {#if phase !== "playing"}
      <div
        class="bg-retro-black/80 absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-retro-white">
        {#if phase === "gameOver"}
          <div class="font-header text-2xl text-rose-400">
            {newRecord ? "NEW HIGH SCORE!" : "GAME OVER"}
          </div>
          <div class="font-mono text-sm">Score: {score} · Level {level}</div>
          <button
            type="button"
            on:click={startGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-rose-400 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Play Again
          </button>
        {:else if phase === "paused"}
          <div class="font-header text-2xl text-yellow-300">PAUSED</div>
          <button
            type="button"
            on:click={resumeGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-yellow-300 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Resume
          </button>
        {:else}
          <div class="font-header text-2xl text-rose-300">SPACE INVADERS</div>
          <p class="font-sans text-xs text-retro-lightgray">
            WASD / Arrows or Drag · Hold Space / Click to Fire
          </p>
          <button
            type="button"
            on:click={startGame}
            class="mt-1 rounded-lg border-2 border-retro-black bg-rose-400 px-4 py-1.5 font-header text-base text-retro-black shadow-[2px_2px_0px_0px_#232222] transition-transform hover:-translate-y-0.5">
            Start Game
          </button>
        {/if}
      </div>
    {/if}
  </div>
</div>
