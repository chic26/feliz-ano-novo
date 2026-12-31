/*
 * media-stage.js
 * Gerencia o crossfade suave entre fotos, vídeos WebM e cartões narrativos,
 * aplicando transformações Ken Burns dirigidas pelo motor C++20.
 */
(function (window) {
  class MediaStage {
    constructor(scenes) {
      this.scenes = scenes;
      this.layerA = document.getElementById('layer-a');
      this.layerB = document.getElementById('layer-b');
      this.activeLayer = 'A';
      this.currentIndex = -1;
      this.currentFgFrame = null;
      this.currentVideo = null;

      this.titleCard = document.getElementById('title-card-layer');
      this.finaleCard = document.getElementById('finale-card-layer');
      this.captionBar = document.getElementById('caption-bar');
      this.captionAct = document.getElementById('caption-act');
      this.captionMain = document.getElementById('caption-main');
      this.captionSub = document.getElementById('caption-sub');
    }

    reset() {
      this.currentIndex = -1;
      this._pauseVideo(this.layerA);
      this._pauseVideo(this.layerB);
      this.layerA.classList.remove('active');
      this.layerB.classList.remove('active');
      this.layerA.innerHTML = '';
      this.layerB.innerHTML = '';
      this.titleCard.classList.add('hidden');
      this.finaleCard.classList.add('hidden');
      this.captionBar.classList.add('hidden');
    }

    _pauseVideo(container) {
      const vids = container.querySelectorAll('video');
      vids.forEach((v) => { try { v.pause(); } catch (e) {} });
    }

    setPaused(paused) {
      if (this.currentVideo) {
        try {
          if (paused) this.currentVideo.pause();
          else this.currentVideo.play().catch(() => {});
        } catch (e) {}
      }
    }

    update(state) {
      const idx = state.sceneIndex;
      if (idx !== this.currentIndex) {
        this._transitionTo(idx);
      }
      if (this.currentFgFrame) {
        const tx = (state.panX * 100).toFixed(2);
        const ty = (state.panY * 100).toFixed(2);
        const z = state.zoom.toFixed(4);
        this.currentFgFrame.style.transform = `translate3d(${tx}%, ${ty}%, 0) scale(${z})`;
      }
    }

    _transitionTo(idx) {
      const sc = this.scenes[idx];
      if (!sc) return;
      this.currentIndex = idx;

      this.titleCard.classList.toggle('hidden', sc.type !== 'title');
      this.finaleCard.classList.toggle('hidden', sc.type !== 'finale');

      if (sc.type === 'title' || sc.type === 'finale') {
        this.captionBar.classList.add('hidden');
        this.layerA.classList.remove('active');
        this.layerB.classList.remove('active');
        this._pauseVideo(this.layerA);
        this._pauseVideo(this.layerB);
        this.currentFgFrame = null;
        this.currentVideo = null;
        return;
      }

      // Atualiza legenda elegante
      this.captionAct.textContent = sc.act || '';
      this.captionMain.textContent = sc.caption || '';
      this.captionSub.textContent = sc.sub || '';
      this.captionBar.classList.remove('hidden');

      const incoming = this.activeLayer === 'A' ? this.layerB : this.layerA;
      const outgoing = this.activeLayer === 'A' ? this.layerA : this.layerB;
      this.activeLayer = this.activeLayer === 'A' ? 'B' : 'A';

      incoming.innerHTML = '';
      this._pauseVideo(outgoing);

      if (sc.type === 'video') {
        const bg = document.createElement('img');
        bg.className = 'media-blur-bg';
        bg.src = sc.poster;
        bg.alt = '';
        incoming.appendChild(bg);

        const frame = document.createElement('div');
        frame.className = 'media-fg-frame';

        const vid = document.createElement('video');
        vid.className = 'media-fg';
        vid.src = sc.src;
        if (sc.poster) vid.poster = sc.poster;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.autoplay = true;
        vid.preload = 'auto';

        frame.appendChild(vid);
        incoming.appendChild(frame);
        this.currentFgFrame = frame;
        this.currentVideo = vid;
        vid.play().catch(() => {});
      } else {
        const bg = document.createElement('img');
        bg.className = 'media-blur-bg';
        bg.src = sc.src;
        bg.alt = '';
        incoming.appendChild(bg);

        const frame = document.createElement('div');
        frame.className = 'media-fg-frame';

        const img = document.createElement('img');
        img.className = 'media-fg';
        img.src = sc.src;
        img.alt = sc.caption || 'Vale dos Dinossauros - Sousa, PB';

        frame.appendChild(img);
        incoming.appendChild(frame);
        this.currentFgFrame = frame;
        this.currentVideo = null;
      }

      requestAnimationFrame(() => {
        incoming.classList.add('active');
        outgoing.classList.remove('active');
      });
    }
  }

  window.MediaStage = MediaStage;
})(window);
