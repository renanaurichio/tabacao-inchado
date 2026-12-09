// 8-bit Funk Paulista (Tamborzão / Mandelão) chiptune loop synthesizer using Web Audio API

const BPM = 130;
const STEP_DURATION = 60 / BPM / 4; // 16th note (~0.115s)

// Frequencies in Hz for E minor / Phrygian funk riff
const NOTE = {
  E1: 41.2,
  G1: 49.0,
  A1: 55.0,
  B1: 61.74,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  E3: 164.81,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
};

// 32-step (2 bars) patterns
// Tamborzão / Mandelão kick pattern (classic SP funk syncopation: 1, 4, 7, 9, 12, 15)
const KICK_PATTERN = [
  1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0,
  1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0,
];

// Snappy 8-bit snare / clap
const SNARE_PATTERN = [
  0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1,
  0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0,
];

// Crisp hi-hat
const HAT_PATTERN = [
  1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0,
  1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0,
];

// Base chiptune bassline (E2 Phrygian groove)
const BASS_PATTERN: (number | null)[] = [
  NOTE.E2, null, null, NOTE.E2, null, null, NOTE.G2, null,
  NOTE.E2, null, null, NOTE.F2, null, null, NOTE.E2, null,
  NOTE.E2, null, null, NOTE.G2, null, null, NOTE.A2, null,
  NOTE.Bb2, null, NOTE.A2, null, NOTE.G2, null, NOTE.F2, null,
];

// JBL 8-Bit Upgrade: Extra catchy square-wave lead melody
const JBL_LEAD_PATTERN: (number | null)[] = [
  NOTE.E4, null, NOTE.G4, null, null, NOTE.E4, NOTE.F4, null,
  NOTE.E4, null, NOTE.B3, null, NOTE.E4, null, null, null,
  NOTE.E4, null, NOTE.G4, null, NOTE.A4, null, NOTE.G4, null,
  NOTE.F4, null, NOTE.E4, null, NOTE.D4, null, NOTE.B3, null,
];

// JBL 8-Bit Upgrade: Extra mandelão cowbell / rimshot accent
const JBL_BELL_PATTERN = [
  0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0,
  0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1,
];

class Funk8BitSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;

  public isPlaying = false;
  public volume = 0.35;
  public jblUpgraded = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      // Pre-generate white noise buffer for snare & hi-hat
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.2);
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public setJblUpgraded(upgraded: boolean) {
    this.jblUpgraded = upgraded;
  }

  public start() {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPlaying = true;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.timerId = window.setInterval(() => this.scheduler(), 25);
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private scheduler() {
    if (!this.ctx || !this.isPlaying) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.nextNoteTime += STEP_DURATION;
      this.currentStep = (this.currentStep + 1) % 32;
    }
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.masterGain) return;

    if (KICK_PATTERN[step]) {
      this.triggerKick(time, this.jblUpgraded ? 0.55 : 0.42);
    }
    if (SNARE_PATTERN[step]) {
      this.triggerSnare(time, 0.24);
    }
    if (HAT_PATTERN[step]) {
      this.triggerHat(time, 0.09);
    }
    const bassFreq = BASS_PATTERN[step];
    if (bassFreq) {
      this.triggerBass(time, bassFreq, this.jblUpgraded);
    }

    // Extra JBL 8-Bit layer!
    if (this.jblUpgraded) {
      const leadFreq = JBL_LEAD_PATTERN[step];
      if (leadFreq) {
        this.triggerLead(time, leadFreq);
      }
      if (JBL_BELL_PATTERN[step]) {
        this.triggerCowbell(time);
      }
    }
  }

  private triggerKick(time: number, gainPeak: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(gainPeak, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  private triggerSnare(time: number, gainPeak: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    // Noise snap
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(gainPeak, time);
    nGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.1);

    // 8-bit body pop
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(240, time);
    osc.frequency.exponentialRampToValueAtTime(110, time + 0.06);
    oGain.gain.setValueAtTime(gainPeak * 0.45, time);
    oGain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.08);
  }

  private triggerHat(time: number, gainPeak: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6500;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.04);
  }

  private triggerBass(time: number, freq: number, boosted: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = boosted ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = boosted ? 420 : 280;

    gain.gain.setValueAtTime(boosted ? 0.24 : 0.22, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + STEP_DURATION * 1.8);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + STEP_DURATION * 1.9);

    // Extra sub-octave thump when JBL is upgraded
    if (boosted) {
      const sub = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq / 2, time);
      sGain.gain.setValueAtTime(0.22, time);
      sGain.gain.exponentialRampToValueAtTime(0.001, time + STEP_DURATION * 1.7);
      sub.connect(sGain);
      sGain.connect(this.masterGain);
      sub.start(time);
      sub.stop(time + STEP_DURATION * 1.8);
    }
  }

  private triggerLead(time: number, freq: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);
    // Subtle chiptune pitch glide
    osc.frequency.setValueAtTime(freq * 1.01, time + 0.04);

    gain.gain.setValueAtTime(0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + STEP_DURATION * 1.5);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + STEP_DURATION * 1.6);
  }

  private triggerCowbell(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(587, time);
    gain.gain.setValueAtTime(0.055, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.06);
  }
}

export const funkSynth = new Funk8BitSynth();
