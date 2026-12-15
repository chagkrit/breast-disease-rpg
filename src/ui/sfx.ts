// Synthesized Web Audio SFX (zero audio files, safe no-op in jsdom / headless).

class SfxEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      if (!this.ctx) this.ctx = new AudioCtor();
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.06, delay = 0): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = ctx.currentTime + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      /* ignore audio errors */
    }
  }

  click(): void {
    this.tone(520, 0.055, 'triangle', 0.05);
  }

  clue(): void {
    this.tone(523.25, 0.11, 'sine', 0.07, 0);
    this.tone(659.25, 0.13, 'sine', 0.07, 0.07);
    this.tone(783.99, 0.18, 'triangle', 0.07, 0.14);
  }

  objection(): void {
    this.tone(220, 0.12, 'sawtooth', 0.06, 0);
    this.tone(440, 0.22, 'triangle', 0.08, 0.06);
  }

  success(): void {
    this.tone(587.33, 0.11, 'triangle', 0.07, 0);
    this.tone(739.99, 0.11, 'triangle', 0.07, 0.08);
    this.tone(880, 0.22, 'sine', 0.09, 0.16);
  }

  warn(): void {
    this.tone(190, 0.14, 'sawtooth', 0.06, 0);
    this.tone(150, 0.2, 'sawtooth', 0.06, 0.11);
  }

  levelUp(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.07, i * 0.08));
  }
}

export const sfx = new SfxEngine();
