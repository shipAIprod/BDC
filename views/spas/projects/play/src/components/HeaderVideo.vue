<template>
  <section data-iframe-height="1">
    <div class="swpoll-qvideo" ref="container">

      <!-- YouTube / Vimeo embed -->
      <div v-if="isEmbed" class="video-inline" @click="openFullscreen">
        <iframe
          ref="embedFrame"
          :src="embedSrc"
          frameborder="0"
          allow="autoplay; encrypted-media"
          allowfullscreen
          class="embed-iframe"
        ></iframe>
        <div class="video-overlay">
          <span class="icon-expand">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/></svg>
          </span>
        </div>
      </div>

      <!-- Native video (upload / direct URL) -->
      <div v-else class="video-inline" @click="openFullscreen">
        <!-- Autoplay fallback: thumbnail + play button -->
        <div v-if="autoplayBlocked" class="fallback-poster">
          <img v-if="posterSrc" :src="posterSrc" class="poster-img" alt="" />
          <div class="play-overlay">
            <div class="play-circle">
              <svg viewBox="0 0 24 24" width="48" height="48"><polygon fill="#fff" points="8,5 19,12 8,19"/></svg>
            </div>
          </div>
        </div>

        <video
          v-show="!autoplayBlocked"
          ref="video"
          :src="WEBHeaderVideoURL"
          playsinline
          muted
          preload="metadata"
          class="inline-video"
          @loadedmetadata="onMetadata"
          @timeupdate="onTimeUpdate"
          @ended="onEnded"
          @play="onPlay"
        ></video>

        <!-- Progress bar -->
        <div v-if="!autoplayBlocked" class="progress-bar">
          <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
        </div>

        <!-- Muted icon -->
        <span v-if="!autoplayBlocked" class="icon-muted">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">
            <path d="M11 5L6 9H2v6h4l5 4V5z"/>
            <line x1="23" y1="9" x2="17" y2="15" stroke="#fff" stroke-width="2"/>
            <line x1="17" y1="9" x2="23" y2="15" stroke="#fff" stroke-width="2"/>
          </svg>
        </span>

        <!-- Expand icon -->
        <span v-if="!autoplayBlocked" class="icon-expand">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/></svg>
        </span>
      </div>
    </div>
  </section>
</template>

<script>
import { mapState } from 'vuex';

const YOUTUBE_RE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
const VIMEO_RE = /vimeo\.com\/(?:video\/)?(\d+)/;
const SEEK_STEP = 5;

