/**
 * BoutiqueAudioEngine
 * Procedural Web Audio API soundscape inspired by a cozy Parisian Cat Café / Lo-Fi Lounge.
 * Zero external audio file dependencies — instant start, studio reverb, and realistic 26Hz feline purr.
 */

class BoutiqueAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private isPlaying = false;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private volume = 0.42;
  private listeners = new Set<(playing: boolean) => void>();

  // Lush jazz-lounge chord progression (Cmaj9 -> Am9 -> Dm9 -> G13) in Hz
  private readonly chords: number[][] = [
    [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
    [110.0, 164.81, 196.0, 246.94, 261.63], // Am9
    [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
    [98.0, 174.61, 220.0, 246.94, 329.63], // G13
  ];

  // Delicate celesta / kalimba upper melody notes
  private readonly melodyScale = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];

  public subscribe(cb: (playing: boolean) => void) {
    this.listeners.add(cb);
    cb(this.isPlaying);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private emit() {
    this.listeners.forEach((cb) => cb(this.isPlaying));
  }

  public getIsPlaying() {
    return this.isPlaying;
  }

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

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0001;

      // Soft studio impulse response reverb
      this.reverbNode = this.createReverb(this.ctx, 2.4, 2.2);
      const reverbMix = this.ctx.createGain();
      reverbMix.gain.value = 0.38;

      const dryMix = this.ctx.createGain();
      dryMix.gain.value = 0.72;

      this.musicGain.connect(dryMix);
      dryMix.connect(this.masterGain);

      this.musicGain.connect(this.reverbNode);
      this.reverbNode.connect(reverbMix);
      reverbMix.connect(this.masterGain);
    }
    return this.ctx;
  }

  private createReverb(ctx: AudioContext, duration: number, decay: number): ConvolverNode {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  public async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return false;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (ctx.state !== 'running') {
        return false;
      }
    } catch {
      return false;
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.emit();

    const now = ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(Math.max(0.0001, this.musicGain.gain.value), now);
    this.musicGain.gain.linearRampToValueAtTime(0.95, now + 1.6);

    // Play immediately and schedule gentle 8-beat lounge loop
    this.triggerMusicStep();
    this.stepTimer = window.setInterval(() => {
      this.triggerMusicStep();
    }, 680);

    return true;
  }

  public stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    this.emit();

    if (this.stepTimer !== null) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }

    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
      this.musicGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  }

  public async toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      await this.start();
    }
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  private triggerMusicStep() {
    if (!this.ctx || !this.musicGain || !this.isPlaying) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const bar = Math.floor(this.stepIndex / 8) % this.chords.length;
    const beatInBar = this.stepIndex % 8;
    const chord = this.chords[bar];

    // On beat 0: Play warm electric Rhodes pad chord + soft bass
    if (beatInBar === 0) {
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc2.type = 'triangle';
        osc.frequency.value = freq;
        osc2.frequency.value = freq * 2.002; // gentle bell shimmer

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(620, now + 4.8);

        const noteStart = now + idx * 0.055; // delicate strummed Rhodes feel
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.068, noteStart + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0008, noteStart + 5.2);

        const g2 = ctx.createGain();
        g2.gain.value = 0.16;

        osc.connect(filter);
        osc2.connect(g2);
        g2.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain!);

        osc.start(noteStart);
        osc2.start(noteStart);
        osc.stop(noteStart + 5.4);
        osc2.stop(noteStart + 5.4);
      });
    }

    // Gentle plucked kalimba / celesta arpeggio notes on off-beats
    if (beatInBar === 2 || beatInBar === 5 || beatInBar === 6) {
      const pick =
        this.melodyScale[(this.stepIndex * 3 + bar * 2) % this.melodyScale.length];
      this.playPluck(pick, now, 0.055);
    }

    // Soft warm bass pulse on beat 4
    if (beatInBar === 4) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.value = chord[0] * 0.5;
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.16, now + 0.08);
      bassGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.8);
      bassOsc.connect(bassGain);
      bassGain.connect(this.musicGain);
      bassOsc.start(now);
      bassOsc.stop(now + 1.9);
    }

    this.stepIndex++;
  }

  private playPluck(freq: number, startTime: number, level: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(level, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0006, startTime + 1.6);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + 1.7);
  }

  /**
   * Biologically inspired 26 Hz feline purr + delicate chime when petting the 3D cat!
   */
  public async playPurr() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }

    const now = ctx.currentTime;
    const duration = 1.65;

    // 26 Hz core purr vibration modulated by breathing envelope
    const carrier = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const purrGain = ctx.createGain();

    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(26, now);
    carrier.frequency.linearRampToValueAtTime(28, now + duration * 0.5);
    carrier.frequency.linearRampToValueAtTime(24, now + duration);

    sub.type = 'sine';
    sub.frequency.value = 52;

    lfo.type = 'sine';
    lfo.frequency.value = 1.8; // rhythmic feline purr breath
    lfoGain.gain.value = 45;
    lfo.connect(lfoGain);

    filter.type = 'lowpass';
    filter.frequency.value = 135;
    filter.Q.value = 2.5;
    lfoGain.connect(filter.frequency);

    purrGain.gain.setValueAtTime(0.0001, now);
    purrGain.gain.linearRampToValueAtTime(0.32, now + 0.25);
    purrGain.gain.linearRampToValueAtTime(0.24, now + 1.1);
    purrGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    carrier.connect(filter);
    sub.connect(filter);
    filter.connect(purrGain);
    purrGain.connect(this.masterGain);

    carrier.start(now);
    sub.start(now);
    lfo.start(now);
    carrier.stop(now + duration + 0.05);
    sub.stop(now + duration + 0.05);
    lfo.stop(now + duration + 0.05);

    // Warm sparkle triad chime
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + i * 0.07;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.075, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.9);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }
}

export const boutiqueAudio = new BoutiqueAudioEngine();
