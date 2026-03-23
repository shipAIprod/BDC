<template>
  <section>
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
          <span class="icon-expand"><i class="fa fa-expand"></i></span>
        </div>
      </div>

      <!-- Native video (upload / direct URL) -->
      <div v-else class="video-inline" @click="openFullscreen">
        <!-- Autoplay fallback: thumbnail + play button -->
        <div v-if="autoplayBlocked" class="fallback-poster" @click.stop="openFullscreen">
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
          <svg viewBox="0 0 24 24" width="16" height="16" fill="#fff">
            <path d="M11 5L6 9H2v6h4l5 4V5z"/>
            <line x1="23" y1="9" x2="17" y2="15" stroke="#fff" stroke-width="2"/>
            <line x1="17" y1="9" x2="23" y2="15" stroke="#fff" stroke-width="2"/>
          </svg>
        </span>

        <!-- Expand icon -->
        <span v-if="!autoplayBlocked" class="icon-expand">
          <i class="fa fa-expand"></i>
        </span>
      </div>

      <!-- Fullscreen modal -->
      <transition name="fs-fade">
        <div v-if="isFullscreen" class="fs-backdrop" @click.self="closeFullscreen">
          <div class="fs-container" ref="fsContainer" tabindex="0" @keydown="onKeydown">
            <button class="fs-close" @click="closeFullscreen">
              <i class="fa fa-times"></i>
            </button>

            <!-- Fullscreen embed -->
            <div v-if="isEmbed" class="fs-embed-wrap">
              <iframe
                :src="embedSrcFullscreen"
                frameborder="0"
                allow="autoplay; encrypted-media; fullscreen"
                allowfullscreen
                class="fs-embed-iframe"
              ></iframe>
            </div>

            <!-- Fullscreen native video -->
            <div v-else class="fs-video-wrap" @touchstart="onTouchStart" @touchend="onTouchEnd">
              <video
                ref="fsVideo"
                :src="WEBHeaderVideoURL"
                playsinline
                preload="metadata"
                class="fs-video"
                @loadedmetadata="onFsMetadata"
                @timeupdate="onFsTimeUpdate"
                @ended="onFsEnded"
              ></video>

              <!-- Controls -->
              <div class="fs-controls">
                <button class="ctrl-btn" @click.stop="toggleFsPlay">
                  <i :class="fsPlaying ? 'fa fa-pause' : 'fa fa-play'"></i>
                </button>

                <span class="fs-time">{{ formatTime(fsCurrentTime) }} / {{ formatTime(fsDuration) }}</span>

                <div class="fs-seek" @click.stop="seekFs($event)">
                  <div class="fs-seek-track">
                    <div class="fs-seek-fill" :style="{ width: fsProgressPercent + '%' }"></div>
                  </div>
                </div>

                <div class="fs-volume-group">
                  <button class="ctrl-btn" @click.stop="toggleFsMute">
                    <i :class="fsMuted ? 'fa fa-volume-off' : 'fa fa-volume-up'"></i>
                  </button>
                  <input
                    type="range" min="0" max="1" step="0.05"
                    :value="fsVolume"
                    class="fs-volume-slider"
                    @input="setFsVolume($event)"
                    @click.stop
                  />
                </div>

                <div class="fs-speed" @click.stop>
                  <select v-model="fsSpeed" @change="setFsSpeed" class="speed-select">
                    <option v-for="s in speeds" :key="s" :value="s">{{ s }}x</option>
                  </select>
                </div>

                <button v-if="hasTextTracks" class="ctrl-btn" :class="{ active: captionsOn }" @click.stop="toggleCaptions">
                  <i class="fa fa-cc"></i>
                </button>
                <button v-else class="ctrl-btn disabled" disabled>
                  <i class="fa fa-cc"></i>
                </button>

                <button class="ctrl-btn" @click.stop="requestNativeFullscreen">
                  <i class="fa fa-arrows-alt"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>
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
      isFullscreen: false,
      fsPlaying: false,
      fsMuted: false,
      fsVolume: 1,
      fsCurrentTime: 0,
      fsDuration: 0,
      fsSpeed: 1,
      captionsOn: false,
      hasTextTracks: false,
      speeds: [0.5, 0.75, 1, 1.25, 1.5, 2],
      observer: null,
      touchStartY: 0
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
      if (this.youtubeId) {
        return `https://www.youtube.com/embed/${this.youtubeId}?autoplay=1&mute=1&loop=0&controls=0&modestbranding=1&playsinline=1`;
      }
      if (this.vimeoId) {
        return `https://player.vimeo.com/video/${this.vimeoId}?autoplay=1&muted=1&loop=0&controls=0`;
      }
      return '';
    },
    embedSrcFullscreen() {
      if (this.youtubeId) {
        return `https://www.youtube.com/embed/${this.youtubeId}?autoplay=1&controls=1&modestbranding=1`;
      }
      if (this.vimeoId) {
        return `https://player.vimeo.com/video/${this.vimeoId}?autoplay=1&controls=1`;
      }
      return '';
    },
    progressPercent() {
      return this.duration ? (this.currentTime / this.duration) * 100 : 0;
    },
    fsProgressPercent() {
      return this.fsDuration ? (this.fsCurrentTime / this.fsDuration) * 100 : 0;
    }
  },
  mounted() {
    if (!this.isEmbed) {
      this.setupIntersectionObserver();
    }
  },
  beforeDestroy() {
    if (this.observer) this.observer.disconnect();
  },
  methods: {
    setupIntersectionObserver() {
      this.observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          this.attemptAutoplay();
          this.observer.disconnect();
        }
      }, { threshold: 0.5 });
      if (this.$refs.container) {
        this.observer.observe(this.$refs.container);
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
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 360;
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
        this.posterSrc = canvas.toDataURL('image/jpeg');
      } catch {
        this.posterSrc = null;
      }
    },

    onMetadata() {
      const v = this.$refs.video;
      if (v) this.duration = v.duration;
    },
    onTimeUpdate() {
      const v = this.$refs.video;
      if (v) this.currentTime = v.currentTime;
    },
    onEnded() {
      // Stop on last frame
    },
    onPlay() {
      this.autoplayBlocked = false;
    },

    // --- Fullscreen ---
    openFullscreen() {
      const v = this.$refs.video;
      this.isFullscreen = true;

      this.$nextTick(() => {
        if (this.$refs.fsContainer) {
          this.$refs.fsContainer.focus();
        }
        if (!this.isEmbed && this.$refs.fsVideo) {
          const fsv = this.$refs.fsVideo;
          fsv.currentTime = v ? v.currentTime : 0;
          fsv.muted = false;
          fsv.volume = this.fsVolume;
          fsv.playbackRate = this.fsSpeed;
          this.fsMuted = false;
          fsv.play().catch(() => {});
          this.fsPlaying = true;
          this.hasTextTracks = fsv.textTracks && fsv.textTracks.length > 0;
        }
        if (v) v.pause();

        // Attempt orientation lock on mobile for landscape videos
        this.tryLandscapeLock();
      });
    },

    closeFullscreen() {
      if (!this.isEmbed && this.$refs.fsVideo) {
        const fsv = this.$refs.fsVideo;
        const t = fsv.currentTime;
        fsv.pause();

        // Resume inline muted
        const v = this.$refs.video;
        if (v) {
          v.currentTime = t;
          v.muted = true;
          v.play().catch(() => {});
        }
        this.currentTime = t;
      }
      this.isFullscreen = false;
      this.fsPlaying = false;
      this.releaseLandscapeLock();
    },

    // --- Fullscreen controls ---
    onFsMetadata() {
      const v = this.$refs.fsVideo;
      if (v) this.fsDuration = v.duration;
    },
    onFsTimeUpdate() {
      const v = this.$refs.fsVideo;
      if (v) this.fsCurrentTime = v.currentTime;
    },
    onFsEnded() {
      this.fsPlaying = false;
    },
    toggleFsPlay() {
      const v = this.$refs.fsVideo;
      if (!v) return;
      if (v.paused) {
        v.play().catch(() => {});
        this.fsPlaying = true;
      } else {
        v.pause();
        this.fsPlaying = false;
      }
    },
    toggleFsMute() {
      const v = this.$refs.fsVideo;
      if (!v) return;
      v.muted = !v.muted;
      this.fsMuted = v.muted;
    },
    setFsVolume(e) {
      const v = this.$refs.fsVideo;
      if (!v) return;
      const val = parseFloat(e.target.value);
      v.volume = val;
      this.fsVolume = val;
      if (val > 0 && v.muted) {
        v.muted = false;
        this.fsMuted = false;
      }
    },
    setFsSpeed() {
      const v = this.$refs.fsVideo;
      if (v) v.playbackRate = this.fsSpeed;
    },
    seekFs(e) {
      const v = this.$refs.fsVideo;
      if (!v) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      v.currentTime = pct * v.duration;
    },
    toggleCaptions() {
      const v = this.$refs.fsVideo;
      if (!v || !v.textTracks.length) return;
      this.captionsOn = !this.captionsOn;
      for (let i = 0; i < v.textTracks.length; i++) {
        v.textTracks[i].mode = this.captionsOn ? 'showing' : 'hidden';
      }
    },
    requestNativeFullscreen() {
      const el = this.$refs.fsVideo || this.$refs.fsContainer;
      if (!el) return;
      const rfs = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (rfs) rfs.call(el);
    },

    // --- Keyboard ---
    onKeydown(e) {
      const v = this.$refs.fsVideo;
      if (!v) return;
      switch (e.key) {
        case ' ':
          e.preventDefault();
          this.toggleFsPlay();
          break;
        case 'f':
        case 'F':
          this.requestNativeFullscreen();
          break;
        case 'm':
        case 'M':
          this.toggleFsMute();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          v.currentTime = Math.max(0, v.currentTime - SEEK_STEP);
          break;
        case 'ArrowRight':
          e.preventDefault();
          v.currentTime = Math.min(v.duration, v.currentTime + SEEK_STEP);
          break;
        case 'Escape':
          this.closeFullscreen();
          break;
      }
    },

    // --- Mobile gestures ---
    onTouchStart(e) {
      this.touchStartY = e.touches[0].clientY;
    },
    onTouchEnd(e) {
      const dy = e.changedTouches[0].clientY - this.touchStartY;
      if (dy > 80) {
        this.closeFullscreen();
      }
    },

    tryLandscapeLock() {
      try {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      } catch {
        // Silently ignored on unsupported browsers
      }
    },
    releaseLandscapeLock() {
      try {
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
      } catch {
        // Silently ignored
      }
    },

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
  z-index: 1;
}

