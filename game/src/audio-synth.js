// All sound is synthesised with WebAudio: engine hum, per-season ring chimes,
// crash thud and win fanfare. No audio files, no network.
export class FlightAudio {
  constructor() { this.ctx = null; this.muted = false; this.engine = null; }
  ensure() {
    if (this.ctx || typeof AudioContext === 'undefined') return;
    this.ctx = new AudioContext();
    const osc = this.ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 72;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0;
    osc.connect(filter).connect(this.engineGain).connect(this.ctx.destination);
    osc.start(); this.engine = osc;
  }
  setEngine(throttle, flying) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.engine.frequency.setTargetAtTime(58 + throttle * 95, t, 0.1);
    this.engineGain.gain.setTargetAtTime(this.muted || !flying ? 0 : 0.035 + throttle * 0.05, t, 0.1);
  }
  tone(freq, dur, type = 'sine', gain = 0.16, when = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.ctx.destination); osc.start(t); osc.stop(t + dur);
  }
  ringChime(seasonIndex, combo) {
    const base = [523.25, 587.33, 440, 659.25][seasonIndex] * (1 + Math.min(combo, 8) * 0.03);
    [1, 1.25, 1.5, 2].forEach((m, i) => this.tone(base * m, 0.55, 'triangle', 0.15, i * 0.07));
  }
  miss() { this.tone(196, 0.35, 'square', 0.07); }
  crash() { this.tone(64, 0.7, 'sawtooth', 0.28); this.tone(48, 0.9, 'triangle', 0.24, 0.05); }
  fanfare() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.7, 'triangle', 0.17, i * 0.13)); }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
