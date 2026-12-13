// Warm, zero-dependency procedural lo-fi Rhodes & vinyl crackle synth using Web Audio API.
// Starts only on explicit user interaction (toggle button or clicking the studio speaker).

class LofiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private step = 0;
  private playing = false;

  // Cozy jazz-lo-fi progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj9
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 196.0, 246.94, 293.66], // Cmaj9
  ];

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(): void {
    if (this.playing) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.001;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain!.gain.cancelScheduledValues(now);
    this.masterGain!.gain.setTargetAtTime(0.18, now, 0.35);

    this.startVinylDust();
    this.playStep();
    this.timerId = window.setInterval(() => this.playStep(), 2400);
  }

  public stop(): void {
    if (!this.playing) return;
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.2);
    }
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
      } catch {
        // Ignore already stopped noise buffer
      }
      this.noiseNode.disconnect();
      this.noiseNode = null;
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

  private startVinylDust(): void {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Soft pink-ish hiss with rare tiny vinyl pops
      const base = (Math.random() * 2 - 1) * 0.015;
      const pop = Math.random() > 0.9994 ? (Math.random() * 2 - 1) * 0.18 : 0;
      data[i] = base + pop;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.8;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.14;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();
    this.noiseNode = source;
  }

  private playStep(): void {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const chord = this.chords[this.step % this.chords.length];
    const now = this.ctx.currentTime;

    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const oscWarm = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'triangle';
      oscWarm.type = 'sine';
      // Slight gentle tape pitch drift for warm lo-fi feel
      const drift = 1 + (Math.random() - 0.5) * 0.003;
      osc.frequency.value = freq * drift;
      oscWarm.frequency.value = freq * 2 * drift;

      filter.type = 'lowpass';
      filter.frequency.value = 920;

      const startAt = now + idx * 0.055;
      env.gain.setValueAtTime(0.0001, startAt);
      env.gain.linearRampToValueAtTime(0.11 / chord.length, startAt + 0.08);
      env.gain.exponentialRampToValueAtTime(0.001, startAt + 2.3);

      const warmGain = this.ctx.createGain();
      warmGain.gain.value = 0.18;

      osc.connect(filter);
      oscWarm.connect(warmGain);
      warmGain.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(startAt);
      oscWarm.start(startAt);
      osc.stop(startAt + 2.35);
      oscWarm.stop(startAt + 2.35);
    });

    this.step += 1;
  }
}

export const lofiAudio = new LofiAudioEngine();
