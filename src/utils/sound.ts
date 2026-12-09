// Synthesized retro 8-bit Web Audio sound effects with global mute support

class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  private playNoise(duration: number, volume = 0.06, highpass = 800) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
  }

  click() {
    this.playTone(520, 0.05, 'square', 0.05, 680);
  }

  scrub() {
    this.playNoise(0.07, 0.05, 1600);
    this.playTone(340 + Math.random() * 120, 0.05, 'triangle', 0.04, 520);
  }

  poke() {
    this.playTone(900, 0.04, 'triangle', 0.06, 420);
  }

  water(level: number) {
    this.playTone(220 + level * 4, 0.06, 'sine', 0.05, 260 + level * 4);
  }

  sizzle() {
    this.playNoise(0.18, 0.07, 2200);
  }

  snap() {
    this.playTone(320, 0.045, 'triangle', 0.08, 640);
    this.playTone(760, 0.07, 'square', 0.05, 980, 0.035);
  }

  chop() {
    this.playNoise(0.05, 0.08, 900);
    this.playTone(220, 0.06, 'square', 0.05, 110);
  }

  macerate() {
    this.playTone(170, 0.07, 'triangle', 0.07, 90);
    this.playNoise(0.04, 0.04, 1200);
  }

  ice() {
    this.playTone(1200, 0.05, 'sine', 0.05, 1600);
    this.playTone(1500, 0.05, 'sine', 0.04, 1100, 0.04);
  }

  pour() {
    this.playNoise(0.14, 0.05, 1000);
    this.playTone(300, 0.14, 'sine', 0.04, 480);
  }

  shake() {
    this.playNoise(0.08, 0.07, 2000);
    this.playTone(800, 0.05, 'triangle', 0.04, 1100);
  }

  stir() {
    this.playTone(620, 0.06, 'sine', 0.04, 780);
  }

  can() {
    this.playNoise(0.12, 0.08, 3000);
    this.playTone(950, 0.06, 'square', 0.05, 1250);
  }

  bell() {
    this.playTone(880, 0.12, 'triangle', 0.08);
    this.playTone(1320, 0.22, 'triangle', 0.08, undefined, 0.08);
  }

  cash() {
    this.playTone(784, 0.08, 'square', 0.06, undefined, 0);
    this.playTone(1046, 0.08, 'square', 0.06, undefined, 0.07);
    this.playTone(1318, 0.18, 'square', 0.07, undefined, 0.14);
  }

  error() {
    this.playTone(220, 0.14, 'sawtooth', 0.07, 150, 0);
    this.playTone(150, 0.2, 'sawtooth', 0.07, 110, 0.12);
  }

  playByName(name: 'click' | 'chop' | 'macerate' | 'ice' | 'pour' | 'shake' | 'stir' | 'can') {
    this[name]();
  }
}

export const sound = new SoundManager();
