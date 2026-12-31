/*
 * engine-bridge.js
 * Conecta o navegador ao motor C++20 compilado em WebAssembly (feliz2027.wasm).
 * Se o site for aberto localmente antes da compilação Emscripten, ativa automaticamente
 * um espelho matemático idêntico para que a experiência funcione imediatamente.
 */
(function (window) {
  const MAX_PARTICLES = 1800;
  const STRIDE = 8; // x, y, size, r, g, b, alpha, kind
  const DURATION_SEC = 180.0;
  const TWO_PI = Math.PI * 2;
  const GOLDEN_ANGLE = 2.39996322972865332;

  const FESTIVE = [
    [1.00, 0.87, 0.42], [1.00, 0.96, 0.82], [0.96, 0.68, 0.24], [0.98, 0.42, 0.46],
    [0.36, 0.86, 0.98], [0.56, 0.95, 0.72], [0.98, 0.78, 0.88], [0.84, 0.72, 1.00]
  ];
  const FLOWERS = [
    [1.00, 0.84, 0.38], [1.00, 0.95, 0.86], [0.98, 0.56, 0.64], [1.00, 0.76, 0.44]
  ];

  // Espelho exato da Timeline C++20 (include/core/Config.hpp)
  const SCENES = [
    [ 0,   0,  14, 1.00, 1.06,  0.00,  0.00,  0.00,  0.00, 0.85, 0.35],
    [ 1,  14,  24, 1.02, 1.12, -0.02,  0.02,  0.01, -0.01, 0.35, 0.18],
    [ 2,  24,  35, 1.00, 1.05,  0.00,  0.00,  0.00,  0.00, 0.30, 0.15],
    [ 3,  35,  45, 1.08, 1.00,  0.02, -0.02, -0.01,  0.01, 0.30, 0.18],
    [ 4,  45,  53, 1.00, 1.06,  0.00,  0.00,  0.00,  0.00, 0.35, 0.20],
    [ 5,  53,  63, 1.00, 1.10, -0.01,  0.01,  0.02, -0.01, 0.30, 0.22],
    [ 6,  63,  74, 1.00, 1.04,  0.00,  0.00,  0.00,  0.00, 0.30, 0.25],
    [ 7,  74,  84, 1.04, 1.14,  0.02, -0.01,  0.00, -0.02, 0.35, 0.25],
    [ 8,  84,  96, 1.00, 1.06,  0.00,  0.00,  0.00,  0.00, 0.40, 0.20],
    [ 9,  96, 106, 1.10, 1.00, -0.02,  0.02,  0.01, -0.01, 0.40, 0.28],
    [10, 106, 117, 1.00, 1.10,  0.00,  0.00,  0.02, -0.01, 0.45, 0.35],
    [11, 117, 132, 1.00, 1.05,  0.00,  0.00,  0.00,  0.00, 0.55, 0.40],
    [12, 132, 141, 1.05, 1.00,  0.01, -0.01,  0.00,  0.00, 0.55, 0.45],
    [13, 141, 150, 1.00, 1.08, -0.01,  0.01, -0.01,  0.01, 0.70, 0.48],
    [14, 150, 162, 1.02, 1.14,  0.00,  0.00,  0.00, -0.02, 1.15, 0.55],
    [15, 162, 180, 1.00, 1.08,  0.00,  0.00,  0.00,  0.00, 1.55, 0.75]
  ];

  function createFallbackEngine() {
    let w = 1280, h = 720, elapsed = 0, playing = false, seeded = false;
    let rocketAcc = 0, flowerAcc = 0;
    const pool = [];
    const buf = new Float32Array(MAX_PARTICLES * STRIDE);
    let activeCount = 0;

    const rnd = (a, b) => a + (b - a) * Math.random();
    const rInt = (a, b) => Math.floor(rnd(a, b + 1));

    function alloc() {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (!pool[i].alive) {
          pool[i].alive = true;
          pool[i].age = 0;
          return pool[i];
        }
      }
      return null;
    }

    function initPool() {
      pool.length = 0;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        pool.push({
          alive: false, x: 0, y: 0, vx: 0, vy: 0, size: 2, age: 0, life: 1,
          drag: 0.98, grav: 0, phase: 0, r: 1, g: 1, b: 1, a: 1, kind: 0
        });
      }
      for (let i = 0; i < 110; i++) {
        const p = alloc();
        const col = (i % 3 === 0) ? FESTIVE[0] : FESTIVE[1];
        p.kind = 2; p.x = rnd(0, w); p.y = rnd(0, h);
        p.vx = rnd(-8, 8); p.vy = rnd(-16, -4);
        p.size = rnd(1.2, 3.4); p.life = rnd(6, 14); p.age = rnd(0, p.life);
        p.drag = 1; p.grav = 0; p.phase = rnd(0, TWO_PI);
        p.r = col[0]; p.g = col[1]; p.b = col[2]; p.a = rnd(0.35, 0.85);
      }
    }

    function spawnRocket(x, targetY) {
      const p = alloc(); if (!p) return;
      const startY = h + 10, distY = Math.max(80, startY - targetY), grav = 175;
      const vy = -Math.sqrt(2 * grav * distY);
      const col = FESTIVE[rInt(0, FESTIVE.length - 1)];
      p.kind = 3; p.x = x; p.y = startY; p.vx = rnd(-28, 28); p.vy = vy;
      p.size = rnd(2.8, 4.0); p.life = Math.max(0.45, (-vy / grav) * 0.96);
      p.drag = 0.996; p.grav = grav; p.phase = rnd(0, TWO_PI);
      p.r = col[0]; p.g = col[1]; p.b = col[2]; p.a = 1;
    }

    function spawnBurst(x, y, idx) {
      const i0 = idx >= 0 ? (idx % FESTIVE.length) : rInt(0, FESTIVE.length - 1);
      const c1 = FESTIVE[i0], c2 = FESTIVE[(i0 + 1) % FESTIVE.length];
      const count = rInt(48, 76);
      const speedBase = Math.min(w, h) * rnd(0.16, 0.28);
      for (let i = 0; i < count; i++) {
        const p = alloc(); if (!p) break;
        const a = (TWO_PI * i) / count + rnd(-0.08, 0.08);
        const sp = speedBase * ((i % 2 === 0) ? rnd(0.75, 1.15) : rnd(0.35, 0.72));
        const col = (i % 3 === 0) ? c2 : c1;
        p.kind = 0; p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp;
        p.size = rnd(2.0, 4.4); p.life = rnd(1.1, 2.35); p.drag = rnd(0.955, 0.978);
        p.grav = 72; p.phase = rnd(0, TWO_PI);
        p.r = col[0]; p.g = col[1]; p.b = col[2]; p.a = 1;
      }
    }

    function spawnFlower(x, y, idx) {
      const i0 = idx >= 0 ? (idx % FLOWERS.length) : rInt(0, FLOWERS.length - 1);
      const c = FLOWERS[i0];
      const petals = rInt(18, 28), lobes = rInt(5, 8);
      const speedBase = Math.min(w, h) * rnd(0.05, 0.10);
      for (let i = 0; i < petals; i++) {
        const p = alloc(); if (!p) break;
        const a = i * GOLDEN_ANGLE;
        const shape = 0.55 + 0.45 * Math.abs(Math.cos(lobes * a * 0.5));
        const sp = speedBase * shape;
        const col = (i % 5 === 0) ? FESTIVE[1] : c;
        p.kind = 1; p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - 8;
        p.size = rnd(5.0, 10.5); p.life = rnd(2.2, 4.0); p.drag = 0.972;
        p.grav = 14; p.phase = a;
        p.r = col[0]; p.g = col[1]; p.b = col[2]; p.a = 0.95;
      }
      for (let k = 0; k < 8; k++) {
        const p = alloc(); if (!p) break;
        const a = (TWO_PI * k) / 8;
        p.kind = 0; p.x = x; p.y = y; p.vx = Math.cos(a) * 26; p.vy = Math.sin(a) * 26;
        p.size = 3.2; p.life = 1.4; p.drag = 0.95; p.grav = 4; p.phase = a;
        p.r = FESTIVE[0][0]; p.g = FESTIVE[0][1]; p.b = FESTIVE[0][2]; p.a = 1;
      }
    }

    function evalScene() {
      let sc = SCENES[SCENES.length - 1];
      for (const s of SCENES) {
        if (elapsed >= s[1] && elapsed < s[2]) { sc = s; break; }
      }
      const span = Math.max(0.001, sc[2] - sc[1]);
      const localT = Math.min(1, Math.max(0, (elapsed - sc[1]) / span));
      const e = 0.5 * (1 - Math.cos(Math.PI * localT));
      return {
        index: sc[0],
        zoom: sc[3] + (sc[4] - sc[3]) * e,
        panX: sc[5] + (sc[6] - sc[5]) * e,
        panY: sc[7] + (sc[8] - sc[7]) * e,
        fwRate: sc[9],
        flRate: sc[10]
      };
    }

    return {
      isWasm: false,
      label: 'Motor 2027 (Preview Local — WASM via GitHub)',
      init(width, height) { w = width; h = height; elapsed = 0; playing = false; seeded = false; initPool(); },
      resize(width, height) {
        if (width <= 1 || height <= 1) return;
        const sx = width / w, sy = height / h;
        for (const p of pool) if (p.alive) { p.x *= sx; p.y *= sy; }
        w = width; h = height;
      },
      start() {
        if (!playing && !seeded) {
          spawnBurst(w * 0.28, h * 0.30, 0);
          spawnBurst(w * 0.72, h * 0.28, 3);
          spawnFlower(w * 0.50, h * 0.54, 0);
          seeded = true;
        }
        playing = true;
      },
      pause() { playing = false; },
      resume() { playing = true; },
      restart() { elapsed = 0; seeded = false; initPool(); this.start(); },
      seek(sec) { elapsed = Math.min(DURATION_SEC, Math.max(0, sec)); },
      spawnInteractive(x, y, flowerFirst) {
        if (flowerFirst) { spawnFlower(x, y, -1); spawnBurst(x, y, 0); }
        else { spawnBurst(x, y, -1); spawnFlower(x, y, 1); }
      },
      update(dt) {
        const sDt = Math.min(0.05, Math.max(0, dt));
        if (playing) elapsed = Math.min(DURATION_SEC, elapsed + sDt);
        const sc = evalScene();
        const fw = playing ? sc.fwRate : 0.18;
        const fl = playing ? sc.flRate : 0.12;
        rocketAcc += sDt * fw;
        while (rocketAcc >= 1) { rocketAcc -= 1; spawnRocket(rnd(w * 0.12, w * 0.88), rnd(h * 0.12, h * 0.44)); }
        flowerAcc += sDt * fl;
        while (flowerAcc >= 1) { flowerAcc -= 1; spawnFlower(rnd(w * 0.10, w * 0.90), rnd(h * 0.22, h * 0.82), -1); }

        const dScale = sDt * 60;
        const bursts = [];
        for (const p of pool) {
          if (!p.alive) continue;
          p.age += sDt;
          if (p.kind === 2) {
            if (p.age >= p.life) { p.age = 0; p.y = h + 4; p.x = rnd(0, w); }
            p.x += (p.vx + Math.sin(p.age * 1.3 + p.phase) * 9) * sDt;
            p.y += p.vy * sDt;
            if (p.y < -6) p.y = h + 4;
            continue;
          }
          if (p.age >= p.life) {
            if (p.kind === 3) bursts.push([p.x, p.y]);
            p.alive = false; continue;
          }
          const f = Math.pow(p.drag, dScale);
          p.vx *= f; p.vy = p.vy * f + p.grav * sDt;
          p.x += p.vx * sDt; p.y += p.vy * sDt;
          if (p.kind === 1) p.x += Math.sin(p.age * 2.6 + p.phase) * 14 * sDt;
        }
        for (const b of bursts) spawnBurst(b[0], b[1], -1);

        let c = 0;
        for (const p of pool) {
          if (!p.alive) continue;
          const n = Math.min(1, p.age / Math.max(0.001, p.life));
          let a = p.a;
          if (p.kind === 2) a *= 0.55 + 0.45 * Math.sin(p.age * 3.1 + p.phase);
          else if (p.kind === 0) a *= (1 - n) * (0.72 + 0.28 * Math.sin(p.age * 16 + p.phase));
          else if (p.kind === 1) a *= Math.sin(Math.PI * n);
          const o = c * STRIDE;
          buf[o] = p.x; buf[o + 1] = p.y;
          buf[o + 2] = p.size * (p.kind === 1 ? (0.6 + 0.6 * Math.sin(n * Math.PI)) : 1);
          buf[o + 3] = p.r; buf[o + 4] = p.g; buf[o + 5] = p.b;
          buf[o + 6] = Math.min(1, Math.max(0, a)); buf[o + 7] = p.kind;
          c++;
        }
        activeCount = c;
      },
      getState() {
        const sc = evalScene();
        return {
          elapsed, duration: DURATION_SEC, progress: elapsed / DURATION_SEC,
          finished: elapsed >= DURATION_SEC, playing,
          sceneIndex: sc.index, zoom: sc.zoom, panX: sc.panX, panY: sc.panY,
          particleCount: activeCount, stride: STRIDE, buffer: buf
        };
      }
    };
  }

  async function loadEngine(width, height) {
    if (typeof window.Feliz2027Module === 'function' && !window.__WASM_LOAD_FAILED__) {
      try {
        const Mod = await window.Feliz2027Module();
        Mod._engine_init(width, height, 20270101);
        return {
          isWasm: true,
          label: 'Motor C++20 • WebAssembly',
          init: (w, h) => Mod._engine_init(w, h, 20270101),
          resize: (w, h) => Mod._engine_resize(w, h),
          start: () => Mod._engine_start(),
          pause: () => Mod._engine_pause(),
          resume: () => Mod._engine_resume(),
          restart: () => Mod._engine_restart(),
          seek: (s) => Mod._engine_seek(s),
          update: (dt) => Mod._engine_update(dt),
          spawnInteractive: (x, y, fl) => Mod._engine_spawn_burst(x, y, fl ? 1 : 0),
          getState() {
            const count = Mod._engine_get_particle_count();
            const stride = Mod._engine_get_particle_stride();
            const ptr = Mod._engine_get_particle_ptr() >> 2;
            const view = Mod.HEAPF32.subarray(ptr, ptr + count * stride);
            return {
              elapsed: Mod._engine_get_elapsed(),
              duration: Mod._engine_get_duration(),
              progress: Mod._engine_get_progress(),
              finished: Mod._engine_is_finished() !== 0,
              playing: Mod._engine_is_playing() !== 0,
              sceneIndex: Mod._engine_get_scene_index(),
              zoom: Mod._engine_get_scene_zoom(),
              panX: Mod._engine_get_scene_pan_x(),
              panY: Mod._engine_get_scene_pan_y(),
              particleCount: count,
              stride,
              buffer: view
            };
          }
        };
      } catch (err) {
        console.warn('Falha ao inicializar WASM, usando espelho local:', err);
      }
    }
    const fb = createFallbackEngine();
    fb.init(width, height);
    return fb;
  }

  window.TributeEngineBridge = { loadEngine };
})(window);
