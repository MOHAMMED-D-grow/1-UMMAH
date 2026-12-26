// Optional procedural Web Audio API serene ambient soundscape (user-triggered only)
export class StudioAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private active = false;

  public isEnabled(): boolean {
    return this.active;
  }

  public toggle(): boolean {
    if (this.active) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start(): void {
    if (this.active || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.4);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      filter.connect(master);
      master.connect(ctx.destination);

      // Gentle contemplative D-minor fifth harmonic pad
      const freqs = [146.83, 220.0, 293.66];
      const oscs = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(idx === 0 ? 0.55 : idx === 1 ? 0.3 : 0.14, ctx.currentTime);
        osc.connect(g);
        g.connect(filter);
        osc.start();
        return osc;
      });

      this.ctx = ctx;
      this.masterGain = master;
      this.oscillators = oscs;
      this.active = true;
    } catch {
      this.active = false;
    }
  }

  public playChime(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    } catch {
      // Ignore audio errors
    }
  }

  public stop(): void {
    if (!this.ctx) {
      this.active = false;
      return;
    }
    try {
      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
      const ctx = this.ctx;
      const oscs = this.oscillators;
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
        ctx.close().catch(() => undefined);
      }, 400);
    } catch {
      // Ignore close errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.oscillators = [];
    this.active = false;
  }
}
