// Synthesized zero-asset cinema soundscape (projector hum + scene transition chime)
class CinemaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private enabled = false;

  public toggle(): boolean {
    if (!this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(): void {
    const ctx = this.ensureCtx();
    if (!this.masterGain) return;

    if (!this.humOsc) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      filter.connect(this.masterGain);

      this.humOsc = ctx.createOscillator();
      this.humOsc.type = 'sawtooth';
      this.humOsc.frequency.value = 54;
      const humGain = ctx.createGain();
      humGain.gain.value = 0.16;
      this.humOsc.connect(humGain);
      humGain.connect(filter);
      this.humOsc.start();

      this.subOsc = ctx.createOscillator();
      this.subOsc.type = 'sine';
      this.subOsc.frequency.value = 108;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.12;
      this.subOsc.connect(subGain);
      subGain.connect(filter);
      this.subOsc.start();
    }

    this.masterGain.gain.setTargetAtTime(0.18, ctx.currentTime, 0.35);
    this.enabled = true;
    this.playReelClick(420);
  }

  public stop(): void {
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.2);
    }
    this.enabled = false;
  }

  public playReelClick(freq = 560): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.08);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}

export const cinemaAudio = new CinemaAudioEngine();
