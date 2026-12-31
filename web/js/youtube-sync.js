/*
 * youtube-sync.js
 * Sincroniza exatamente 3 minutos (180s) do vídeo do YouTube escolhido.
 * Se o navegador ou rede estiver offline/bloqueado, ativa uma caixa de música suave
 * em Web Audio API para nunca deixar a homenagem em silêncio.
 */
(function (window) {
  class YouTubeMusicController {
    constructor(config, onStatus) {
      this.videoId = config.youtubeVideoId;
      this.startSec = Number(config.startSec) || 0;
      this.endSec = Number(config.endSec) || (this.startSec + 180);
      this.onStatus = onStatus || (() => {});
      this.player = null;
      this.ready = false;
      this.muted = false;
      this.wantPlay = false;
      this.synthTimer = null;
      this.audioCtx = null;
      this._loadAPI();
    }

    _loadAPI() {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has('t')) {
        const t = parseInt(urlParams.get('t'), 10);
        if (!Number.isNaN(t) && t >= 0) {
          this.startSec = t;
          this.endSec = t + 180;
        }
      }

      if (!navigator.onLine) {
        this.onStatus('Offline (melodia local ativa)');
        return;
      }

      const initPlayer = () => {
        if (this.player) return;
        try {
          this.player = new YT.Player('yt-player-slot', {
            height: '110',
            width: '196',
            videoId: this.videoId,
            playerVars: {
              autoplay: 0,
              controls: 1,
              rel: 0,
              modestbranding: 1,
              playsinline: 1,
              start: this.startSec,
              end: this.endSec
            },
            events: {
              onReady: () => {
                this.ready = true;
                this.onStatus('Pronto para tocar');
                if (this.wantPlay) this.playFromStart();
              },
              onStateChange: (ev) => {
                if (ev.data === YT.PlayerState.PLAYING) {
                  this._stopFallbackSynth();
                  this.onStatus('Tocando música de 2027 ♪');
                } else if (ev.data === YT.PlayerState.ENDED) {
                  this.onStatus('Trecho de 3 min concluído');
                } else if (ev.data === YT.PlayerState.PAUSED) {
                  this.onStatus('Pausada');
                }
              },
              onError: () => {
                this.onStatus('Fallback: melodia festiva local');
                if (this.wantPlay && !this.muted) this._startFallbackSynth();
              }
            }
          });
        } catch (e) {
          this.onStatus('Fallback: melodia festiva local');
        }
      };

      if (window.YT && window.YT.Player) {
        initPlayer();
      } else {
        window.onYouTubeIframeAPIReady = initPlayer;
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.onerror = () => this.onStatus('Sem YouTube — melodia local');
        document.head.appendChild(tag);
      }
    }

    playFromStart() {
      this.wantPlay = true;
      if (this.ready && this.player) {
        try {
          this.player.seekTo(this.startSec, true);
          this.player.unMute();
          this.player.setVolume(this.muted ? 0 : 90);
          this.player.playVideo();
          this.onStatus('Tocando música de 2027 ♪');
          setTimeout(() => {
            if (this.wantPlay && !this.muted && this.player.getPlayerState && this.player.getPlayerState() !== 1) {
              this._startFallbackSynth();
            }
          }, 3800);
          return;
        } catch (e) {
          // cai para melodia local
        }
      }
      if (!this.muted) this._startFallbackSynth();
    }

    pause() {
      this.wantPlay = false;
      this._stopFallbackSynth();
      if (this.ready && this.player && this.player.pauseVideo) {
        try { this.player.pauseVideo(); } catch (e) {}
      }
    }

    resume() {
      this.wantPlay = true;
      if (this.ready && this.player && this.player.playVideo) {
        try { this.player.playVideo(); return; } catch (e) {}
      }
      if (!this.muted) this._startFallbackSynth();
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.ready && this.player) {
        try {
          if (this.muted) this.player.mute();
          else { this.player.unMute(); this.player.setVolume(90); }
        } catch (e) {}
      }
      if (this.muted) this._stopFallbackSynth();
      else if (this.wantPlay && (!this.ready || !this.player || (this.player.getPlayerState && this.player.getPlayerState() !== 1))) {
        this._startFallbackSynth();
      }
      return this.muted;
    }

    stop() {
      this.wantPlay = false;
      this._stopFallbackSynth();
      if (this.ready && this.player && this.player.stopVideo) {
        try { this.player.stopVideo(); } catch (e) {}
      }
    }

    // Caixa de música suave em Web Audio API (fallback elegante caso YouTube não carregue)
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

  window.YouTubeMusicController = YouTubeMusicController;
})(window);
