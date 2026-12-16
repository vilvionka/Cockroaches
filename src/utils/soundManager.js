// src/utils/soundManager.js

const SOUND_CONFIG = {
  ui_click: { src: './sounds/ui_click.mp3', volume: 0.45, throttle: 50, pitchVar: 0.04 },
  tower_build: { src: './sounds/tower_build.mp3', volume: 0.55, throttle: 100, pitchVar: 0.05 },
  tower_upgrade: { src: './sounds/tower_upgrade.mp3', volume: 0.60, throttle: 150, pitchVar: 0.04 },
  capsule_open: { src: './sounds/capsule_open.mp3', volume: 1.0, throttle: 150, pitchVar: 0.02 },
  pickup: { src: './sounds/pickup.mp3', volume: 0.90, throttle: 80, pitchVar: 0.08 },

  shoot_gun: { src: './sounds/shoot_gun.mp3', volume: 0.22, throttle: 125, pitchVar: 0.09 },
  shoot_bomb: { src: './sounds/shoot_bomb.mp3', volume: 0.10, throttle: 160, pitchVar: 0.07 },
  shoot_frost: { src: './sounds/shoot_frost.mp3', volume: 0.24, throttle: 160, pitchVar: 0.08 },
  shoot_rszo: { src: './sounds/shoot_rszo.mp3', volume: 0.38, throttle: 250, pitchVar: 0.06 },
  explosion_rczo: { src: './sounds/explosion_rczo.mp3', volume: 0.34, throttle: 140, pitchVar: 0.08 },
  explosion: { src: './sounds/explosion.mp3', volume: 0.32, throttle: 180, pitchVar: 0.08 },
  rocket_launch: { src: './sounds/rocket_launch.mp3', volume: 0.65, throttle: 300, pitchVar: 0.03 },
  airplane: { src: './sounds/airplane.mp3', volume: 0.65, throttle: 400, pitchVar: 0.03 },
  big_explosion: { src: './sounds/big_explosion.mp3', volume: 0.70, throttle: 250, pitchVar: 0.05 },
  napalm: { src: './sounds/napalm.mp3', volume: 0.60, throttle: 300, pitchVar: 0.04 },
  base_hit: { src: './sounds/base_hit.mp3', volume: 0.65, throttle: 400, pitchVar: 0.02 },

  black_hole: { src: './sounds/black_hole.mp3', volume: 0.25, throttle: 2000, pitchVar: 0.0 }
};

const MUSIC_SRC = './sounds/music_bg.mp3';
const MUSIC_BASE_VOLUME = 0.22;
const GAMEOVER_MUSIC_SRC = './sounds/game_over.mp3';
const GAMEOVER_MUSIC_VOLUME = 0.45;

const MAX_CONCURRENT_SFX = 8;

class SoundManager {
  constructor() {
    this.isMuted = false;
    try {
      this.isMuted = localStorage.getItem('star_swarm_muted') === 'true';
    } catch (e) {
      // ignore
    }

    this.lastPlayedAt = {};
    this.activeSfx = new Set();
    this.sfxByKey = new Map();
    this.bgMusic = null;
    this.gameOverMusic = null;
    this.musicStarted = false;
    this.wasMusicPlayingBeforeHide = false;
    this.muteListeners = new Set();
  }

  onMuteChange(listener) {
    this.muteListeners.add(listener);
    return () => this.muteListeners.delete(listener);
  }


  initMusic() {
    if (this.bgMusic) return;
    const audio = new Audio(MUSIC_SRC);
    audio.loop = true;
    audio.volume = this.isMuted ? 0 : MUSIC_BASE_VOLUME;
    audio.preload = 'auto';
    audio.onerror = () => { };
    this.bgMusic = audio;
  }

  startMusic() {
    this.initMusic();
    this.musicStarted = true;
    if (this.isMuted || !this.bgMusic) return;

    this.bgMusic.volume = MUSIC_BASE_VOLUME;
    if (this.bgMusic.paused) {
      this.bgMusic.play().catch(() => { });
    }
  }

  pauseBgMusic() {
    if (this.bgMusic && !this.bgMusic.paused) {
      this.bgMusic.pause();
    }
  }

  resumeBgMusic() {
    if (this.isMuted || !this.musicStarted) return;
    this.stopGameOverMusic();
    this.initMusic();
    this.bgMusic.volume = MUSIC_BASE_VOLUME;
    if (this.bgMusic.paused) {
      this.bgMusic.play().catch(() => { });
    }
  }

