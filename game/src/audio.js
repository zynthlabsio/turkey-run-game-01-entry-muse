// Gobble Dash — all sound is synthesized with WebAudio. No audio files,
// no network: every gobble, boing and fanfare is built from oscillators.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.22;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 1, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol = 0.5, when = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  // The turkey's signature: two quick low gobbles.
  gobble() {
    this.tone(320, 0.09, 'sawtooth', 0.5, 0, 180);
    this.tone(280, 0.12, 'sawtooth', 0.5, 0.1, 150);
  }

  jump() { this.tone(300, 0.18, 'sine', 0.7, 0, 640); }
  slide() { this.noise(0.22, 0.35, 0, 900); }
  corn() { this.tone(880, 0.09, 'triangle', 0.8); this.tone(1318, 0.14, 'triangle', 0.7, 0.07); }
  hurt() { this.noise(0.25, 0.8, 0, 700); this.tone(160, 0.3, 'sawtooth', 0.7, 0, 70); }
  feather() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.7, i * 0.07)); }
  spotted() { this.tone(196, 0.16, 'square', 0.5, 0, 392); this.tone(392, 0.2, 'square', 0.5, 0.14, 196); }
  caught() {
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.6, i * 0.22));
    this.noise(0.5, 0.5, 0.8, 500);
  }
  escaped() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.7, i * 0.13));
    this.tone(1568, 0.6, 'sine', 0.5, 0.65);
  }
  click() { this.tone(660, 0.06, 'square', 0.4); }
  stageClear() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.6, i * 0.09)); }
}
