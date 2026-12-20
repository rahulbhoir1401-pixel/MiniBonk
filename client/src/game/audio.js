// Procedural Web Audio API SFX + preloaded local meme MP3 effects:
// - Damage taken: /audio/dry-fart.mp3 (with 1.25s cooldown)
// - Game Over:    /audio/cat-laugh-meme-1.mp3 (stops hurt SFX first)

const HURT_COOLDOWN_MS = 1250;

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastHurtAt = 0;

    // Preloaded HTMLAudioElement clips (created lazily in browser environments)
    this.hurtClip = null;
    this.deathClip = null;
    if (typeof Audio !== 'undefined') {
      this.hurtClip = this._createPreloadedClip('/audio/dry-fart.mp3', 0.9);
      this.deathClip = this._createPreloadedClip('/audio/cat-laugh-meme-1.mp3', 0.95);
    }
  }

  _createPreloadedClip(src, volume) {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = volume;
    audio.load();
    return audio;
  }

  _stopClip(clip) {
    if (!clip) return;
    try {
      clip.pause();
      clip.currentTime = 0;
    } catch {
      // Ignore reset errors if media isn't ready yet
    }
  }

  _playClip(clip, onFail) {
    if (!clip || this.muted) return;
    try {
      clip.currentTime = 0;
      const playPromise = clip.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          onFail?.();
        });
      }
    } catch {
      onFail?.();
    }
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this._stopClip(this.hurtClip);
      this._stopClip(this.deathClip);
    }
  }

  isMuted() {
    return this.muted;
  }

  _playTone({ type = 'sine', freqStart, freqEnd, duration, gain = 0.12, startDelay = 0 }) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + startDelay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playZap() {
    this._playTone({ type: 'triangle', freqStart: 560, freqEnd: 260, duration: 0.08, gain: 0.055 });
  }

  playBonk(isCrit = false) {
    this._playTone({
      type: isCrit ? 'square' : 'sine',
      freqStart: isCrit ? 340 : 220,
      freqEnd: isCrit ? 95 : 80,
      duration: isCrit ? 0.13 : 0.09,
      gain: isCrit ? 0.11 : 0.08,
    });
  }

  playHurt() {
    if (this.muted) return;
    const now = performance.now();
    if (now - this.lastHurtAt < HURT_COOLDOWN_MS) return;
    this.lastHurtAt = now;

    this._playClip(this.hurtClip, () => {
      this._playTone({ type: 'sawtooth', freqStart: 190, freqEnd: 65, duration: 0.2, gain: 0.12 });
    });
  }

  playDash() {
    this._playTone({ type: 'triangle', freqStart: 280, freqEnd: 640, duration: 0.13, gain: 0.09 });
  }

  playPickup() {
    this._playTone({ type: 'sine', freqStart: 660, freqEnd: 990, duration: 0.07, gain: 0.05 });
  }

  playPowerUp() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this._playTone({
        type: 'triangle',
        freqStart: n,
        freqEnd: n * 1.03,
        duration: 0.16,
        gain: 0.11,
        startDelay: idx * 0.055,
      });
    });
  }

  playShockwave() {
    this._playTone({ type: 'sine', freqStart: 160, freqEnd: 48, duration: 0.28, gain: 0.13 });
  }

  playBossSpawn() {
    const notes = [140, 110, 92];
    notes.forEach((n, idx) => {
      this._playTone({
        type: 'sawtooth',
        freqStart: n,
        freqEnd: n * 0.72,
        duration: 0.28,
        gain: 0.09,
        startDelay: idx * 0.12,
      });
    });
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone({
        type: 'triangle',
        freqStart: n,
        freqEnd: n * 1.02,
        duration: 0.16,
        gain: 0.1,
        startDelay: idx * 0.065,
      });
    });
  }

  playGameOverJingle() {
    const notes = [330, 293.66, 246.94, 185];
    notes.forEach((n, idx) => {
      this._playTone({
        type: 'sawtooth',
        freqStart: n,
        freqEnd: n * 0.88,
        duration: 0.22,
        gain: 0.08,
        startDelay: idx * 0.09,
      });
    });
  }

  playGameOver() {
    // Always stop any currently playing hurt sound before the death clip
    this._stopClip(this.hurtClip);
    if (this.muted) return;

    this._playClip(this.deathClip, () => {
      this.playGameOverJingle();
    });
  }
}

export const sound = new SoundEngine();
