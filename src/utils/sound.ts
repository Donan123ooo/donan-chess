export type SoundName =
  | 'move'
  | 'capture'
  | 'castle'
  | 'check'
  | 'promote'
  | 'gameStart'
  | 'gameEndWin'
  | 'gameEndLose'
  | 'gameEndDraw'
  | 'lowTime'
  | 'premove'
  | 'puzzleSuccess'
  | 'puzzleFail'
  | 'notify';

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7;

  public configure(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled || this.volume <= 0.01) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainMult = 0.28,
    delay = 0,
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }

    const peak = Math.max(0.001, gainMult * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(name: SoundName): void {
    switch (name) {
      case 'move':
        // Crisp wooden thock
        this.playTone(230, 95, 0.075, 'triangle', 0.35);
        this.playTone(540, 220, 0.035, 'sine', 0.14);
        break;
      case 'capture':
        // Punchy capture snap
        this.playTone(340, 110, 0.09, 'sawtooth', 0.22);
        this.playTone(760, 180, 0.055, 'triangle', 0.26);
        break;
      case 'castle':
        this.playTone(240, 100, 0.065, 'triangle', 0.3);
        this.playTone(280, 115, 0.075, 'triangle', 0.3, 0.07);
        break;
      case 'check':
        this.playTone(620, 440, 0.14, 'triangle', 0.3);
        this.playTone(880, 660, 0.12, 'sine', 0.18, 0.02);
        break;
      case 'promote':
        this.playTone(440, 660, 0.1, 'triangle', 0.24);
        this.playTone(660, 880, 0.14, 'sine', 0.22, 0.06);
        break;
      case 'premove':
        this.playTone(420, 320, 0.05, 'sine', 0.18);
        break;
      case 'gameStart':
        this.playTone(392, 523.25, 0.12, 'triangle', 0.24);
        this.playTone(523.25, 659.25, 0.16, 'triangle', 0.22, 0.09);
        break;
      case 'gameEndWin':
        this.playTone(523.25, 523.25, 0.11, 'triangle', 0.25, 0);
        this.playTone(659.25, 659.25, 0.11, 'triangle', 0.25, 0.1);
        this.playTone(783.99, 783.99, 0.24, 'triangle', 0.28, 0.2);
        break;
      case 'gameEndLose':
        this.playTone(392, 349, 0.14, 'triangle', 0.24, 0);
        this.playTone(329, 261, 0.26, 'triangle', 0.24, 0.13);
        break;
      case 'gameEndDraw':
        this.playTone(440, 440, 0.12, 'sine', 0.2, 0);
        this.playTone(440, 440, 0.18, 'sine', 0.2, 0.14);
        break;
      case 'lowTime':
        this.playTone(880, 720, 0.08, 'square', 0.1);
        break;
      case 'puzzleSuccess':
        this.playTone(587.33, 587.33, 0.09, 'triangle', 0.24, 0);
        this.playTone(880, 880, 0.2, 'triangle', 0.26, 0.08);
        break;
      case 'puzzleFail':
        this.playTone(220, 150, 0.18, 'sawtooth', 0.18);
        break;
      case 'notify':
        this.playTone(520, 640, 0.08, 'sine', 0.18);
        break;
    }
  }
}

export const soundManager = new SoundManager();