export default {
  name: 'HeaderVideo',
  data() {
    return {
      autoplayBlocked: false,
      posterSrc: null,
      duration: 0,
      currentTime: 0,
      embedResumeTime: 0,
      embedStartedAtMs: null,
      embedTicker: null,
      fullscreenOpenedAtMs: null,
      isFullscreen: false,
      fsPlaying: false,
      fsMuted: false,
      fsVolume: 1,
      fsCurrentTime: 0,
      fsDuration: 0,
      fsSpeed: 1,
      captionsOn: false,
      hasTextTracks: false,
      showPlayIndicator: false,
      playIndicatorTimer: null,
      speeds: [0.5, 0.75, 1, 1.25, 1.5, 2],
      observer: null,
      touchStartY: 0,
      _fsOverlay: null
    };
  },
  computed: {
    ...mapState('poll', [
      'WEBHeaderVideoURL',
      'WEBHeaderMediaType'
    ]),
    isEmbed() {
      return this.youtubeId !== null || this.vimeoId !== null;
    },
    youtubeId() {
      const m = (this.WEBHeaderVideoURL || '').match(YOUTUBE_RE);
      return m ? m[1] : null;
    },
    vimeoId() {
      const m = (this.WEBHeaderVideoURL || '').match(VIMEO_RE);
      return m ? m[1] : null;
    },
    embedSrc() {
      if (this.youtubeId) return `https://www.youtube.com/embed/${this.youtubeId}?autoplay=1&mute=1&loop=0&controls=0&modestbranding=1&playsinline=1`;
      if (this.vimeoId) return `https://player.vimeo.com/video/${this.vimeoId}?autoplay=1&muted=1&loop=0&controls=0`;
      return '';
    },
    embedSrcFullscreen() {
      const start = Math.max(0, Math.floor(this.embedResumeTime || 0));
      if (this.youtubeId) return `https://www.youtube.com/embed/${this.youtubeId}?autoplay=1&controls=1&modestbranding=1&playsinline=1&start=${start}`;
      if (this.vimeoId) return `https://player.vimeo.com/video/${this.vimeoId}?autoplay=1&controls=1#t=${start}s`;
      return '';
    },
    progressPercent() {
      return this.duration ? (this.currentTime / this.duration) * 100 : 0;
    },
    fsProgressPercent() {
      return this.fsDuration ? (this.fsCurrentTime / this.fsDuration) * 100 : 0;
    },
    isMobile() {
      return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    }
  },
  mounted() {
    this.setupIntersectionObserver();
  },
  beforeDestroy() {
    if (this.observer) this.observer.disconnect();
    if (this.playIndicatorTimer) clearTimeout(this.playIndicatorTimer);
    this.stopEmbedTimer();
    this.destroyFsOverlay();
  },
  methods: {
    setupIntersectionObserver() {
      this.observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          if (this.isEmbed) {
            this.startEmbedTimer(this.currentTime);
          } else {
            this.attemptAutoplay();
          }
          this.observer.disconnect();
        }
      }, { threshold: 0.5 });
      if (this.$refs.container) this.observer.observe(this.$refs.container);
    },

    startEmbedTimer(startAt = 0) {
      if (!this.isEmbed) return;
      this.stopEmbedTimer();
      this.embedStartedAtMs = Date.now() - (Math.max(0, startAt) * 1000);
      this.currentTime = Math.max(0, startAt);
      this.embedTicker = window.setInterval(() => {
        if (this.embedStartedAtMs !== null) {
          this.currentTime = (Date.now() - this.embedStartedAtMs) / 1000;
        }
      }, 250);
    },

    stopEmbedTimer() {
      if (this.embedTicker) {
        window.clearInterval(this.embedTicker);
        this.embedTicker = null;
      }
      if (this.embedStartedAtMs !== null) {
        this.currentTime = (Date.now() - this.embedStartedAtMs) / 1000;
        this.embedStartedAtMs = null;
      }
    },

    async attemptAutoplay() {
      const video = this.$refs.video;
      if (!video) return;
      video.muted = true;
      try {
        await video.play();
        this.autoplayBlocked = false;
      } catch {
        this.autoplayBlocked = true;
        this.generatePoster(video);
      }
    },

    generatePoster(video) {
      try {
        const c = document.createElement('canvas');
        c.width = video.videoWidth || 640;
        c.height = video.videoHeight || 360;
        c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
        this.posterSrc = c.toDataURL('image/jpeg');
      } catch { this.posterSrc = null; }
    },

    onMetadata() { const v = this.$refs.video; if (v) this.duration = v.duration; },
    onTimeUpdate() { const v = this.$refs.video; if (v) this.currentTime = v.currentTime; },
    onEnded() {},
    onPlay() { this.autoplayBlocked = false; },

    // ─── Fullscreen (appended to document.body) ───
    buildFsOverlay() {
      const overlay = document.createElement('div');
      overlay.className = 'hv-fs-backdrop';
      overlay.addEventListener('click', (e) => { if (e.target === overlay) this.closeFullscreen(); });

      const container = document.createElement('div');
      container.className = 'hv-fs-container';
      container.tabIndex = 0;
      container.addEventListener('keydown', (e) => this.onKeydown(e));
      this._fsContainerEl = container;

      if (this.isEmbed) {
        const wrap = document.createElement('div');
        wrap.className = 'hv-fs-player';
        const frame = document.createElement('div');
        frame.className = 'hv-fs-video-frame';
        const iframe = document.createElement('iframe');
        iframe.src = this.embedSrcFullscreen;
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'autoplay; encrypted-media; fullscreen');
        iframe.setAttribute('allowfullscreen', '');
        iframe.className = 'hv-fs-embed-iframe';
        frame.appendChild(iframe);
        wrap.appendChild(frame);
        container.appendChild(wrap);
      } else {
        const player = document.createElement('div');
        player.className = 'hv-fs-player';
        player.addEventListener('touchstart', (e) => { this.touchStartY = e.touches[0].clientY; }, { passive: true });
        player.addEventListener('touchend', (e) => { if (e.changedTouches[0].clientY - this.touchStartY > 80) this.closeFullscreen(); });

        // Video frame
        const frame = document.createElement('div');
        frame.className = 'hv-fs-video-frame';
        frame.addEventListener('click', () => this.toggleFsPlay());

        const video = document.createElement('video');
        video.src = this.WEBHeaderVideoURL;
        video.setAttribute('playsinline', '');
        video.preload = 'metadata';
        video.className = 'hv-fs-video';
        video.addEventListener('loadedmetadata', () => { this.fsDuration = video.duration; });
        video.addEventListener('timeupdate', () => { this.fsCurrentTime = video.currentTime; this.updateSeekBar(); });
        video.addEventListener('ended', () => { this.fsPlaying = false; this.updatePlayBtn(); });
        this._fsVideoEl = video;
        frame.appendChild(video);

        // Play indicator overlay
        const indicator = document.createElement('div');
        indicator.className = 'hv-play-indicator';
        indicator.style.opacity = '0';
        indicator.innerHTML = '<svg viewBox="0 0 24 24" width="36" height="36" fill="#fff"><polygon points="8,5 19,12 8,19"/></svg>';
        this._fsIndicator = indicator;
        frame.appendChild(indicator);

        player.appendChild(frame);

        // Controls
        const controls = document.createElement('div');
        controls.className = 'hv-fs-controls';
        controls.addEventListener('click', (e) => e.stopPropagation());
        controls.innerHTML = this.buildControlsHTML();
        player.appendChild(controls);
        this._fsControlsEl = controls;

        this.bindControlEvents(controls);
        container.appendChild(player);
      }

      overlay.appendChild(container);
      this._fsOverlay = overlay;
      return overlay;
    },

    buildControlsHTML() {
      return `
        <div class="hv-controls-row">
          <button class="hv-ctrl-btn hv-ctrl-play" data-action="play" title="Play">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff"><polygon points="6,4 20,12 6,20"/></svg>
          </button>
          <span class="hv-fs-time hv-time-current">0:00</span>
          <div class="hv-fs-seek" data-action="seek">
            <div class="hv-seek-track">
              <div class="hv-seek-fill"></div>
              <div class="hv-seek-thumb"></div>
            </div>
          </div>
          <span class="hv-fs-time hv-time-duration">0:00</span>
          <div class="hv-volume-group">
            <button class="hv-ctrl-btn" data-action="mute" title="Mute">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
            <input type="range" min="0" max="1" step="0.05" value="1" class="hv-volume-slider" data-action="volume" />
          </div>
          <div class="hv-speed-group">
            <select class="hv-speed-select" data-action="speed">
              <option value="0.5">0.5x</option>
              <option value="0.75">0.75x</option>
              <option value="1" selected>1x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="2">2x</option>
            </select>
          </div>
          <button class="hv-ctrl-btn hv-ctrl-cc" data-action="cc" title="Captions" disabled>CC</button>
          <button class="hv-ctrl-btn" data-action="closefs" title="Exit fullscreen">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/></svg>
          </button>
        </div>`;
    },

    bindControlEvents(controls) {
      controls.querySelector('[data-action="play"]').addEventListener('click', () => this.toggleFsPlay());
      controls.querySelector('[data-action="mute"]').addEventListener('click', () => this.toggleFsMute());
      controls.querySelector('[data-action="volume"]').addEventListener('input', (e) => this.setFsVolume(e));
      controls.querySelector('[data-action="speed"]').addEventListener('change', (e) => { this.fsSpeed = parseFloat(e.target.value); this.setFsSpeed(); });
      controls.querySelector('[data-action="cc"]').addEventListener('click', () => this.toggleCaptions());
      controls.querySelector('[data-action="closefs"]').addEventListener('click', () => this.closeFullscreen());
      controls.querySelector('[data-action="seek"]').addEventListener('click', (e) => this.seekFs(e));
    },

    openFullscreen() {
      const v = this.$refs.video;

      // On mobile, use native fullscreen for direct videos (best UX + landscape lock)
      if (this.isMobile && !this.isEmbed && v) {
        v.muted = false;
        v.volume = this.fsVolume;
        v.playbackRate = this.fsSpeed;
        const nativeFs = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen;
        if (nativeFs) {
          nativeFs.call(v).catch(() => {});
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
          v.addEventListener('fullscreenchange', this._onNativeFsChange, { once: true });
          v.addEventListener('webkitfullscreenchange', this._onNativeFsChange, { once: true });
          return;
        }
      }

      if (this.isEmbed) {
        this.stopEmbedTimer();
        this.embedResumeTime = this.currentTime;
        this.fullscreenOpenedAtMs = Date.now();
      }
      this.isFullscreen = true;

      const overlay = this.buildFsOverlay();
      document.body.appendChild(overlay);
      requestAnimationFrame(() => { overlay.style.opacity = '1'; });

      if (this._fsContainerEl) this._fsContainerEl.focus();

      if (!this.isEmbed && this._fsVideoEl) {
        const fsv = this._fsVideoEl;
        fsv.currentTime = v ? v.currentTime : 0;
        fsv.muted = false;
        fsv.volume = this.fsVolume;
        fsv.playbackRate = this.fsSpeed;
        this.fsMuted = false;
        fsv.play().catch(() => {});
        this.fsPlaying = true;
        this.hasTextTracks = fsv.textTracks && fsv.textTracks.length > 0;
        if (this.hasTextTracks) {
          const ccBtn = this._fsControlsEl.querySelector('[data-action="cc"]');
          if (ccBtn) ccBtn.disabled = false;
        }
        this.updatePlayBtn();
      }
      if (v) v.pause();
    },

    _onNativeFsChange() {
      const v = this.$refs.video;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        // Exited native fullscreen — restore muted inline playback
        if (v) {
          v.muted = true;
          if (screen.orientation && screen.orientation.unlock) {
            screen.orientation.unlock();
          }
        }
      }
    },

    closeFullscreen() {
      if (this.isEmbed) {
        const elapsed = this.fullscreenOpenedAtMs
          ? (Date.now() - this.fullscreenOpenedAtMs) / 1000
          : 0;
        this.currentTime = (this.embedResumeTime || 0) + elapsed;
        this.fullscreenOpenedAtMs = null;
        this.startEmbedTimer(this.currentTime);
      } else if (this._fsVideoEl) {
        const fsv = this._fsVideoEl;
        const t = fsv.currentTime;
        fsv.pause();

        const v = this.$refs.video;
        if (v) {
          v.currentTime = t;
          v.muted = true;
          v.play().catch(() => {});
        }
        this.currentTime = t;
      }

      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});

      this.destroyFsOverlay();
      this.isFullscreen = false;
      this.fsPlaying = false;
    },

    destroyFsOverlay() {
      if (this._fsOverlay && this._fsOverlay.parentNode) {
        this._fsOverlay.parentNode.removeChild(this._fsOverlay);
      }
      this._fsOverlay = null;
      this._fsVideoEl = null;
      this._fsContainerEl = null;
      this._fsControlsEl = null;
      this._fsIndicator = null;
    },

    // ─── FS control actions ───
    toggleFsPlay() {
      const v = this._fsVideoEl;
      if (!v) return;
      if (v.paused) {
        v.play().catch(() => {});
        this.fsPlaying = true;
      } else {
        v.pause();
        this.fsPlaying = false;
      }
      this.updatePlayBtn();
      this.flashPlayIndicator();
    },

    updatePlayBtn() {
      if (!this._fsControlsEl) return;
      const btn = this._fsControlsEl.querySelector('[data-action="play"]');
      if (!btn) return;
      btn.innerHTML = this.fsPlaying
        ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff"><polygon points="6,4 20,12 6,20"/></svg>';
    },

    updateSeekBar() {
      if (!this._fsControlsEl) return;
      const pct = this.fsProgressPercent;
      const fill = this._fsControlsEl.querySelector('.hv-seek-fill');
      const thumb = this._fsControlsEl.querySelector('.hv-seek-thumb');
      const timeCur = this._fsControlsEl.querySelector('.hv-time-current');
      const timeDur = this._fsControlsEl.querySelector('.hv-time-duration');
      if (fill) fill.style.width = pct + '%';
      if (thumb) thumb.style.left = pct + '%';
      if (timeCur) timeCur.textContent = this.formatTime(this.fsCurrentTime);
      if (timeDur) timeDur.textContent = this.formatTime(this.fsDuration);
    },

    flashPlayIndicator() {
      const el = this._fsIndicator;
      if (!el) return;
      el.innerHTML = this.fsPlaying
        ? '<svg viewBox="0 0 24 24" width="36" height="36" fill="#fff"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg viewBox="0 0 24 24" width="36" height="36" fill="#fff"><polygon points="6,4 20,12 6,20"/></svg>';
      el.style.opacity = '1';
      if (this.playIndicatorTimer) clearTimeout(this.playIndicatorTimer);
      this.playIndicatorTimer = setTimeout(() => { el.style.opacity = '0'; }, 600);
    },

    toggleFsMute() {
      const v = this._fsVideoEl;
      if (!v) return;
      v.muted = !v.muted;
      this.fsMuted = v.muted;
      this.updateMuteBtn();
    },

    updateMuteBtn() {
      if (!this._fsControlsEl) return;
      const btn = this._fsControlsEl.querySelector('[data-action="mute"]');
      if (!btn) return;
      btn.innerHTML = this.fsMuted
        ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15" stroke="#fff" stroke-width="2"/><line x1="17" y1="9" x2="23" y2="15" stroke="#fff" stroke-width="2"/></svg>'
        : '<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>';
    },

    setFsVolume(e) {
      const v = this._fsVideoEl;
      if (!v) return;
      const val = parseFloat(e.target.value);
      v.volume = val;
      this.fsVolume = val;
      if (val > 0 && v.muted) { v.muted = false; this.fsMuted = false; this.updateMuteBtn(); }
    },

    setFsSpeed() {
      const v = this._fsVideoEl;
      if (v) v.playbackRate = this.fsSpeed;
    },

    seekFs(e) {
      const v = this._fsVideoEl;
      if (!v) return;
      const seekEl = e.currentTarget;
      const rect = seekEl.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      v.currentTime = pct * v.duration;
    },

    toggleCaptions() {
      const v = this._fsVideoEl;
      if (!v || !v.textTracks.length) return;
      this.captionsOn = !this.captionsOn;
      for (let i = 0; i < v.textTracks.length; i++) {
        v.textTracks[i].mode = this.captionsOn ? 'showing' : 'hidden';
      }
      const btn = this._fsControlsEl && this._fsControlsEl.querySelector('[data-action="cc"]');
      if (btn) btn.style.color = this.captionsOn ? '#e8a838' : '#fff';
    },

    // ─── Keyboard ───
    onKeydown(e) {
      const v = this._fsVideoEl;
      if (!v) return;
      switch (e.key) {
        case ' ': e.preventDefault(); this.toggleFsPlay(); break;
        case 'f': case 'F': this.closeFullscreen(); break;
        case 'm': case 'M': this.toggleFsMute(); break;
        case 'ArrowLeft': e.preventDefault(); v.currentTime = Math.max(0, v.currentTime - SEEK_STEP); break;
        case 'ArrowRight': e.preventDefault(); v.currentTime = Math.min(v.duration, v.currentTime + SEEK_STEP); break;
        case 'Escape': this.closeFullscreen(); break;
      }
    },

    onTouchStart(e) { this.touchStartY = e.touches[0].clientY; },
    onTouchEnd(e) { if (e.changedTouches[0].clientY - this.touchStartY > 80) this.closeFullscreen(); },

    formatTime(s) {
      if (!s || isNaN(s)) return '0:00';
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    }
  }
};
</script>

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  margin: 16px auto 0;
  position: relative;
  z-index: 10;
}

