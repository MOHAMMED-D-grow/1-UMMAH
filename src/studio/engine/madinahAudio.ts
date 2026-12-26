// Optional procedural Web Audio API serene Madinah ambient soundscape.
// Never autoplays — strictly triggered by explicit user interaction.
// Provides independent play/pause, mute/unmute, and volume controls.

export class MadinahAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private nodes: AudioNode[] = [];
  private oscillators: OscillatorNode[] = [];
  private bufferSources: AudioBufferSourceNode[] = [];
  private playing = false;
  private muted = false;
  private volume = 0.45;

  public isPlaying(): boolean {
    return this.playing;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  private effectiveGain(): number {
    if (!this.playing || this.muted) return 0.0001;
    return Math.max(0.0001, this.volume * 0.09);
  }

  public start(): boolean {
    if (typeof window === 'undefined') return false;
    if (this.playing) return true;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);

      // 1. Soft desert breeze bed (bandpass-filtered pink-ish noise with slow LFO sway)
      const bufSize = ctx.sampleRate * 4;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.045;
      }

      const breeze = ctx.createBufferSource();
      breeze.buffer = noiseBuf;
      breeze.loop = true;

      const breezeFilter = ctx.createBiquadFilter();
      breezeFilter.type = 'bandpass';
      breezeFilter.frequency.setValueAtTime(340, ctx.currentTime);
      breezeFilter.Q.setValueAtTime(0.8, ctx.currentTime);

      const breezeGain = ctx.createGain();
      breezeGain.gain.setValueAtTime(0.55, ctx.currentTime);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      lfoGain.gain.setValueAtTime(110, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(breezeFilter.frequency);
      lfo.start();

      breeze.connect(breezeFilter);
      breezeFilter.connect(breezeGain);
      breezeGain.connect(master);
      breeze.start();

      // 2. Tranquil contemplative harmonic drone (Hijaz-inspired open fifth + warm octave)
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(380, ctx.currentTime);
      padFilter.connect(master);

      const padFreqs: Array<{ freq: number; gain: number; type: OscillatorType }> = [
        { freq: 110.0, gain: 0.36, type: 'sine' },     // A2 warm root
        { freq: 164.81, gain: 0.22, type: 'sine' },    // E3 peaceful fifth
        { freq: 220.0, gain: 0.14, type: 'triangle' }, // A3 gentle octave
      ];

      const oscs = padFreqs.map(({ freq, gain, type }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(gain, ctx.currentTime);
        osc.connect(g);
        g.connect(padFilter);
        osc.start();
        return osc;
      });

      this.ctx = ctx;
      this.masterGain = master;
      this.bufferSources = [breeze];
      this.oscillators = [lfo, ...oscs];
      this.nodes = [breezeFilter, breezeGain, lfoGain, padFilter];
      this.playing = true;

      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => undefined);
      }

      master.gain.exponentialRampToValueAtTime(this.effectiveGain(), ctx.currentTime + 1.2);
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  public togglePlay(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyGain();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.applyGain();
    return this.muted;
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.volume > 0 && this.muted) {
      this.muted = false;
    }
    this.applyGain();
  }

  private applyGain(): void {
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(this.effectiveGain(), now + 0.18);
    } catch {
      // Ignore gain automation errors
    }
  }

  public stop(): void {
    const ctx = this.ctx;
    if (!ctx) {
      this.playing = false;
      return;
    }
    try {
      const now = ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      }
      const oscs = this.oscillators;
      const srcs = this.bufferSources;
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
        srcs.forEach((s) => {
          try {
            s.stop();
          } catch {
            // already stopped
          }
        });
        ctx.close().catch(() => undefined);
      }, 320);
    } catch {
      // Ignore audio teardown errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.oscillators = [];
    this.bufferSources = [];
    this.nodes = [];
    this.playing = false;
  }

  public dispose(): void {
    this.stop();
  }
}
