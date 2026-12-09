// 8-bit Funk Paulista Consciente (Tamborzão) chiptune synthesizer using Web Audio API
// Late-night São Paulo adega vibe: 130 BPM, 16 steps/bar, 4-bar minor progression (Dm -> Bb -> Gm -> A7)

const BPM = 130;
const STEPS_PER_BAR = 16;
const TOTAL_STEPS = STEPS_PER_BAR * 4; // 64 steps (4 bars)
const STEP_DURATION = 60 / BPM / 4; // 16th note (~0.1154s)

// Frequencies in Hz (D minor / D harmonic minor)
const NOTE = {
  // Sub-bass register (808 chiptune)
  G1: 49.0,
  A1: 55.0,
  Bb1: 58.27,
  D2: 73.42,

  // Chord / pad register
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  Cs3: 138.59,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  Cs4: 277.18,

  // Nocturnal arpeggio & JBL 8-bit lead register
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
};

interface ChordBar {
  rootBass: number;
  padNotes: number[];
  arpNotes: (number | null)[]; // 16 steps
  kickSteps: number[]; // Tamborzão kick steps within the bar
}

// 4-bar Funk Consciente progression: Dm -> Bb -> Gm -> A7
const PROGRESSION: ChordBar[] = [
  {
    // Bar 1: Dm7
    rootBass: NOTE.D2,
    padNotes: [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.C4],
    kickSteps: [0, 6, 10],
    arpNotes: [
      NOTE.D4, null, null, NOTE.F4,
      null, null, NOTE.A4, null,
      NOTE.C5, null, null, NOTE.A4,
      null, null, NOTE.F4, null,
    ],
  },
  {
    // Bar 2: Bbmaj7
    rootBass: NOTE.Bb1,
    padNotes: [NOTE.Bb2, NOTE.D3, NOTE.F3, NOTE.A3],
    kickSteps: [0, 6, 8],
    arpNotes: [
      NOTE.D4, null, null, NOTE.F4,
      null, null, NOTE.A4, null,
      NOTE.F4, null, null, NOTE.D4,
      null, null, NOTE.F4, null,
    ],
  },
  {
    // Bar 3: Gm7
    rootBass: NOTE.G1,
    padNotes: [NOTE.G2, NOTE.Bb2, NOTE.D3, NOTE.F3],
    kickSteps: [0, 6, 10],
    arpNotes: [
      NOTE.D4, null, null, NOTE.G4,
      null, null, NOTE.Bb4, null,
      NOTE.A4, null, null, NOTE.G4,
      null, null, NOTE.F4, null,
    ],
  },
  {
    // Bar 4: A7 (nocturnal turnaround back to Dm)
    rootBass: NOTE.A1,
    padNotes: [NOTE.A2, NOTE.Cs3, NOTE.E3, NOTE.G3],
    kickSteps: [0, 6, 8],
    arpNotes: [
      NOTE.E4, null, null, NOTE.G4,
      null, null, NOTE.E4, null,
      NOTE.Cs4, null, null, NOTE.E4,
      null, null, NOTE.G4, null,
    ],
  },
];

// Classic Brazilian Funk syncopated dry snare / high atabaque: steps 3, 11, 14
const SNARE_VELOCITIES: Record<number, number> = {
  3: 1.0,
  11: 0.96,
  14: 0.88,
};

// Swung 8-bit hi-hat on even steps (0, 2, 4, 6, 8, 10, 12, 14) with velocity variation
const HAT_VELOCITIES: Record<number, number> = {
  0: 0.5,
  2: 0.95,
  4: 0.45,
  6: 0.85,
  8: 0.55,
  10: 0.95,
  12: 0.45,
  14: 0.8,
};

interface LeadNote {
  freq: number;
  steps: number;
}