.swpoll-qvideo {
  width: 80%;
  margin: 0 auto 12px;
}

.video-inline {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 7px;
  overflow: hidden;
  cursor: pointer;
  background: #000;
}

.inline-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.embed-iframe {
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.video-overlay {
  position: absolute;
  inset: 0;
}

.fallback-poster {
  position: absolute;
  inset: 0;
  z-index: 2;
}

.poster-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.25);
}

.play-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(0,0,0,0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: rgba(255,255,255,0.2);
}

.progress-fill {
  height: 100%;
  background: #e8a838;
  transition: width 0.25s linear;
}

.icon-muted {
  position: absolute;
  bottom: 10px;
  left: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(0,0,0,0.45);
  pointer-events: none;
}

.icon-expand {
  position: absolute;
  bottom: 10px;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  pointer-events: none;
  opacity: 0.7;
}
</style>

<!-- Global (unscoped) styles for the body-appended fullscreen overlay -->
<style lang="scss">
.hv-fs-backdrop {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.hv-fs-container {
  position: relative;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  outline: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;

  &:fullscreen,
  &:-webkit-full-screen {
    background: #000;
    padding: 0;
    max-width: none;
  }
}

.hv-fs-player {
  width: 100%;
  max-width: 1280px;
  display: flex;
  flex-direction: column;
}

.hv-fs-video-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  overflow: hidden;
  cursor: pointer;
}