  playGameOverMusic() {
    this.pauseBgMusic();
    if (this.isMuted) return;

    if (!this.gameOverMusic) {
      const audio = new Audio(GAMEOVER_MUSIC_SRC);
      audio.loop = true;
      audio.volume = GAMEOVER_MUSIC_VOLUME;
      audio.onerror = () => { };
      this.gameOverMusic = audio;
    }

    this.gameOverMusic.currentTime = 0;
    this.gameOverMusic.volume = GAMEOVER_MUSIC_VOLUME;
    this.gameOverMusic.play().catch(() => { });
  }

  stopGameOverMusic() {
    if (this.gameOverMusic && !this.gameOverMusic.paused) {
      this.gameOverMusic.pause();
      this.gameOverMusic.currentTime = 0;
    }
  }

  stopSfx(key) {
    const setForKey = this.sfxByKey.get(key);
    if (!setForKey) return;

    setForKey.forEach((audio) => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) { }
      this.activeSfx.delete(audio);
    });
    setForKey.clear();
  }

  stopAllSfx() {
    this.activeSfx.forEach((audio) => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) { }
    });
    this.activeSfx.clear();
    this.sfxByKey.clear();
  }

  pauseMusicBySystem() {
    if (this.bgMusic && !this.bgMusic.paused) {
      this.wasMusicPlayingBeforeHide = 'bg';
      this.bgMusic.pause();
    } else if (this.gameOverMusic && !this.gameOverMusic.paused) {
      this.wasMusicPlayingBeforeHide = 'gameover';
      this.gameOverMusic.pause();
    }
  }

  resumeMusicBySystem() {
    if (this.isMuted) return;

    const state = window.__GAME_STORE_STATE__?.();
    if (
      state?.isUserPaused ||
      state?.isStoryPaused ||
      state?.isSupplyDropOpen ||
      state?.isEmergencyAdOpen ||
      state?.unlockedWeaponModal ||
      state?.levelTransition
    ) {
      return;
    }

    const target = this.wasMusicPlayingBeforeHide;
    this.wasMusicPlayingBeforeHide = false;

    if (target === 'gameover' && this.gameOverMusic) {
      this.gameOverMusic.play().catch(() => { });
    } else if (target === 'bg' || this.musicStarted) {
      this.resumeBgMusic();
    }
  }





  toggleMute() {
    this.isMuted = !this.isMuted;
    try {
      localStorage.setItem('star_swarm_muted', String(this.isMuted));
    } catch (e) {
      // ignore
    }

    if (this.isMuted) {
      if (this.bgMusic) this.bgMusic.pause();
      if (this.gameOverMusic) this.gameOverMusic.pause();
      this.stopAllSfx();
    } else {
      const state = window.__GAME_STORE_STATE__?.();
      if (state?.gameOver) {
        this.playGameOverMusic();
      } else if (
        this.musicStarted &&
        !state?.levelTransition &&
        !state?.isSupplyDropOpen &&
        !state?.unlockedWeaponModal
      ) {
        this.resumeBgMusic();
      }
    }

    this.muteListeners.forEach((fn) => fn(this.isMuted));
    return this.isMuted;

  }

  play(key, customVolumeMul = 1) {
    if (this.isMuted) return;
    const cfg = SOUND_CONFIG[key];
    if (!cfg) return;

    const now = performance.now();
    if (cfg.throttle && now - (this.lastPlayedAt[key] || 0) < cfg.throttle) {
      return;
    }

    const isPriority = ['big_explosion', 'rocket_launch', 'airplane', 'base_hit', 'ui_click', 'tower_build'].includes(key);
    if (!isPriority && this.activeSfx.size >= MAX_CONCURRENT_SFX) {
      return;
    }

    this.lastPlayedAt[key] = now;

    if (key === 'napalm' || key === 'black_hole') {
      this.stopSfx(key);
    }

    try {
      const audio = new Audio(cfg.src);
      audio.volume = Math.max(0, Math.min(1, cfg.volume * customVolumeMul));

      if (cfg.pitchVar > 0 && audio.preservesPitch !== undefined) {
        audio.preservesPitch = false;
        const delta = (Math.random() * 2 - 1) * cfg.pitchVar;
        audio.playbackRate = +(1 + delta).toFixed(3);
      }

      this.activeSfx.add(audio);
      if (!this.sfxByKey.has(key)) {
        this.sfxByKey.set(key, new Set());
      }
      this.sfxByKey.get(key).add(audio);

      const cleanup = () => {
        this.activeSfx.delete(audio);
        this.sfxByKey.get(key)?.delete(audio);
      };

      audio.addEventListener('ended', cleanup, { once: true });
      audio.addEventListener('error', cleanup, { once: true });

      audio.play().catch(cleanup);
    } catch (e) {
      // ignore
    }
  }
}

export const soundManager = new SoundManager();
