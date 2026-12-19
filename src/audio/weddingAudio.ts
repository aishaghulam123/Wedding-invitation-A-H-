/**
 * Procedural Web Audio synthesizer for the Baraat 3D wedding invitation.
 * Produces a lush romantic harmonic drone, gentle santoor/sitar plucks,
 * and a rhythmic warm dhol groove with zero external audio file dependencies.
 */
class WeddingAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private isPlaying = false;
  private schedulerId: number | null = null;
  private step = 0;
  private dholIntensity = 1.0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setDholIntensity(val: number): void {
    this.dholIntensity = Math.max(0.25, Math.min(1.2, val));
  }

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    if (this.isPlaying) return true;

    this.isPlaying = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.45, now + 1.2);

    this.startAmbientPad(ctx);
    this.step = 0;
    this.schedulerId = window.setInterval(() => {
      if (this.isPlaying) {
        this.tickGroove();
      }
    }, 220);

    return true;
  }

  public stop(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    }
    if (this.droneGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      this.droneGain = null;
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  private startAmbientPad(ctx: AudioContext): void {
    if (!this.masterGain || this.droneGain) return;
    const drone = ctx.createGain();
    drone.gain.value = 0.0001;
    drone.connect(this.masterGain);
    this.droneGain = drone;

    // Warm C# major/Yaman pad frequencies (C#3, G#3, E#4, B4)
    const freqs = [138.59, 207.65, 349.23, 493.88];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 720;

      const subGain = ctx.createGain();
      subGain.gain.value = idx < 2 ? 0.09 : 0.04;

      osc.connect(filter);
      filter.connect(subGain);
      subGain.connect(drone);
      osc.start();
    });

    const now = ctx.currentTime;
    drone.gain.exponentialRampToValueAtTime(0.6, now + 2.0);
  }

  private tickGroove(): void {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 8-step festive Baraat dhol pattern: Dha - ge Na - ti Na ka
    const pattern = this.step % 8;
    if (pattern === 0 || pattern === 3 || pattern === 6) {
      this.triggerDholBass(ctx, now, pattern === 0 ? 0.34 : 0.22);
    }
    if (pattern === 2 || pattern === 4 || pattern === 7) {
      this.triggerDholTreble(ctx, now, pattern === 4 ? 0.14 : 0.09);
    }

    // Delicate santoor / chime melody notes in Raag Yaman scale
    const yamanScale = [554.37, 622.25, 698.46, 783.99, 830.61, 932.33, 1046.5, 1108.73];
    if (this.step % 4 === 0 || (this.step % 8 === 5 && Math.random() > 0.35)) {
      const note = yamanScale[(this.step * 3 + (this.step % 5)) % yamanScale.length];
      this.triggerPluck(ctx, now, note, 0.09);
    }

    this.step = (this.step + 1) % 64;
  }

  private triggerDholBass(ctx: AudioContext, time: number, level: number): void {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.18);

    const amp = level * this.dholIntensity;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(amp, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.35);
  }

  private triggerDholTreble(ctx: AudioContext, time: number, level: number): void {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, time);
    osc.frequency.exponentialRampToValueAtTime(240, time + 0.07);

    const amp = level * this.dholIntensity;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(amp, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.13);
  }

  private triggerPluck(ctx: AudioContext, time: number, freq: number, level: number): void {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3.5, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, time + 0.9);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 1.2);
  }

  public playCelebrationChime(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [554.37, 698.46, 830.61, 1108.73, 1396.91];
    notes.forEach((f, idx) => {
      this.triggerPluck(ctx, now + idx * 0.07, f, 0.12);
    });
  }

  public playSoftTap(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.triggerPluck(ctx, ctx.currentTime, 783.99, 0.07);
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const weddingAudio = new WeddingAudioEngine();
