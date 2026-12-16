// Pure synthesized WebAudio sound engine — zero external files.
// Starts cleanly on first user gesture and respects mute toggle.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientGain = null;
    this.ambientRunning = false;
    this.railTimer = null;
    this.muted = false;
  }

  ensureStarted() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);
      this.startAmbientPad();
      return true;
    } catch {
      return false;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  startAmbientPad() {
    if (this.ambientRunning || !this.ctx || !this.master) return;
    this.ambientRunning = true;

    const now = this.ctx.currentTime;
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.055;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.connect(this.ambientGain);
    this.ambientGain.connect(this.master);

    // Warm D-major-9 cozy midnight drone (D2, A2, F#3, E3)
    const freqs = [73.42, 110.0, 185.0, 164.81];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      gain.gain.value = idx < 2 ? 0.34 : 0.14;

      // Gentle slow LFO breathing
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.09 + idx * 0.03;
      lfoGain.gain.value = 0.05;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      lfo.start(now);
    });

    // Subtle rhythmic distant rail click-clack pulse
    this.scheduleRailClick();
  }

  scheduleRailClick() {
    if (!this.ctx || !this.ambientGain) return;
    const pulse = () => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
      const now = this.ctx.currentTime;
      const offsets = [0, 0.16, 0.56, 0.72];
      offsets.forEach((dt, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 92 : 76, now + dt);
        osc.frequency.exponentialRampToValueAtTime(38, now + dt + 0.06);
        g.gain.setValueAtTime(0.0001, now + dt);
        g.gain.linearRampToValueAtTime(0.04, now + dt + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.07);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + dt);
        osc.stop(now + dt + 0.08);
      });
    };
    this.railTimer = window.setInterval(pulse, 1850);
  }

  playFindChime(combo = 1) {
    if (!this.ensureStarted() || this.muted) return;
    const now = this.ctx.currentTime;
    const semitoneShift = Math.min(3, Math.max(0, combo - 1)) * 2;
    const root = 523.25 * Math.pow(2, semitoneShift / 12); // C5 climbing with combo
    const notes = [root, root * 1.25, root * 1.5];

    notes.forEach((freq, i) => {
      const start = now + i * 0.065;
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      harm.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.22 - i * 0.03, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

      const harmGain = this.ctx.createGain();
      harmGain.gain.value = 0.25;

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.master);

      osc.start(start);
      harm.start(start);
      osc.stop(start + 0.45);
      harm.stop(start + 0.45);
    });
  }

  playWrongThud() {
    if (!this.ensureStarted() || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(148, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playHintShimmer() {
    if (!this.ensureStarted() || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66]; // D5 F#5 A5 D6
    notes.forEach((freq, i) => {
      const start = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  playLevelComplete() {
    if (!this.ensureStarted() || this.muted) return;
    const now = this.ctx.currentTime;
    const arpeggio = [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51];
    arpeggio.forEach((freq, i) => {
      const start = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  }
}