// JBL 8-Bit Upgrade: Memorable nocturnal Funk Consciente 8-bit square lead (64 steps)
const JBL_LEAD_PATTERN: (LeadNote | null)[] = [
  // Bar 1 (Dm)
  { freq: NOTE.A4, steps: 3 }, null, null, { freq: NOTE.F4, steps: 2 },
  null, null, { freq: NOTE.D4, steps: 2 }, null,
  { freq: NOTE.F4, steps: 2 }, null, { freq: NOTE.G4, steps: 2 }, null,
  { freq: NOTE.A4, steps: 3 }, null, null, null,

  // Bar 2 (Bb)
  { freq: NOTE.Bb4, steps: 3 }, null, null, { freq: NOTE.A4, steps: 2 },
  null, null, { freq: NOTE.F4, steps: 2 }, null,
  { freq: NOTE.D4, steps: 2 }, null, { freq: NOTE.F4, steps: 4 }, null,
  null, null, null, null,

  // Bar 3 (Gm)
  { freq: NOTE.G4, steps: 3 }, null, null, { freq: NOTE.Bb4, steps: 2 },
  null, null, { freq: NOTE.A4, steps: 2 }, null,
  { freq: NOTE.G4, steps: 2 }, null, { freq: NOTE.F4, steps: 2 }, null,
  { freq: NOTE.D4, steps: 3 }, null, null, null,

  // Bar 4 (A7)
  { freq: NOTE.E4, steps: 3 }, null, null, { freq: NOTE.G4, steps: 2 },
  null, null, { freq: NOTE.F4, steps: 2 }, null,
  { freq: NOTE.E4, steps: 2 }, null, { freq: NOTE.Cs4, steps: 2 }, null,
  { freq: NOTE.E4, steps: 3 }, null, null, null,
];