.swpoll-qvideo {
  width: 80%;
  margin: 0 auto 12px;
}

/* --- Inline player --- */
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

/* Fallback poster */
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

/* Progress bar */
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

/* Icons */
.icon-muted,
.icon-expand {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0,0,0,0.45);
  pointer-events: none;
}

.icon-muted {
  bottom: 10px;
  left: 8px;
}

.icon-expand {
  bottom: 10px;
  right: 8px;
  color: #fff;
  font-size: 13px;
}

/* --- Fullscreen modal --- */
.fs-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0,0,0,0.92);
  display: flex;
  align-items: center;
  justify-content: center;
}

.fs-container {
  position: relative;
  width: 100%;
  max-width: 1280px;
  outline: none;
}

.fs-close {
  position: absolute;
  top: -40px;
  right: 4px;
  z-index: 10;
  background: none;
  border: none;
  color: #fff;
  font-size: 24px;
  cursor: pointer;
  padding: 8px;
}

.fs-embed-wrap {
  width: 100%;
  aspect-ratio: 16 / 9;
}

.fs-embed-iframe {
  width: 100%;
  height: 100%;
  border-radius: 4px;
}

.fs-video-wrap {
  width: 100%;
  position: relative;
  background: #000;
  border-radius: 4px;
  overflow: hidden;
}

