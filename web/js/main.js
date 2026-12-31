/*
 * main.js
 * Orquestração automática zero-dúvida da homenagem de Feliz Ano Novo 2027.
 */
(async function () {
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');

  const welcomeOverlay = document.getElementById('welcome-overlay');
  const hudBar = document.getElementById('hud-bar');
  const engineBadge = document.getElementById('engine-badge');
  const timeReadout = document.getElementById('time-readout');
  const progressFill = document.getElementById('progress-fill');
  const toastEl = document.getElementById('toast');

  const btnStart = document.getElementById('btn-start-auto');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const btnMute = document.getElementById('btn-mute');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnRestart = document.getElementById('btn-restart');
  const btnFinaleReplay = document.getElementById('btn-finale-replay');

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let started = false;
  let paused = false;
  let finishedNotified = false;
  let flowerToggle = true;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  // Personalização dinâmica via link (?para=Nome&de=Remetente&semfotos=1)
  const urlParams = new URLSearchParams(window.location.search);
  const cleanParam = (val, maxLen = 80) =>
    (val || '').replace(/\s+/g, ' ').trim().slice(0, maxLen);

  const customRecipient = cleanParam(urlParams.get('para'));
  const customSender = cleanParam(urlParams.get('de'));
  const semFotosFlag = /^(1|true|sim|yes)$/i.test((urlParams.get('semfotos') || '').trim());
  const chooserShortcut = document.getElementById('chooser-shortcut');
  const finaleWishesEl = document.getElementById('finale-wishes');

  function applyIdentity(senderName, recipientName) {
    document.querySelectorAll('[data-role="sender"]').forEach((el) => {
      el.textContent = senderName;
    });
    document.querySelectorAll('[data-role="recipient"]').forEach((el) => {
      el.textContent = recipientName;
    });
    document.title = `Feliz Ano Novo 2027 • ${senderName} → ${recipientName}`;
  }

  // Oculta o atalho de escolha quando o link já vem personalizado para alguém
  if (customRecipient && chooserShortcut) {
    chooserShortcut.style.display = 'none';
  }
  if (customRecipient || customSender) {
    applyIdentity(
      customSender || 'Francisco Gambarra e família',
      customRecipient || 'Tiago Sarmento e família'
    );
  }

  // Carrega configuração central
  let config;
  try {
    const resp = await fetch('./config/tribute_config.json');
    config = await resp.json();
  } catch (err) {
    console.error('Erro ao carregar tribute_config.json', err);
    showToast('Abra via servidor local (ABRIR_SITE.bat) ou GitHub Pages!');
    return;
  }

  function resizeCanvas() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (engine) engine.resize(viewW, viewH);
  }

  const engine = await window.TributeEngineBridge.loadEngine(viewW, viewH);
  if (engineBadge) engineBadge.textContent = engine.label;
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const effectiveSender = customSender || config.sender || 'Francisco Gambarra e família';
  const effectiveRecipient = customRecipient || config.recipient || 'Tiago Sarmento e família';
  const isGroupRecipient =
    /\b(igreja|minist[eé]rio|comunidade|congrega[cç][aã]o|templo|par[oó]quia|assembleia|grupo|equipe|turma|irm[aã]os)\b/i.test(effectiveRecipient) &&
    !/\bfam[ií]lia\b/i.test(effectiveRecipient);

  applyIdentity(effectiveSender, effectiveRecipient);

  if (isGroupRecipient && finaleWishesEl) {
    finaleWishesEl.innerHTML =
      'Que o novo ano traga saúde, paz, luz, proteção divina,<br />alegrias, comunhão e flores em cada novo caminho.';
  }

  // Atualiza legendas das cenas e troca cenas pessoais por paisagens quando semfotos=1
  if (Array.isArray(config.scenes)) {
    config.scenes = config.scenes.map((sc) => {
      const next = Object.assign({}, sc);
      if (next.index === 0) {
        next.sub = `De ${effectiveSender} • Para ${effectiveRecipient}`;
      } else if (next.index === 9 && isGroupRecipient) {
        next.caption = 'Que nunca faltem flores no caminho de todos vocês';
      } else if (next.index === 11 && semFotosFlag) {
        next.type = 'photo';
        next.src = './assets/media/destaques/cena_03_passarela_sol.jpg';
        delete next.poster;
        next.act = 'Vale dos Dinossauros — Sousa, PB';
        next.caption = 'Caminhos de luz, esperança e novos começos';
        next.sub = 'Paz, fé e alegria em 2027';
      } else if (next.index === 12) {
        if (semFotosFlag) {
          next.src = './assets/media/destaques/cena_02_lajeado_trilhas.jpg';
          next.act = 'Gratidão & União';
        }
        next.sub = `Para ${effectiveRecipient}`;
      } else if (next.index === 13 && customSender) {
        next.sub = `Com o carinho de ${effectiveSender}`;
      } else if (next.index === 14 && isGroupRecipient) {
        next.sub = 'Que Deus abençoe a vida de cada um de vocês!';
      } else if (next.index === 15) {
        next.sub = `Com carinho, ${effectiveSender} — para ${effectiveRecipient}`;
      }
      return next;
    });
  }

  const stage = new window.MediaStage(config.scenes);
  const music = new window.LocalMusicController(config.music);

  // Renderizador acelerado por composição aditiva ('lighter') de fogos, flores e estrelas
  function renderParticles(state) {
    ctx.clearRect(0, 0, viewW, viewH);
    const buf = state.buffer;
    const count = state.particleCount;
    const stride = state.stride;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < count; i++) {
      const o = i * stride;
      const x = buf[o];
      const y = buf[o + 1];
      const sz = buf[o + 2];
      const r = Math.round(buf[o + 3] * 255);
      const g = Math.round(buf[o + 4] * 255);
      const b = Math.round(buf[o + 5] * 255);
      const a = buf[o + 6];
      const kind = buf[o + 7];

      if (a <= 0.01) continue;

      if (kind === 1) {
        // Pétala luminosa de flor
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((x + y) * 0.02);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, sz * 1.45);
        grad.addColorStop(0, `rgba(255,252,238,${a.toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(${r},${g},${b},${(a * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, sz * 1.4, sz * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (kind === 3) {
        // Foguete ascendente com halo
        const grad = ctx.createRadialGradient(x, y, 0, x, y, sz * 3.8);
        grad.addColorStop(0, `rgba(255,255,245,${a.toFixed(3)})`);
        grad.addColorStop(0.4, `rgba(${r},${g},${b},${(a * 0.7).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, sz * 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Faísca ou poeira estelar dourada
        const rad = kind === 2 ? sz * 2.2 : sz * 2.9;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
        grad.addColorStop(0, `rgba(255,252,236,${a.toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(${r},${g},${b},${(a * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    engine.update(dt);
    const state = engine.getState();
    renderParticles(state);

    if (started) {
      stage.update(state);
      timeReadout.textContent = `${formatTime(state.elapsed)} / 03:00`;
      progressFill.style.width = `${(state.progress * 100).toFixed(2)}%`;

      if (state.finished && !finishedNotified) {
        finishedNotified = true;
        showToast('Feliz Ano Novo 2027! ✨');
      }
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Interação: clique/toque em qualquer lugar cria uma flor luminosa + fogos!
  canvas.addEventListener('pointerdown', (e) => {
    engine.spawnInteractive(e.clientX, e.clientY, flowerToggle);
    flowerToggle = !flowerToggle;
  });

  function startEverything() {
    started = true;
    paused = false;
    finishedNotified = false;
    welcomeOverlay.classList.add('fade-out');
    hudBar.classList.remove('hidden');
    btnPlayPause.textContent = '⏸ Pausar';
    engine.restart();
    stage.reset();
    music.playFromStart();
    showToast('Feliz Ano Novo 2027! Clique na tela para lançar flores ✨');
  }

  btnStart.addEventListener('click', startEverything);
  btnFinaleReplay.addEventListener('click', startEverything);
  btnRestart.addEventListener('click', startEverything);

  btnPlayPause.addEventListener('click', () => {
    if (!started) return;
    paused = !paused;
    if (paused) {
      engine.pause();
      stage.setPaused(true);
      music.pause();
      btnPlayPause.textContent = '▶ Retomar';
    } else {
      engine.resume();
      stage.setPaused(false);
      music.resume();
      btnPlayPause.textContent = '⏸ Pausar';
    }
  });

  btnMute.addEventListener('click', () => {
    const isMuted = music.toggleMute();
    btnMute.textContent = isMuted ? '🔇 Mudo' : '🔊 Som';
  });

  // Tela cheia: funciona no Android e Desktop; oculta no iPhone (iOS Safari não suporta
  // requestFullscreen em elementos HTML) para não exibir botão sem função.
  if (btnFullscreen) {
    const rootEl = document.documentElement;
    const isIPhone = /iPhone|iPod/i.test(navigator.userAgent);
    const requestFs = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
    const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
    const fsSupported = !isIPhone && Boolean(
      requestFs && (document.fullscreenEnabled || document.webkitFullscreenEnabled)
    );

    if (!fsSupported) {
      btnFullscreen.style.display = 'none';
    } else {
      const syncFsLabel = () => {
        const activeFs = document.fullscreenElement || document.webkitFullscreenElement;
        btnFullscreen.textContent = activeFs ? '✕ Sair' : '⛶ Tela Cheia';
      };
      btnFullscreen.addEventListener('click', () => {
        const activeFs = document.fullscreenElement || document.webkitFullscreenElement;
        if (!activeFs) {
          const req = requestFs.call(rootEl);
          if (req && typeof req.catch === 'function') req.catch(() => {});
        } else if (exitFs) {
          const ex = exitFs.call(document);
          if (ex && typeof ex.catch === 'function') ex.catch(() => {});
        }
      });
      document.addEventListener('fullscreenchange', syncFsLabel);
      document.addEventListener('webkitfullscreenchange', syncFsLabel);
    }
  }
})();