class Funk8BitSynth {
  private ctx: AudioContext | null = null;
  private mixBus: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private echoInput: GainNode | null = null;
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

      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Mix bus -> gentle compressor -> master volume -> destination
      this.mixBus = ctx.createGain();
      this.mixBus.gain.value = 1.0;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.mixBus.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);

      // Subtle dotted-8th nocturnal echo bus for arpeggio & JBL square lead
      this.echoInput = ctx.createGain();
      this.echoInput.gain.value = 1.0;

      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = STEP_DURATION * 3; // dotted 8th (~0.346s)

      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 2100;

      const echoFeedback = ctx.createGain();
      echoFeedback.gain.value = 0.28;

      const echoWet = ctx.createGain();
      echoWet.gain.value = 0.32;

      this.echoInput.connect(delay);
      delay.connect(echoFilter);
      echoFilter.connect(echoFeedback);
      echoFeedback.connect(delay);
      echoFilter.connect(echoWet);
      echoWet.connect(this.mixBus);

      // Pre-generate white noise buffer for dry snare/atabaque & 8-bit hi-hat
      const bufferSize = Math.floor(ctx.sampleRate * 0.2);
      this.noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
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
    this.currentStep = 0;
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
      this.currentStep = (this.currentStep + 1) % TOTAL_STEPS;
    }
  }

  private getBassStepLength(kickSteps: number[], kickIndex: number): number {
    const current = kickSteps[kickIndex];
    const next = kickIndex + 1 < kickSteps.length ? kickSteps[kickIndex + 1] : STEPS_PER_BAR;
    return Math.max(1.5, next - current - 0.35);
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.mixBus) return;

    const barIndex = Math.floor(step / STEPS_PER_BAR);
    const stepInBar = step % STEPS_PER_BAR;
    const bar = PROGRESSION[barIndex];

    // 1. Tamborzão Kick (140Hz -> 42Hz) + sustained 808 chiptune triangle sub-bass
    const kickIdx = bar.kickSteps.indexOf(stepInBar);
    if (kickIdx !== -1) {
      this.triggerKick(time, this.jblUpgraded ? 0.56 : 0.46);
      const bassSteps = this.getBassStepLength(bar.kickSteps, kickIdx);
      this.triggerSubBass(time, bar.rootBass, bassSteps * STEP_DURATION, this.jblUpgraded);
    }

    // 2. Syncopated Brazilian Funk dry snare / high atabaque (steps 3, 11, 14)
    const snareVel = SNARE_VELOCITIES[stepInBar];
    if (snareVel) {
      this.triggerAtabaqueSnare(time, snareVel * (this.jblUpgraded ? 0.3 : 0.26));
    }

    // 3. Swung 8-bit hi-hat on even steps
    const hatVel = HAT_VELOCITIES[stepInBar];
    if (hatVel) {
      this.triggerHat(time, hatVel * 0.075);
    }

    // 4. Base atmospheric nocturnal pad (bar downbeat)
    if (stepInBar === 0) {
      this.triggerNocturnalPad(time, bar.padNotes, STEPS_PER_BAR * STEP_DURATION * 0.94);
    }

    // 5. Base slow nocturnal minor arpeggio (gentle lo-fi triangle)
    const arpFreq = bar.arpNotes[stepInBar];
    if (arpFreq) {
      this.triggerNocturnalArp(time, arpFreq, this.jblUpgraded ? 0.055 : 0.075);
    }

    // 6. JBL 8-Bit Upgrade: Expressive 8-bit square melodic lead with subtle echo
    if (this.jblUpgraded) {
      const lead = JBL_LEAD_PATTERN[step];
      if (lead) {
        this.triggerJblLead(time, lead.freq, lead.steps * STEP_DURATION);
      }
    }
  }

  // 8-bit Tamborzão kick with fast pitch drop 140Hz -> 42Hz
  private triggerKick(time: number, gainPeak: number) {
    if (!this.ctx || !this.mixBus) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.085);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(gain);
    gain.connect(this.mixBus);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  // Dry snare / high atabaque: filtered white noise + short ~280Hz tonal pulse
  private triggerAtabaqueSnare(time: number, gainPeak: number) {
    if (!this.ctx || !this.mixBus || !this.noiseBuffer) return;

    // Filtered dry white noise snap
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 1.3;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(gainPeak * 0.72, time);
    nGain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.mixBus);
    noise.start(time);
    noise.stop(time + 0.075);

    // Short ~280Hz atabaque woody pulse
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(295, time);
    osc.frequency.exponentialRampToValueAtTime(255, time + 0.045);

    oGain.gain.setValueAtTime(gainPeak * 0.85, time);
    oGain.gain.exponentialRampToValueAtTime(0.001, time + 0.055);

    osc.connect(oGain);
    oGain.connect(this.mixBus);
    osc.start(time);
    osc.stop(time + 0.065);
  }

  // Ultra-short 8-bit high-pitched hi-hat
  private triggerHat(time: number, gainPeak: number) {
    if (!this.ctx || !this.mixBus || !this.noiseBuffer) return;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7800;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.028);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.mixBus);
    noise.start(time);
    noise.stop(time + 0.035);
  }

  // Sustained 808 chiptune sub-bass (triangle wave following minor chord progression)
  private triggerSubBass(time: number, freq: number, duration: number, boosted: boolean) {
    if (!this.ctx || !this.mixBus) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.value = boosted ? 340 : 240;

    const peak = boosted ? 0.42 : 0.31;
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.015);
    gain.gain.setValueAtTime(peak * 0.88, time + Math.max(0.04, duration * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.mixBus);
    osc.start(time);
    osc.stop(time + duration + 0.02);

    // JBL 8-Bit reinforcement: extra warm sine sub punch
    if (boosted) {
      const sub = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, time);

      sGain.gain.setValueAtTime(0.001, time);
      sGain.gain.linearRampToValueAtTime(0.24, time + 0.018);
      sGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      sub.connect(sGain);
      sGain.connect(this.mixBus);
      sub.start(time);
      sub.stop(time + duration + 0.02);
    }
  }

  // Soft lo-fi minor chord pad (sine waves with smooth nocturnal envelope)
  private triggerNocturnalPad(time: number, notes: number[], duration: number) {
    if (!this.ctx || !this.mixBus) return;

    const padGain = this.ctx.createGain();
    padGain.gain.setValueAtTime(0.0005, time);
    padGain.gain.linearRampToValueAtTime(0.048, time + 0.18);
    padGain.gain.setValueAtTime(0.04, time + duration * 0.72);
    padGain.gain.exponentialRampToValueAtTime(0.0005, time + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    filter.connect(padGain);
    padGain.connect(this.mixBus);

    for (const freq of notes) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.03);
    }
  }

  // Slow atmospheric nocturnal arpeggio (gentle filtered triangle + soft echo)
  private triggerNocturnalArp(time: number, freq: number, gainPeak: number) {
    if (!this.ctx || !this.mixBus || !this.echoInput) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.value = 1500;

    const dur = STEP_DURATION * 2.6;
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.mixBus);
    gain.connect(this.echoInput);

    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  // JBL 8-Bit Upgrade: Catchy 8-bit square melodic lead with moderate volume and light echo
  private triggerJblLead(time: number, freq: number, duration: number) {
    if (!this.ctx || !this.mixBus || !this.echoInput) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);

    // Soften raw square harmonics slightly so it stays pleasant in chiptune style
    filter.type = 'lowpass';
    filter.frequency.value = 2200;

    const releaseTime = Math.max(0.08, duration * 0.92);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.072, time + 0.01);
    gain.gain.setValueAtTime(0.056, time + releaseTime * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.001, time + releaseTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.mixBus);
    gain.connect(this.echoInput);

    osc.start(time);
    osc.stop(time + releaseTime + 0.02);
  }
}

export const funkSynth = new Funk8BitSynth();
