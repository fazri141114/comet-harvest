// Comet Harvest — all sound is synthesised with WebAudio, so the game ships
// no audio files and never touches the network. Every effect is one short
// oscillator sweep; nothing here runs before the player's first gesture.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  /** Create the audio context on the first user gesture. Safe to call anytime. */
  ensure() {
    if (this.ctx) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /** One short tone: frequency glides from `from` to `to` over `seconds`. */
  tone(from, to, seconds, volume, type = 'sine') {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + seconds);
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.02);
    } catch {
      // Sound is garnish: a failed beep never stops the game.
    }
  }

  catchShard(combo) {
    this.tone(520 + combo * 60, 920 + combo * 60, 0.12, 0.16, 'sine');
  }

  catchComet() {
    this.tone(660, 1320, 0.28, 0.2, 'triangle');
    this.tone(990, 1980, 0.28, 0.1, 'sine');
  }

  hitRock() {
    this.tone(180, 55, 0.3, 0.28, 'sawtooth');
  }

  dash() {
    this.tone(300, 900, 0.16, 0.12, 'square');
  }

  waveUp() {
    this.tone(440, 440, 0.09, 0.14, 'triangle');
    setTimeout(() => this.tone(587, 587, 0.09, 0.14, 'triangle'), 90);
    setTimeout(() => this.tone(880, 880, 0.16, 0.14, 'triangle'), 180);
  }

  gameOver() {
    this.tone(392, 392, 0.18, 0.18, 'triangle');
    setTimeout(() => this.tone(311, 311, 0.18, 0.18, 'triangle'), 180);
    setTimeout(() => this.tone(233, 110, 0.5, 0.18, 'triangle'), 360);
  }
}
