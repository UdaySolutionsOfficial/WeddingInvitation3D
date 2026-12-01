"use client";

class TempleAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = true;
  private listeners = new Set<(muted: boolean) => void>();

  isMuted(): boolean {
    return this.muted;
  }

  subscribe(fn: (muted: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.muted));
  }

  private ensureBgAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.bgAudio) {
      const audio = new Audio("/audio/wedding-theme.mp3");
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0.55;
      audio.addEventListener("ended", () => {
        if (!this.muted) {
          audio.currentTime = 0;
          void audio.play().catch(() => {});
        }
      });
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  unlock(): void {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.22;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    this.ensureBgAudio();
    this.unlocked = true;
  }

  setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (!nextMuted) {
      this.unlock();
    }
    const bg = this.ensureBgAudio();
    if (bg) {
      bg.loop = true;
      bg.muted = nextMuted;
      if (nextMuted) {
        bg.pause();
      } else {
        void bg.play().catch(() => {});
      }
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(nextMuted ? 0 : 0.22, now, 0.25);
    }
    this.notify();
  }

  toggle(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  playBell(pitchOffset = 0): void {
    if (this.muted || !this.unlocked || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const baseFreq = 587.33 * Math.pow(2, pitchOffset / 12); // D5 temple bell
    const partials = [1, 2.02, 2.98, 4.12];
    partials.forEach((mult, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = baseFreq * mult;
      const amp = 0.25 / (idx + 1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(amp, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4 / (idx + 1));
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  playSparkle(freq = 880): void {
    if (this.muted || !this.unlocked || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playNadaswaramPhrase(): void {
    if (this.muted || !this.unlocked || !this.ctx || !this.masterGain) return;
    const notes = [277.18, 311.13, 349.23, 415.30, 554.37];
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const t = now + i * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }
}

export const templeAudio = new TempleAudioEngine();