.hv-fs-video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
}

.hv-fs-embed-iframe {
  width: 100%;
  height: 100%;
}

.hv-play-indicator {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transition: opacity 0.35s ease;
  svg {
    padding: 18px;
    border-radius: 50%;
    background: rgba(0,0,0,0.5);
  }
}

/* ─── Controls ─── */
.hv-fs-controls {
  width: 100%;
  background: rgba(20,20,20,0.92);
  padding: 10px 16px;
  user-select: none;
}

.hv-controls-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hv-ctrl-btn {
  background: none;
  border: none;
  color: #fff;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
  &:hover { background: rgba(255,255,255,0.1); }
  &:disabled { opacity: 0.3; cursor: default; &:hover { background: none; } }
}

.hv-ctrl-play {
  min-width: 40px;
  min-height: 40px;
}

.hv-ctrl-cc {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 4px 8px;
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 3px;
}

.hv-fs-time {
  font-size: 13px;
  color: #ccc;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  min-width: 36px;
}

.hv-fs-seek {
  flex: 1;
  cursor: pointer;
  padding: 10px 0;
}

.hv-seek-track {
  height: 4px;
  background: rgba(255,255,255,0.2);
  border-radius: 2px;
  position: relative;
}

.hv-seek-fill {
  height: 100%;
  background: #e8a838;
  border-radius: 2px;
}

.hv-seek-thumb {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #e8a838;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 4px rgba(0,0,0,0.4);
}

.hv-volume-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.hv-volume-slider {
  width: 70px;
  accent-color: #e8a838;
  cursor: pointer;
}

.hv-speed-select {
  background: transparent;
  color: #fff;
  border: 1px solid rgba(255,255,255,0.25);
  border-radius: 4px;
  padding: 4px 6px;
  font-size: 13px;
  cursor: pointer;
  outline: none;
  option { background: #1a1a1a; }
}

@media (max-width: 600px) {
  .hv-fs-container { padding: 0; }
  .hv-fs-controls { padding: 6px 8px; }
  .hv-controls-row { gap: 6px; flex-wrap: nowrap; }
  .hv-ctrl-play { min-width: 32px; min-height: 32px; }
  .hv-ctrl-btn { padding: 4px; }
  .hv-fs-time { font-size: 11px; min-width: 28px; }
  .hv-volume-slider { width: 40px; }
  .hv-speed-select { padding: 2px 4px; font-size: 11px; }
  .hv-ctrl-cc { padding: 2px 5px; font-size: 11px; }
  .hv-fs-seek { min-width: 0; }
}
</style>
