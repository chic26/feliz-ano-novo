/*
 * homenagem.js
 * Modo cinema automático sem barras nem menus:
 *  - Tenta iniciar música (Santo Pra Sempre, 3 min) + fogos + cenas imediatamente ao abrir.
 *  - Se o navegador exigir 1 toque para liberar áudio, exibe apenas um ▶ discreto sobre o céu ao vivo.
 *  - Ao tocar, ativa tela cheia automaticamente quando o dispositivo suporta (Android/PC).
 *  - Ao finalizar os 3 minutos, tenta fechar se aberta via script e exibe o retorno direto ao WhatsApp.
 */
(async function () {
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');
  const progressFill = document.getElementById('progress-fill');
  const tapOverlay = document.getElementById('tap-to-start');
  const finaleWishesEl = document.getElementById('finale-wishes');
  const endActions = document.getElementById('end-actions');
  const btnBackWhatsapp = document.getElementById('btn-back-whatsapp');
  const btnReplayMinimal = document.getElementById('btn-replay-minimal');

  const urlParams = new URLSearchParams(window.location.search);
  const cleanParam = (val, maxLen = 80) =>
    (val || '').replace(/\s+/g, ' ').trim().slice(0, maxLen);

  const customRecipient = cleanParam(urlParams.get('para'));
  const customSender = cleanParam(urlParams.get('de'));
  const semFotosFlag = /^(1|true|sim|yes)$/i.test((urlParams.get('semfotos') || '').trim());
  const waEnabled = (urlParams.get('wa') || '1').trim() !== '0';
  const rawTel = (urlParams.get('tel') || '').replace(/\D+/g, '');
  const validTel = (rawTel.length >= 10 && rawTel.length <= 15)
    ? ((rawTel.length === 10 || rawTel.length === 11) ? '55' + rawTel : rawTel)
    : '';

  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const isIPhone = /iPhone|iPod/i.test(navigator.userAgent);

  function applyIdentity(senderName, recipientName) {
    document.querySelectorAll('[data-role="sender"]').forEach((el) => {
      el.textContent = senderName;
    });
    document.querySelectorAll('[data-role="recipient"]').forEach((el) => {
      el.textContent = recipientName;
    });
    document.title = `Feliz Ano Novo 2027 • ${senderName} → ${recipientName}`;
  }

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let started = false;
  let finishHandled = false;
  let flowerToggle = true;

  // Carrega configuração central
  let config;
  try {
    const resp = await fetch('./config/tribute_config.json');
    config = await resp.json();
  } catch (err) {
    console.error('Erro ao carregar tribute_config.json', err);
    return;
  }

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

  // Configura destino do botão de retorno ao WhatsApp
  if (btnBackWhatsapp) {
    if (!waEnabled) {
      btnBackWhatsapp.style.display = 'none';
    } else if (validTel) {
      const replyMsg = `Obrigado pela homenagem de Feliz Ano Novo 2027! Que Deus abençoe também ${effectiveSender}. ✨`;
      btnBackWhatsapp.href = `https://wa.me/${validTel}?text=${encodeURIComponent(replyMsg)}`;
    } else if (isMobile) {
      btnBackWhatsapp.href = 'whatsapp://app';
    } else {
      btnBackWhatsapp.href = 'https://web.whatsapp.com/';
      btnBackWhatsapp.target = '_blank';
      btnBackWhatsapp.rel = 'noopener';
    }
  }

  // Adapta legendas e opcionalmente troca fotos/vídeo de família por paisagens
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
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const stage = new window.MediaStage(config.scenes);
  const music = new window.LocalMusicController(config.music);

  function tryFullscreen() {
    if (isIPhone) return;
    const rootEl = document.documentElement;
    const req = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
    const activeFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (req && !activeFs) {
      try {
        const p = req.call(rootEl);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (e) {}
    }
  }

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
        const grad = ctx.createRadialGradient(x, y, 0, x, y, sz * 3.8);
        grad.addColorStop(0, `rgba(255,255,245,${a.toFixed(3)})`);
        grad.addColorStop(0.4, `rgba(${r},${g},${b},${(a * 0.7).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, sz * 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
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

  function handleEndOfShow() {
    if (finishHandled) return;
    finishHandled = true;
    // Se aberta via script em outra aba/janela, tenta fechar automaticamente de forma segura
    if (waEnabled) {
      try {
        if (window.opener && !window.opener.closed) {
          window.close();
        }
      } catch (e) {}
    }
    if (endActions) {
      endActions.classList.remove('hidden');
    }
  }

  music.onEnded(() => {
    if (started && !finishHandled) {
      setTimeout(handleEndOfShow, 900);
    }
  });

  function beginShow(fromUserGesture) {
    started = true;
    finishHandled = false;
    if (endActions) endActions.classList.add('hidden');
    if (tapOverlay) tapOverlay.classList.add('hidden');
    if (fromUserGesture) tryFullscreen();
    engine.restart();
    stage.reset();
  }

  async function tryAutoStart() {
    const res = await music.playFromStart({ allowSynthOnBlock: false });
    if (res === 'blocked') {
      if (tapOverlay) tapOverlay.classList.remove('hidden');
    } else {
      beginShow(false);
    }
  }

  if (tapOverlay) {
    const activateFromTap = async (e) => {
      if (e) e.preventDefault();
      tapOverlay.classList.add('hidden');
      tryFullscreen();
      beginShow(true);
      await music.playFromStart({ allowSynthOnBlock: true });
    };
    tapOverlay.addEventListener('click', activateFromTap);
    tapOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') activateFromTap(e);
    });
  }

  if (btnReplayMinimal) {
    btnReplayMinimal.addEventListener('click', async () => {
      beginShow(true);
      await music.playFromStart({ allowSynthOnBlock: true });
    });
  }

  // Interação sutil: toque na tela durante a homenagem lança flores luminosas e fogos
  canvas.addEventListener('pointerdown', (e) => {
    if (!started) return;
    engine.spawnInteractive(e.clientX, e.clientY, flowerToggle);
    flowerToggle = !flowerToggle;
  });

  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    engine.update(dt);
    const state = engine.getState();
    renderParticles(state);

    if (started) {
      stage.update(state);
      if (progressFill) {
        progressFill.style.width = `${(state.progress * 100).toFixed(2)}%`;
      }
      if (state.finished && !finishHandled) {
        handleEndOfShow();
      }
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Tenta rodar 100% automático assim que a página abre
  tryAutoStart();
})();
