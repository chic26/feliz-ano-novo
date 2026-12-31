/*
 * audio-player.js
 * Reproduz o arquivo MP3 local (./assets/audio/musica.mp3) via HTML5 Audio,
 * compatível com iPhone (Safari) e Android.
 * Diferencia bloqueio de autoplay (NotAllowedError) de erro real de arquivo:
 * se o navegador bloquear o som sem toque, avisa via callback onBlocked sem
 * marcar o MP3 como falho — assim o primeiro toque reproduz o MP3 original.
 */
(function (window) {
  class LocalMusicController {
    constructor(config = {}, onStatus) {
      this.src = config.localSrc || './assets/audio/musica.mp3';
      this.startSec = Math.max(0, Number(config.startSec) || 0);
      this.endSec = Number(config.endSec) || 180;
      this.baseVolume = Math.min(1, Math.max(0, config.volume !== undefined ? Number(config.volume) : 0.9));
      this.shouldLoop = config.loop === true;
      this.onStatus = onStatus || (() => {});

      this.muted = false;
      this.wantPlay = false;
      this.hasError = false;
      this.autoplayBlocked = false;
      this.synthTimer = null;
      this.audioCtx = null;
      this._pendingSeek = false;
      this._endedHandlers = [];

      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.audio.loop = this.shouldLoop;
      this.audio.volume = this.baseVolume;
      this.audio.muted = false;
      this.audio.setAttribute('playsinline', '');
      this.audio.src = this.src;

      this.audio.addEventListener('loadedmetadata', () => {
        if (this._pendingSeek && this.startSec > 0 && this.startSec < this.audio.duration) {
          try { this.audio.currentTime = this.startSec; } catch (e) {}
          this._pendingSeek = false;
        }
      });

      this.audio.addEventListener('playing', () => {
        this.autoplayBlocked = false;
        this._stopFallbackSynth();
        this.onStatus('Tocando música de 2027 ♪');
      });

      this.audio.addEventListener('pause', () => {
        if (!this.wantPlay) this.onStatus('Pausada');
      });

      this.audio.addEventListener('ended', () => {
        if (!this.shouldLoop) {
          this.onStatus('Trilha concluída');
          this._endedHandlers.forEach((fn) => { try { fn(); } catch (e) {} });
        }
      });

      this.audio.addEventListener('timeupdate', () => {
        if (this.hasError || this.muted || !this.wantPlay) return;
        const t = this.audio.currentTime;
        if (this.endSec > this.startSec && this.audio.duration > this.endSec + 2.0) {
          const remaining = this.endSec - t;
          if (remaining <= 0) {
            this.audio.pause();
            this.wantPlay = false;
            this.audio.volume = this.baseVolume;
            this.onStatus('Trecho de 3 min concluído');
            this._endedHandlers.forEach((fn) => { try { fn(); } catch (e) {} });
          } else if (remaining < 3.0) {
            this.audio.volume = Math.max(0.02, this.baseVolume * (remaining / 3.0));
          } else {
            this.audio.volume = this.baseVolume;
          }
        }
      });

      this.audio.addEventListener('error', () => {
        this.hasError = true;
        this.onStatus('MP3 não encontrado — usando melodia local');
        if (this.wantPlay && !this.muted && !this.autoplayBlocked) {
          this._startFallbackSynth();
        }
      });
    }

    onEnded(fn) {
      if (typeof fn === 'function') this._endedHandlers.push(fn);
    }

    _seekToStart() {
      if (this.audio.readyState >= 1) {
        const target = (this.startSec > 0 && this.startSec < this.audio.duration) ? this.startSec : 0;
        try { this.audio.currentTime = target; } catch (e) {}
        this._pendingSeek = false;
      } else {
        this._pendingSeek = true;
      }
    }

    // Retorna Promise<'playing' | 'blocked' | 'fallback'>
    async playFromStart(options = {}) {
      const allowSynthOnBlock = options.allowSynthOnBlock === true;
      this.wantPlay = true;
      this.audio.volume = this.baseVolume;
      this.audio.muted = this.muted;

      if (this.hasError) {
        if (!this.muted) this._startFallbackSynth();
        return 'fallback';
      }

      this._seekToStart();
      try {
        const p = this.audio.play();
        if (p && typeof p.then === 'function') {
          await p;
        }
        this.autoplayBlocked = false;
        return 'playing';
      } catch (err) {
        const name = err && err.name ? err.name : '';
        if (name === 'NotAllowedError' || name === 'AbortError') {
          this.autoplayBlocked = true;
          this.wantPlay = false;
          if (allowSynthOnBlock && !this.muted) {
            this.wantPlay = true;
            this._startFallbackSynth();
            return 'fallback';
          }
          return 'blocked';
        }
        this.hasError = true;
        this.onStatus('Melodia festiva local ativa');
        if (!this.muted) this._startFallbackSynth();
        return 'fallback';
      }
    }

    pause() {
      this.wantPlay = false;
      this._stopFallbackSynth();
      try { this.audio.pause(); } catch (e) {}
    }

    resume() {
      this.wantPlay = true;
      this.audio.muted = this.muted;
      if (this.hasError) {
        if (!this.muted) this._startFallbackSynth();
        return;
      }
      try {
        const p = this.audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (this.wantPlay && !this.muted) this._startFallbackSynth();
          });
        }
      } catch (e) {
        if (!this.muted) this._startFallbackSynth();
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      this.audio.muted = this.muted;
      if (this.muted) {
        this._stopFallbackSynth();
      } else if (this.wantPlay && this.hasError) {
        this._startFallbackSynth();
      }
      return this.muted;
    }

    stop() {
      this.wantPlay = false;
      this._stopFallbackSynth();
      try {
        this.audio.pause();
        this.audio.currentTime = this.startSec;
      } catch (e) {}
    }

    _startFallbackSynth() {
      if (this.synthTimer || this.muted) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.audioCtx) this.audioCtx = new AudioCtx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const melody = [
          392.0, 523.25, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0,
          392.0, 523.25, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33,
          523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25
        ];
        let step = 0;
        const playNote = () => {
          if (this.muted || !this.wantPlay) return;
          const now = this.audioCtx.currentTime;
          const freq = melody[step % melody.length];
          step++;
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(now);
          osc.stop(now + 1.1);
        };
        playNote();
        this.synthTimer = setInterval(playNote, 680);
      } catch (e) {}
    }

    _stopFallbackSynth() {
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
    }
  }

  window.LocalMusicController = LocalMusicController;
})(window);