.fs-video {
  width: 100%;
  display: block;
}

/* --- Controls --- */
.fs-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: rgba(0,0,0,0.7);
}

.ctrl-btn {
  background: none;
  border: none;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
  padding: 4px 6px;
  opacity: 0.9;
  &:hover { opacity: 1; }
  &.disabled { opacity: 0.35; cursor: default; }
  &.active { color: #e8a838; }
}

.fs-time {
  font-size: 12px;
  color: #ccc;
  white-space: nowrap;
  min-width: 70px;
}

.fs-seek {
  flex: 1;
  cursor: pointer;
  padding: 6px 0;
}

.fs-seek-track {
  height: 4px;
  background: rgba(255,255,255,0.2);
  border-radius: 2px;
  position: relative;
}

.fs-seek-fill {
  height: 100%;
  background: #e8a838;
  border-radius: 2px;
  transition: width 0.15s linear;
}

.fs-volume-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.fs-volume-slider {
  width: 60px;
  accent-color: #e8a838;
  cursor: pointer;
}

.speed-select {
  background: transparent;
  color: #fff;
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 4px;
  padding: 2px 4px;
  font-size: 12px;
  cursor: pointer;
  option { background: #222; }
}

/* Transition */
.fs-fade-enter-active,
.fs-fade-leave-active { transition: opacity 0.2s ease; }
.fs-fade-enter,
.fs-fade-leave-to { opacity: 0; }

/* Mobile adjustments */
@media (max-width: 600px) {
  .fs-container {
    max-width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .fs-close {
    top: 8px;
    right: 8px;
    z-index: 10;
  }
  .fs-controls {
    flex-wrap: wrap;
    gap: 6px;
    padding: 6px 8px;
  }
  .fs-volume-slider {
    width: 40px;
  }
}
</style>
