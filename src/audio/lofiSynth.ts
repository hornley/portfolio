// Cozy procedural Lo-Fi Chillhop beat engine built with Web Audio API.
// 78 BPM swung boom-bap drums, warm dusty Rhodes chords, mellow bassline,
// sparse pentatonic top-line into warm tape delay, and subtle vinyl crackle.

interface BarHarmony {
  bassRoot: number;
  bassFifth: number;
  chord: number[];
  turnaroundChord?: number[];
  turnaroundBass?: number;
}

// 4-bar nostalgic chillhop progression in C major / A minor (Fmaj9 -> Em7 -> Dm9 -> Cmaj9 / G13)
const BARS: BarHarmony[] = [
  {
    bassRoot: 87.31, // F2
    bassFifth: 130.81, // C3
    chord: [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
  },
  {
    bassRoot: 82.41, // E2
    bassFifth: 123.47, // B2
    chord: [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
  },
  {
    bassRoot: 73.42, // D2
    bassFifth: 110.0, // A2
    chord: [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
  },
  {
    bassRoot: 65.41, // C2
    bassFifth: 98.0, // G2
    chord: [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
    turnaroundBass: 98.0, // G2
    turnaroundChord: [174.61, 220.0, 246.94, 293.66], // G13sus vibe
  },
];

// Two alternating gentle top-line phrases (step index within 64-step 4-bar loop -> Hz)
const MELODY_A: Record<number, number> = {
  2: 523.25, // C5
  6: 587.33, // D5
  10: 659.25, // E5
  14: 587.33, // D5
  18: 493.88, // B4
  24: 440.0, // A4
  30: 392.0, // G4
  34: 440.0, // A4
  38: 523.25, // C5
  44: 659.25, // E5
  50: 587.33, // D5
  54: 523.25, // C5
  58: 493.88, // B4
};

const MELODY_B: Record<number, number> = {
  0: 659.25, // E5
  6: 783.99, // G5
  10: 659.25, // E5
  14: 587.33, // D5
  20: 523.25, // C5
  26: 493.88, // B4
  34: 523.25, // C5
  40: 587.33, // D5
  46: 523.25, // C5
  50: 440.0, // A4
  56: 392.0, // G4
  60: 493.88, // B4
};

class LofiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private busInput: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private vinylNode: AudioBufferSourceNode | null = null;
  private vinylGain: GainNode | null = null;

  private schedulerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private cycleCount = 0;
  private playing = false;
  private volume = 0.65;

  private readonly bpm = 78;
  private readonly sixteenthDur = 60 / this.bpm / 4; // ~0.1923s

  public isPlaying(): boolean {
    return this.playing;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.masterGain && this.playing) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.68,
        this.ctx.currentTime,
        0.04,
      );
    }
  }

  public start(): void {
    if (this.playing) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.buildMasterChain();
      this.noiseBuffer = this.createNoiseBuffer(3);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain!.gain.cancelScheduledValues(now);
    this.masterGain!.gain.setValueAtTime(Math.max(0.0001, this.masterGain!.gain.value), now);
    this.masterGain!.gain.setTargetAtTime(this.volume * 0.68, now, 0.25);

    this.startVinylCrackle();

    this.currentStep = 0;
    this.nextStepTime = now + 0.08;
    this.schedulerId = window.setInterval(() => this.schedulerTick(), 35);
  }

  public stop(): void {
    if (!this.playing) return;
    this.playing = false;

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
    }

    if (this.vinylNode) {
      try {
        this.vinylNode.stop();
      } catch {
        // Ignore already stopped source
      }
      this.vinylNode.disconnect();
      this.vinylNode = null;
    }
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
    } else {
      this.start();
    }
    return this.playing;
  }

  private buildMasterChain(): void {
    const ctx = this.ctx!;

    this.busInput = ctx.createGain();
    this.busInput.gain.value = 1.0;

    // Warm tape lowpass shelf
    const tapeFilter = ctx.createBiquadFilter();
    tapeFilter.type = 'lowpass';
    tapeFilter.frequency.value = 4200;
    tapeFilter.Q.value = 0.6;

    // Gentle glue compressor so drums & Rhodes blend smoothly without clipping
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.015;
    comp.release.value = 0.22;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    this.busInput.connect(tapeFilter);
    tapeFilter.connect(comp);
    comp.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Cozy warm dotted-8th tape echo send for Rhodes & melody
    this.delaySend = ctx.createGain();
    this.delaySend.gain.value = 0.34;

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = this.sixteenthDur * 3; // Dotted 8th (~0.577s)

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1450;

    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;

    this.delaySend.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(tapeFilter);
  }

  private createNoiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private startVinylCrackle(): void {
    if (!this.ctx || !this.busInput) return;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let last = 0;
    for (let i = 0; i < len; i++) {
      // Soft pink-ish warm room floor + occasional tiny dusty vinyl crackles
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      const crackle =
        Math.random() > 0.9992 ? (Math.random() * 2 - 1) * 0.42 : 0;
      data[i] = last * 0.25 + crackle;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 750;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4600;

    this.vinylGain = ctx.createGain();
    this.vinylGain.gain.value = 0.1;

    src.connect(hp);
    hp.connect(lp);
    lp.connect(this.vinylGain);
    this.vinylGain.connect(this.busInput);
    src.start();
    this.vinylNode = src;
  }

  private schedulerTick(): void {
    if (!this.ctx || !this.playing) return;
    const lookahead = 0.14;

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      const stepInLoop = this.currentStep % 64;
      const isOddSixteenth = stepInLoop % 2 === 1;
      const swingOffset = isOddSixteenth ? 0.024 : 0;

      this.scheduleStep(stepInLoop, this.nextStepTime + swingOffset);

      this.nextStepTime += this.sixteenthDur;
      this.currentStep += 1;
      if (this.currentStep % 64 === 0) {
        this.cycleCount += 1;
      }
    }
  }

  private scheduleStep(stepInLoop: number, time: number): void {
    const barIdx = Math.floor(stepInLoop / 16);
    const step = stepInLoop % 16;
    const bar = BARS[barIdx];

    // 1. Dusty Rhodes Chords (beat 1 + relaxed syncopated chord on step 10)
    if (step === 0) {
      this.playRhodesChord(bar.chord, time, 2.35, 0.3);
    } else if (step === 10) {
      const chord = bar.turnaroundChord ?? bar.chord;
      this.playRhodesChord(chord, time, 1.35, 0.18);
    }

    // 2. Warm Mellow Bassline
    if (step === 0) {
      this.playBass(bar.bassRoot, time, 1.05, 0.42);
    } else if (step === 7) {
      this.playBass(bar.bassRoot, time, 0.5, 0.28);
    } else if (step === 10) {
      const bassNote = bar.turnaroundBass ?? bar.bassFifth;
      this.playBass(bassNote, time, 0.85, 0.32);
    }

    // 3. Lazy Boom-Bap Kick Drum
    if (step === 0 || step === 7 || step === 10) {
      const vel = step === 0 ? 0.82 : step === 10 ? 0.68 : 0.48;
      this.playKick(time, vel);
    }
    if (barIdx === 3 && step === 14) {
      this.playKick(time, 0.42);
    }

    // 4. Warm Dusty Snare / Rimshot on beats 2 & 4 (+ soft ghost note)
    if (step === 4 || step === 12) {
      this.playSnare(time, 0.48);
    } else if (step === 15 && barIdx % 2 === 1) {
      this.playSnare(time, 0.16);
    }

    // 5. Shuffled Soft Hi-Hats on 8th notes
    if (step % 2 === 0) {
      const open = step === 14 && barIdx % 2 === 1;
      const accent = step % 4 === 0 ? 0.22 : 0.13;
      this.playHiHat(time, accent, open);
    }

    // 6. Sparse Cozy Electric-Piano Bell Melody (alternates Phrase A / Phrase B)
    const melodyMap = this.cycleCount % 2 === 0 ? MELODY_A : MELODY_B;
    const melNote = melodyMap[stepInLoop];
    if (melNote) {
      this.playMelodyNote(melNote, time, 0.95, 0.22);
    }
  }

  private playRhodesChord(
    freqs: number[],
    time: number,
    duration: number,
    velocity: number,
  ): void {
    const ctx = this.ctx!;
    const perNoteGain = velocity / freqs.length;

    freqs.forEach((freq, idx) => {
      const start = time + idx * 0.022; // Gentle natural hand strum

      // Subtle warm tape pitch drift
      const detune = (Math.random() - 0.5) * 6;

      const bodyOsc = ctx.createOscillator();
      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(freq, start);
      bodyOsc.detune.setValueAtTime(detune, start);

      const warmOsc = ctx.createOscillator();
      warmOsc.type = 'triangle';
      warmOsc.frequency.setValueAtTime(freq, start);
      warmOsc.detune.setValueAtTime(detune + 4, start);

      // Soft Rhodes bell tine attack
      const tineOsc = ctx.createOscillator();
      tineOsc.type = 'sine';
      tineOsc.frequency.setValueAtTime(freq * 3, start);

      const warmGain = ctx.createGain();
      warmGain.gain.value = 0.28;

      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(0.0001, start);
      tineGain.gain.linearRampToValueAtTime(0.16, start + 0.01);
      tineGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, start);
      filter.frequency.exponentialRampToValueAtTime(760, start + duration);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(perNoteGain, start + 0.032);
      env.gain.exponentialRampToValueAtTime(perNoteGain * 0.45, start + duration * 0.5);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      bodyOsc.connect(filter);
      warmOsc.connect(warmGain);
      warmGain.connect(filter);
      tineOsc.connect(tineGain);
      tineGain.connect(filter);

      filter.connect(env);
      env.connect(this.busInput!);
      env.connect(this.delaySend!);

      bodyOsc.start(start);
      warmOsc.start(start);
      tineOsc.start(start);

      const stopAt = start + duration + 0.05;
      bodyOsc.stop(stopAt);
      warmOsc.stop(stopAt);
      tineOsc.stop(stopAt);
    });
  }

  private playBass(
    freq: number,
    time: number,
    duration: number,
    velocity: number,
  ): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.025);
    env.gain.exponentialRampToValueAtTime(velocity * 0.55, time + duration * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.65;

    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(this.busInput!);

    osc.start(time);
    sub.start(time);
    osc.stop(time + duration + 0.04);
    sub.stop(time + duration + 0.04);
  }

  private playKick(time: number, velocity: number): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.11);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.busInput!);

    osc.start(time);
    osc.stop(time + 0.26);
  }

  private playSnare(time: number, velocity: number): void {
    const ctx = this.ctx!;
    if (!this.noiseBuffer) return;

    // Dusty filtered snare brush
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 0.9;

    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.0001, time);
    nEnv.gain.linearRampToValueAtTime(velocity * 0.72, time + 0.005);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    noise.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(this.busInput!);

    // Warm wooden snare body thump
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, time);
    body.frequency.exponentialRampToValueAtTime(125, time + 0.06);

    const bEnv = ctx.createGain();
    bEnv.gain.setValueAtTime(0.0001, time);
    bEnv.gain.linearRampToValueAtTime(velocity * 0.42, time + 0.004);
    bEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);

    body.connect(bEnv);
    bEnv.connect(this.busInput!);

    noise.start(time, Math.random() * 1.5, 0.16);
    body.start(time);
    body.stop(time + 0.1);
  }

  private playHiHat(time: number, velocity: number, open: boolean): void {
    const ctx = this.ctx!;
    if (!this.noiseBuffer) return;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6200;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 10500;

    const decay = open ? 0.19 : 0.055;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    noise.connect(hp);
    hp.connect(lp);
    lp.connect(env);
    env.connect(this.busInput!);

    noise.start(time, Math.random() * 1.8, decay + 0.02);
  }

  private playMelodyNote(
    freq: number,
    time: number,
    duration: number,
    velocity: number,
  ): void {
    const ctx = this.ctx!;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 5, time);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.14, time);
    overGain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2100;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(env);

    env.connect(this.busInput!);
    env.connect(this.delaySend!);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + duration + 0.05);
    overtone.stop(time + duration + 0.05);
  }
}

export const lofiAudio = new LofiAudioEngine();
