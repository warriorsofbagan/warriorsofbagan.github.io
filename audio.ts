import { isMuted } from './runState.ts';

/**
 * Procedural audio for Warriors of Bagan.
 *
 * Everything is synthesised with the Web Audio API — no downloaded or paid
 * audio assets. The music uses a warm pentatonic palette, soft hand-drum
 * pulses (စည်းဝါး) and low bronze-gong resonance (ကြေးစည်) so it can loop for a
 * long time without becoming piercing or fatiguing.
 */

export type MusicMode =
  | 'title'
  | 'story'
  | 'hub'
  | 'exploration'
  | 'combat'
  | 'elite'
  | 'boss'
  | 'victory'
  | 'gameover'
  | 'dialogue';

interface ToneOptions {
  attack?: number;
  filterFreq?: number;
  filterType?: BiquadFilterType;
  filterQ?: number;
  detune?: number;
  long?: boolean;
}

interface MusicMood {
  bpm: number;
  root: number;
  scale: number[];
  pluck: number[];
  drum: number[];
  gong: number[];
  chime: number[];
  bass: number[];
  pluckVolume: number;
  drumVolume: number;
  gongVolume: number;
  chimeVolume: number;
  bassVolume: number;
  drone: boolean;
  pressure: boolean;
}

const MINOR_PENTATONIC = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
const MAJOR_PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

/** Builds a fixed 32-step pattern from sparse [step, value] entries. */
function seq(defaultValue: number, entries: Array<[number, number]>): number[] {
  const out = new Array<number>(32).fill(defaultValue);
  for (const [index, value] of entries) {
    if (index >= 0 && index < out.length) out[index] = value;
  }
  return out;
}

const MOODS: Record<MusicMode, MusicMood> = {
  title: {
    bpm: 64,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [4, 4],
      [8, 2],
      [11, 3],
      [16, 5],
      [20, 4],
      [22, 2],
      [24, 1],
      [28, 0],
    ]),
    drum: seq(0, [
      [0, 0.35],
      [6, 0.15],
      [12, 0.2],
      [16, 0.3],
      [22, 0.15],
      [28, 0.2],
    ]),
    gong: seq(0, [
      [0, 0.55],
      [16, 0.3],
    ]),
    chime: seq(-1, [
      [8, 5],
      [24, 7],
    ]),
    bass: seq(-1, [
      [0, 0],
      [16, 2],
    ]),
    pluckVolume: 0.055,
    drumVolume: 0.035,
    gongVolume: 0.07,
    chimeVolume: 0.04,
    bassVolume: 0.04,
    drone: true,
    pressure: false,
  },
  story: {
    bpm: 60,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [3, 2],
      [6, 4],
      [9, 3],
      [12, 2],
      [16, 0],
      [19, 2],
      [21, 4],
      [24, 5],
      [26, 4],
      [28, 3],
      [30, 2],
    ]),
    drum: seq(0, [
      [0, 0.2],
      [10, 0.15],
      [16, 0.2],
      [26, 0.15],
    ]),
    gong: seq(0, [
      [0, 0.4],
      [16, 0.25],
    ]),
    chime: seq(-1, [
      [12, 6],
      [28, 4],
    ]),
    bass: seq(-1, [
      [0, 0],
      [16, 0],
    ]),
    pluckVolume: 0.052,
    drumVolume: 0.03,
    gongVolume: 0.06,
    chimeVolume: 0.035,
    bassVolume: 0.035,
    drone: true,
    pressure: false,
  },
  hub: {
    bpm: 72,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [2, 2],
      [4, 4],
      [6, 2],
      [8, 3],
      [10, 5],
      [12, 4],
      [14, 2],
      [16, 0],
      [18, 2],
      [19, 3],
      [20, 4],
      [22, 5],
      [24, 6],
      [26, 5],
      [27, 4],
      [28, 2],
      [30, 0],
    ]),
    drum: seq(0, [
      [0, 0.45],
      [3, 0.18],
      [6, 0.3],
      [8, 0.45],
      [11, 0.18],
      [14, 0.3],
      [16, 0.4],
      [19, 0.18],
      [22, 0.3],
      [24, 0.45],
      [27, 0.18],
      [30, 0.28],
    ]),
    gong: seq(0, [
      [0, 0.35],
      [16, 0.25],
    ]),
    chime: seq(-1, [
      [8, 5],
      [24, 7],
    ]),
    bass: seq(-1, [
      [0, 0],
      [8, 2],
      [16, 0],
      [24, 3],
    ]),
    pluckVolume: 0.062,
    drumVolume: 0.045,
    gongVolume: 0.06,
    chimeVolume: 0.04,
    bassVolume: 0.04,
    drone: true,
    pressure: false,
  },
  exploration: {
    bpm: 68,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [3, 2],
      [6, 4],
      [9, 3],
      [12, 2],
      [16, 0],
      [19, 2],
      [21, 4],
      [24, 5],
      [26, 4],
      [28, 3],
    ]),
    drum: seq(0, [
      [0, 0.22],
      [10, 0.12],
      [16, 0.18],
      [26, 0.12],
    ]),
    gong: seq(0, [
      [0, 0.3],
      [16, 0.2],
    ]),
    chime: seq(-1, [
      [12, 5],
      [28, 7],
    ]),
    bass: seq(-1, [
      [0, 0],
      [16, 0],
    ]),
    pluckVolume: 0.055,
    drumVolume: 0.032,
    gongVolume: 0.06,
    chimeVolume: 0.035,
    bassVolume: 0.035,
    drone: true,
    pressure: false,
  },
  combat: {
    bpm: 108,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [2, 0],
      [3, 2],
      [5, 3],
      [7, 4],
      [8, 3],
      [10, 2],
      [12, 4],
      [13, 3],
      [14, 2],
      [16, 0],
      [18, 0],
      [19, 2],
      [21, 3],
      [23, 5],
      [24, 4],
      [26, 3],
      [27, 2],
      [28, 1],
      [30, 0],
    ]),
    drum: seq(0, [
      [0, 0.55],
      [2, 0.22],
      [4, 0.4],
      [6, 0.22],
      [8, 0.55],
      [10, 0.22],
      [12, 0.4],
      [14, 0.3],
      [16, 0.55],
      [18, 0.22],
      [20, 0.4],
      [22, 0.22],
      [24, 0.6],
      [26, 0.3],
      [28, 0.4],
      [29, 0.2],
      [30, 0.3],
    ]),
    gong: seq(0, [
      [0, 0.4],
      [16, 0.3],
    ]),
    chime: seq(-1, [
      [8, 5],
      [24, 7],
    ]),
    bass: seq(-1, [
      [0, 0],
      [8, 2],
      [16, 0],
      [24, 3],
    ]),
    pluckVolume: 0.07,
    drumVolume: 0.06,
    gongVolume: 0.07,
    chimeVolume: 0.04,
    bassVolume: 0.045,
    drone: true,
    pressure: true,
  },
  elite: {
    bpm: 122,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [1, 0],
      [2, 2],
      [4, 3],
      [6, 4],
      [8, 5],
      [9, 4],
      [10, 3],
      [11, 2],
      [12, 1],
      [13, 0],
      [14, 2],
      [16, 0],
      [17, 0],
      [18, 2],
      [20, 3],
      [22, 4],
      [24, 5],
      [25, 6],
      [26, 5],
      [27, 4],
      [28, 3],
      [29, 2],
      [30, 1],
      [31, 0],
    ]),
    drum: seq(0, [
      [0, 0.65],
      [2, 0.28],
      [4, 0.5],
      [6, 0.28],
      [7, 0.18],
      [8, 0.65],
      [10, 0.28],
      [12, 0.5],
      [14, 0.35],
      [16, 0.7],
      [18, 0.3],
      [20, 0.5],
      [22, 0.28],
      [23, 0.18],
      [24, 0.7],
      [26, 0.35],
      [28, 0.5],
      [29, 0.25],
      [30, 0.35],
    ]),
    gong: seq(0, [
      [0, 0.45],
      [16, 0.35],
    ]),
    chime: seq(-1, [
      [8, 6],
      [24, 8],
    ]),
    bass: seq(-1, [
      [0, 0],
      [8, 2],
      [16, 0],
      [24, 3],
    ]),
    pluckVolume: 0.075,
    drumVolume: 0.07,
    gongVolume: 0.075,
    chimeVolume: 0.045,
    bassVolume: 0.05,
    drone: true,
    pressure: true,
  },
  boss: {
    bpm: 132,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [2, 0],
      [3, 1],
      [5, 3],
      [7, 4],
      [8, 3],
      [10, 2],
      [12, 1],
      [13, 0],
      [15, 4],
      [16, 0],
      [18, 0],
      [19, 1],
      [21, 3],
      [23, 5],
      [24, 6],
      [26, 5],
      [27, 4],
      [28, 3],
      [29, 2],
      [30, 1],
      [31, 0],
    ]),
    drum: seq(0, [
      [0, 0.7],
      [2, 0.3],
      [4, 0.55],
      [6, 0.3],
      [7, 0.2],
      [8, 0.7],
      [10, 0.3],
      [12, 0.55],
      [14, 0.4],
      [16, 0.75],
      [18, 0.3],
      [20, 0.55],
      [22, 0.3],
      [23, 0.2],
      [24, 0.8],
      [26, 0.4],
      [28, 0.6],
      [29, 0.3],
      [30, 0.4],
    ]),
    gong: seq(0, [
      [0, 0.5],
      [8, 0.25],
      [16, 0.4],
      [24, 0.3],
    ]),
    chime: seq(-1, [
      [4, 6],
      [20, 8],
    ]),
    bass: seq(-1, [
      [0, 0],
      [8, 2],
      [16, 0],
      [24, 3],
    ]),
    pluckVolume: 0.08,
    drumVolume: 0.08,
    gongVolume: 0.08,
    chimeVolume: 0.045,
    bassVolume: 0.055,
    drone: true,
    pressure: true,
  },
  victory: {
    bpm: 76,
    root: 220,
    scale: MAJOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [2, 2],
      [4, 3],
      [6, 5],
      [8, 4],
      [10, 3],
      [12, 2],
      [14, 0],
      [16, 5],
      [18, 4],
      [20, 6],
      [22, 5],
      [24, 4],
      [26, 3],
      [28, 2],
      [30, 0],
    ]),
    drum: seq(0, [
      [0, 0.2],
      [6, 0.1],
      [8, 0.2],
      [14, 0.1],
      [16, 0.2],
      [22, 0.1],
      [24, 0.25],
      [30, 0.12],
    ]),
    gong: seq(0, [
      [0, 0.5],
      [16, 0.35],
    ]),
    chime: seq(-1, [
      [1, 5],
      [3, 7],
      [5, 8],
      [7, 9],
      [9, 10],
      [11, 9],
      [13, 7],
      [15, 5],
      [17, 8],
      [19, 10],
      [21, 9],
      [23, 7],
      [25, 9],
      [27, 10],
      [29, 8],
      [31, 5],
    ]),
    bass: seq(-1, [
      [0, 0],
      [16, 3],
    ]),
    pluckVolume: 0.06,
    drumVolume: 0.03,
    gongVolume: 0.07,
    chimeVolume: 0.038,
    bassVolume: 0.04,
    drone: true,
    pressure: false,
  },
  gameover: {
    bpm: 54,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [6, 2],
      [12, 1],
      [16, 0],
      [22, 2],
      [26, 3],
      [28, 1],
    ]),
    drum: seq(0, []),
    gong: seq(0, [
      [0, 0.5],
      [16, 0.3],
    ]),
    chime: seq(-1, [
      [8, 2],
      [24, 1],
    ]),
    bass: seq(-1, [
      [0, 0],
      [16, 0],
    ]),
    pluckVolume: 0.045,
    drumVolume: 0.02,
    gongVolume: 0.06,
    chimeVolume: 0.03,
    bassVolume: 0.03,
    drone: true,
    pressure: false,
  },
  dialogue: {
    bpm: 62,
    root: 220,
    scale: MINOR_PENTATONIC,
    pluck: seq(-1, [
      [0, 0],
      [4, 2],
      [8, 4],
      [11, 3],
      [16, 0],
      [20, 2],
      [22, 4],
      [24, 3],
      [28, 2],
    ]),
    drum: seq(0, [
      [0, 0.16],
      [10, 0.1],
      [16, 0.14],
      [26, 0.1],
    ]),
    gong: seq(0, [
      [0, 0.28],
      [16, 0.18],
    ]),
    chime: seq(-1, [
      [12, 5],
      [28, 6],
    ]),
    bass: seq(-1, [
      [0, 0],
      [16, 0],
    ]),
    pluckVolume: 0.05,
    drumVolume: 0.025,
    gongVolume: 0.05,
    chimeVolume: 0.03,
    bassVolume: 0.03,
    drone: true,
    pressure: false,
  },
};

const MASTER_TARGET = 0.62;
const MUSIC_TARGET = 0.55;
const DUCK_FACTOR = 0.12;
const STEP_LOOKAHEAD = 0.18;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private activeMusicSources = new Set<AudioScheduledSourceNode>();
  private activeSfxSources = new Set<AudioScheduledSourceNode>();
  private longSfxSources = new Set<AudioScheduledSourceNode>();
  private lastSfxAt = new Map<string, number>();

  private musicMode: MusicMode = 'title';
  private playingMode: MusicMode | null = null;
  private mood: MusicMood = MOODS.exploration;
  private musicTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private ducked = false;
  private unlocked = false;
  private hidden = false;
  private unlockListenersInstalled = false;
  private combatPressure = 0;

  // ---------------------------------------------------------------- lifecycle

  /** Call once from boot. Unlocks audio on the first tap/click/key press. */
  installUnlockListeners(): void {
    if (this.unlockListenersInstalled || typeof document === 'undefined') return;
    this.unlockListenersInstalled = true;

    const unlock = () => this.unlock();
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock);
    document.addEventListener('touchstart', unlock, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.handleHidden();
      else this.handleVisible();
    });
  }

  private ensureCtx(): AudioContext | null {
    if (isMuted()) return null;

    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.initGraph(this.ctx);
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private initGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = MASTER_TARGET;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 24;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;

    master.connect(limiter);
    limiter.connect(ctx.destination);

    const music = ctx.createGain();
    music.gain.value = 0.0001;
    music.connect(master);

    const sfx = ctx.createGain();
    sfx.gain.value = 0.95;
    sfx.connect(master);

    // A short procedural plate reverb adds warmth to chimes and gongs without
    // relying on an external impulse-response asset.
    const convolver = ctx.createConvolver();
    convolver.buffer = this.createImpulse(ctx, 1.7, 2.6);
    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 1800;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.16;
    convolver.connect(reverbFilter);
    reverbFilter.connect(reverbGain);
    reverbGain.connect(master);

    const musicSend = ctx.createGain();
    musicSend.gain.value = 0.22;
    music.connect(musicSend);
    musicSend.connect(convolver);

    const sfxSend = ctx.createGain();
    sfxSend.gain.value = 0.12;
    sfx.connect(sfxSend);
    sfxSend.connect(convolver);

    this.masterGain = master;
    this.musicBus = music;
    this.sfxBus = sfx;
    this.noiseBuffer = this.createNoiseBuffer(ctx, 1);
  }

  private createImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(rate * seconds));
    const buffer = ctx.createBuffer(2, length, rate);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        const envelope = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * envelope;
      }
    }
    return buffer;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(rate * seconds));
    const buffer = ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  unlock(): void {
    if (isMuted() || this.hidden) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.unlocked = true;
    const start = () => {
      if (!isMuted() && !this.hidden) this.startMusic();
    };
    if (ctx.state === 'suspended') {
      void ctx.resume().then(start).catch(() => undefined);
    } else {
      start();
    }
  }

  /** Applies the persisted mute preference immediately. */
  applyMuteState(): void {
    if (isMuted()) {
      this.stopScheduler();
      this.stopAllMusic();
      this.stopAllSfx();
      this.rampMaster(0.0001, 0.06);
      return;
    }

    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.unlocked = true;
    this.rampMaster(MASTER_TARGET, 0.25);
    const start = () => {
      if (!isMuted() && !this.hidden) this.startMusic();
    };
    if (ctx.state === 'suspended') {
      void ctx.resume().then(start).catch(() => undefined);
    } else {
      start();
    }
  }

  /** Stops long tails (victory chimes, boss roars) on a scene transition. */
  onSceneTransition(): void {
    this.stopLongSfx();
  }

  private handleHidden(): void {
    this.hidden = true;
    this.stopScheduler();
    this.stopAllMusic();
    this.stopAllSfx();
    if (this.ctx) void this.ctx.suspend().catch(() => undefined);
  }

  private handleVisible(): void {
    this.hidden = false;
    if (isMuted()) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.unlocked = true;
    const start = () => {
      if (!isMuted() && !this.hidden) this.startMusic();
    };
    if (ctx.state === 'suspended') {
      void ctx.resume().then(start).catch(() => undefined);
    } else {
      start();
    }
  }

  // ------------------------------------------------------------------- music

  setMusicMode(mode: MusicMode): void {
    this.musicMode = mode;
    if (mode !== 'combat' && mode !== 'elite' && mode !== 'boss') {
      this.combatPressure = 0;
    }
    if (this.unlocked && !isMuted() && !this.hidden) this.startMusic();
  }

  /**
   * Raises the musical tension with the number of active enemies. The tempo
   * stays stable (no glitchy mid-bar jumps) while extra off-beat hand-drum
   * pulses are layered in for larger multi-enemy fights.
   */
  setCombatPressure(activeEnemies: number): void {
    const next = Math.max(0, Math.min(1, (activeEnemies - 1) / 7));
    if (Math.abs(next - this.combatPressure) < 0.05) return;
    this.combatPressure = next;
  }

  /** Lowers the music for pause/help/blessing overlays. */
  duckMusic(ducked: boolean): void {
    this.ducked = ducked;
    if (!this.ctx || !this.musicBus) return;
    const target = ducked ? MUSIC_TARGET * DUCK_FACTOR : MUSIC_TARGET;
    this.rampGain(this.musicBus.gain, target, 0.28, this.ctx.currentTime);
  }

  private startMusic(): void {
    if (!this.ctx || !this.unlocked || isMuted() || this.hidden) return;
    if (this.musicTimer !== null && this.playingMode === this.musicMode) return;
    this.beginMood(this.musicMode);
  }

  private beginMood(mode: MusicMode): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const mood = MOODS[mode] ?? MOODS.exploration;
    const now = ctx.currentTime;
    const bus = this.musicBus;
    if (!bus) return;

    this.stopScheduler();
    this.playingMode = mode;
    this.mood = mood;
    this.stepIndex = 0;
    this.nextStepTime = now + 0.36;

    // Fade the old mood out, stop its sources, then fade the new mood in.
    const gain = bus.gain;
    const current = Math.max(0.0001, gain.value);
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current, now);
    gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    gain.setValueAtTime(0.0001, now + 0.2);
    const target = this.ducked ? MUSIC_TARGET * DUCK_FACTOR : MUSIC_TARGET;
    gain.exponentialRampToValueAtTime(Math.max(0.0001, target), now + 0.85);

    const oldSources = Array.from(this.activeMusicSources);
    this.activeMusicSources.clear();
    for (const source of oldSources) {
      try {
        source.stop(now + 0.2);
      } catch {
        // Source may already have ended.
      }
    }

    this.startDrone(mood, now + 0.3);
    this.musicTimer = window.setInterval(() => this.scheduler(), 40);
    this.scheduler();
  }

  private stopScheduler(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private stopAllMusic(): void {
    this.stopScheduler();
    this.playingMode = null;
    if (!this.ctx || !this.musicBus) {
      this.activeMusicSources.clear();
      return;
    }
    const now = this.ctx.currentTime;
    this.rampGain(this.musicBus.gain, 0.0001, 0.12, now);
    const sources = Array.from(this.activeMusicSources);
    this.activeMusicSources.clear();
    for (const source of sources) {
      try {
        source.stop(now + 0.15);
      } catch {
        // Source may already have ended.
      }
    }
  }

  private stopAllSfx(): void {
    const sources = Array.from(this.activeSfxSources);
    this.activeSfxSources.clear();
    this.longSfxSources.clear();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const source of sources) {
      try {
        source.stop(now + 0.03);
      } catch {
        // Source may already have ended.
      }
    }
  }

  private stopLongSfx(): void {
    if (!this.ctx) {
      this.longSfxSources.clear();
      return;
    }
    const now = this.ctx.currentTime;
    const sources = Array.from(this.longSfxSources);
    this.longSfxSources.clear();
    for (const source of sources) {
      try {
        source.stop(now + 0.05);
      } catch {
        // Source may already have ended.
      }
    }
  }

  private scheduler(): void {
    const ctx = this.ctx;
    if (!ctx || this.musicTimer === null || !this.playingMode) return;
    if (ctx.state !== 'running' || isMuted() || this.hidden) return;

    const now = ctx.currentTime;
    if (this.nextStepTime < now - 0.15) {
      this.nextStepTime = now + 0.05;
    }

    const horizon = now + STEP_LOOKAHEAD;
    let guard = 0;
    while (this.nextStepTime < horizon && guard < 16) {
      this.scheduleStep(this.stepIndex, this.nextStepTime, this.mood);
      const stepDuration = 60 / this.mood.bpm / 4;
      this.nextStepTime += stepDuration;
      this.stepIndex = (this.stepIndex + 1) % 32;
      guard += 1;
    }
  }

  private scheduleStep(step: number, time: number, mood: MusicMood): void {
    const pluckDegree = mood.pluck[step] ?? -1;
    if (pluckDegree >= 0) {
      this.pluckMusic(
        this.degreeToFreq(mood.root, mood.scale, pluckDegree),
        time,
        mood.pluckVolume,
      );
    }

    const drum = mood.drum[step] ?? 0;
    if (drum > 0) this.drumMusic(time, drum * mood.drumVolume);

    const gong = mood.gong[step] ?? 0;
    if (gong > 0) this.gongMusic(mood.root, time, gong * mood.gongVolume);

    const chimeDegree = mood.chime[step] ?? -1;
    if (chimeDegree >= 0) {
      this.chimeMusic(
        this.degreeToFreq(mood.root, mood.scale, chimeDegree),
        time,
        mood.chimeVolume,
      );
    }

    const bassDegree = mood.bass[step] ?? -1;
    if (bassDegree >= 0) {
      this.bassMusic(
        this.degreeToFreq(mood.root / 2, mood.scale, bassDegree),
        time,
        mood.bassVolume,
      );
    }

    if (mood.pressure && this.combatPressure > 0.2 && step % 2 === 1) {
      this.drumMusic(time, 0.018 * this.combatPressure);
    }
  }

  private degreeToFreq(root: number, scale: number[], degree: number): number {
    const wrapped = degree % scale.length;
    const octave = Math.floor(degree / scale.length);
    const semitones = scale[wrapped] + octave * 12;
    return root * Math.pow(2, semitones / 12);
  }

  private startDrone(mood: MusicMood, startAt: number): void {
    const ctx = this.ctx;
    const dest = this.musicBus;
    if (!ctx || !dest || !mood.drone) return;

    const freqs = [mood.root / 2, mood.root * 0.75, mood.root];
    freqs.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);
      osc.detune.value = (index - 1) * 3;

      const gain = ctx.createGain();
      const target = 0.018 / (index + 1);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(target, startAt + 2.2);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(startAt);
      this.track(osc, this.activeMusicSources);
    });
  }

  private pluckMusic(freq: number, time: number, volume: number): void {
    const dest = this.musicBus;
    if (!dest) return;
    this.tone(
      dest,
      this.activeMusicSources,
      freq,
      freq * 0.996,
      0.62,
      'triangle',
      volume,
      time,
      { attack: 0.006, filterFreq: 1700 },
    );
    this.tone(
      dest,
      this.activeMusicSources,
      freq * 2,
      freq * 1.99,
      0.32,
      'sine',
      volume * 0.16,
      time,
      { attack: 0.004, filterFreq: 2600 },
    );
  }

  private chimeMusic(freq: number, time: number, volume: number): void {
    const dest = this.musicBus;
    if (!dest) return;
    this.tone(dest, this.activeMusicSources, freq, freq * 1.001, 1.45, 'sine', volume, time, {
      attack: 0.004,
      filterFreq: 3400,
    });
    this.tone(
      dest,
      this.activeMusicSources,
      freq * 2.01,
      freq * 2.01,
      1.05,
      'sine',
      volume * 0.2,
      time,
      { attack: 0.003, filterFreq: 4600 },
    );
  }

  private gongMusic(root: number, time: number, volume: number): void {
    const dest = this.musicBus;
    if (!dest) return;
    this.tone(dest, this.activeMusicSources, root * 0.5, root * 0.49, 2.6, 'sine', volume, time, {
      attack: 0.02,
      filterFreq: 500,
    });
    this.tone(
      dest,
      this.activeMusicSources,
      root * 0.75,
      root * 0.74,
      2.1,
      'triangle',
      volume * 0.35,
      time,
      { attack: 0.025, filterFreq: 1000 },
    );
    this.noise(dest, this.activeMusicSources, 0.18, volume * 0.16, time, 'lowpass', 600, 120);
  }

  private drumMusic(time: number, volume: number): void {
    const dest = this.musicBus;
    if (!dest) return;
    this.tone(dest, this.activeMusicSources, 150, 60, 0.16, 'sine', volume, time, {
      attack: 0.003,
      filterFreq: 600,
    });
    this.noise(dest, this.activeMusicSources, 0.055, volume * 0.4, time, 'lowpass', 1200, 300);
  }

  private bassMusic(freq: number, time: number, volume: number): void {
    const dest = this.musicBus;
    if (!dest) return;
    this.tone(dest, this.activeMusicSources, freq, freq * 0.99, 0.45, 'sine', volume, time, {
      attack: 0.01,
      filterFreq: 300,
    });
  }

  // --------------------------------------------------------------- synthesis

  private track(
    source: AudioScheduledSourceNode,
    set: Set<AudioScheduledSourceNode>,
    long = false,
  ): void {
    set.add(source);
    if (long) this.longSfxSources.add(source);
    source.onended = () => {
      set.delete(source);
      this.longSfxSources.delete(source);
    };
  }

  private tone(
    dest: AudioNode,
    tracked: Set<AudioScheduledSourceNode>,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startAt: number,
    opts: ToneOptions = {},
    isSfx = false,
  ): OscillatorNode | null {
    const ctx = this.ctx;
    if (!ctx) return null;

    const dur = Math.max(0.02, duration);
    const attack = Math.max(0.002, Math.min(opts.attack ?? 0.008, dur * 0.4));
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), startAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startAt + dur);
    if (opts.detune) osc.detune.value = opts.detune;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType ?? 'lowpass';
    filter.frequency.setValueAtTime(Math.max(80, opts.filterFreq ?? 2400), startAt);
    filter.Q.value = opts.filterQ ?? 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, volume), startAt + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
    this.track(osc, tracked, isSfx && (opts.long ?? dur >= 0.8));
    return osc;
  }

  private noise(
    dest: AudioNode,
    tracked: Set<AudioScheduledSourceNode>,
    duration: number,
    volume: number,
    startAt: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q = 0.8,
    opts: ToneOptions = {},
    isSfx = false,
  ): AudioBufferSourceNode | null {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuffer) return null;

    const dur = Math.max(0.02, duration);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.max(60, freqStart), startAt);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), startAt + dur);
    filter.Q.value = q;

    const gain = ctx.createGain();
    const attack = Math.max(0.002, Math.min(opts.attack ?? 0.004, dur * 0.4));
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, volume), startAt + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(startAt);
    src.stop(startAt + dur + 0.02);
    this.track(src, tracked, isSfx && (opts.long ?? dur >= 0.8));
    return src;
  }

  private sfxTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startAt: number,
    opts: ToneOptions = {},
  ): void {
    if (!this.sfxBus || this.activeSfxSources.size > 48) return;
    this.tone(this.sfxBus, this.activeSfxSources, freqStart, freqEnd, duration, type, volume, startAt, opts, true);
  }

  private sfxNoise(
    duration: number,
    volume: number,
    startAt: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q = 0.8,
    opts: ToneOptions = {},
  ): void {
    if (!this.sfxBus || this.activeSfxSources.size > 48) return;
    this.noise(
      this.sfxBus,
      this.activeSfxSources,
      duration,
      volume,
      startAt,
      filterType,
      freqStart,
      freqEnd,
      q,
      opts,
      true,
    );
  }

  private bellAt(freq: number, duration: number, volume: number, startAt: number, long = false): void {
    this.sfxTone(freq, freq * 1.001, duration, 'sine', volume, startAt, {
      attack: 0.004,
      filterFreq: 3400,
      long,
    });
    this.sfxTone(freq * 2.01, freq * 2.01, duration * 0.72, 'sine', volume * 0.2, startAt, {
      attack: 0.003,
      filterFreq: 4600,
      long,
    });
    this.sfxTone(freq * 2.98, freq * 2.98, duration * 0.5, 'sine', volume * 0.08, startAt, {
      attack: 0.003,
      filterFreq: 5600,
      long,
    });
  }

  private gongAt(root: number, duration: number, volume: number, startAt: number, long = false): void {
    this.sfxTone(root * 0.5, root * 0.49, duration, 'sine', volume, startAt, {
      attack: 0.02,
      filterFreq: 600,
      long,
    });
    this.sfxTone(root * 0.75, root * 0.74, duration * 0.8, 'triangle', volume * 0.35, startAt, {
      attack: 0.025,
      filterFreq: 1000,
      long,
    });
    this.sfxNoise(duration * 0.35, volume * 0.2, startAt, 'lowpass', 500, 100, 0.8, { long });
  }

  private allowSfx(key: string, ms: number): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this.lastSfxAt.get(key) ?? -1e9;
    if (now - last < ms) return false;
    this.lastSfxAt.set(key, now);
    return true;
  }

  private rampGain(param: AudioParam, target: number, seconds: number, now: number): void {
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(0.0001, param.value), now);
    param.exponentialRampToValueAtTime(Math.max(0.0001, target), now + seconds);
  }

  private rampMaster(target: number, seconds: number): void {
    if (!this.ctx || !this.masterGain) return;
    this.rampGain(this.masterGain.gain, target, seconds, this.ctx.currentTime);
  }

  // ---------------------------------------------------------------- weapon SFX

  playSlash(): void {
    if (!this.allowSfx('slash', 35)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.13, 0.055, t, 'bandpass', 2200, 450, 1.1);
    this.sfxTone(760, 420, 0.09, 'triangle', 0.045, t, { attack: 0.004, filterFreq: 2200 });
    this.sfxTone(1280, 980, 0.12, 'sine', 0.018, t + 0.015, {
      attack: 0.004,
      filterFreq: 3400,
    });
  }

  playParry(): void {
    if (!this.allowSfx('parry', 55)) return;
    this.parrySound(true);
  }

  playDeflect(): void {
    if (!this.allowSfx('deflect', 70)) return;
    this.parrySound(false);
  }

  private parrySound(bright: boolean): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (bright) {
      this.sfxNoise(0.06, 0.03, t, 'highpass', 3200, 2400, 0.9);
      this.sfxTone(1046, 1040, 0.16, 'sine', 0.04, t, { attack: 0.003, filterFreq: 3800 });
      this.sfxTone(1568, 1560, 0.12, 'sine', 0.02, t + 0.01, {
        attack: 0.003,
        filterFreq: 4800,
      });
    } else {
      this.sfxNoise(0.07, 0.022, t, 'bandpass', 2400, 1400, 1);
      this.sfxTone(784, 780, 0.12, 'triangle', 0.025, t, { attack: 0.003, filterFreq: 3000 });
      this.sfxTone(1174, 1170, 0.09, 'sine', 0.012, t + 0.01, {
        attack: 0.003,
        filterFreq: 4200,
      });
    }
  }

  playBow(): void {
    if (!this.allowSfx('bow', 40)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.09, 0.04, t, 'bandpass', 1600, 500, 0.9);
    this.sfxTone(360, 180, 0.12, 'triangle', 0.04, t, { attack: 0.003, filterFreq: 1800 });
    this.sfxTone(820, 1180, 0.1, 'sine', 0.018, t + 0.03, {
      attack: 0.004,
      filterFreq: 2800,
    });
  }

  playStaff(): void {
    if (!this.allowSfx('staff', 55)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(392, 784, 0.22, 'sine', 0.05, t, { attack: 0.01, filterFreq: 2400 });
    this.sfxTone(587, 1174, 0.18, 'sine', 0.032, t + 0.04, {
      attack: 0.008,
      filterFreq: 3000,
    });
    this.sfxNoise(0.14, 0.014, t, 'bandpass', 1800, 3200, 0.8);
  }

  playHammer(): void {
    if (!this.allowSfx('hammer', 70)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(150, 48, 0.22, 'triangle', 0.09, t, { attack: 0.004, filterFreq: 900 });
    this.sfxTone(80, 40, 0.25, 'sine', 0.075, t, { attack: 0.006, filterFreq: 400 });
    this.sfxNoise(0.16, 0.07, t, 'lowpass', 1400, 220, 0.8);
  }

  playSpear(): void {
    if (!this.allowSfx('spear', 40)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.07, 0.045, t, 'bandpass', 900, 2600, 1.2);
    this.sfxTone(620, 380, 0.07, 'triangle', 0.035, t, { attack: 0.003, filterFreq: 1800 });
    this.sfxTone(1320, 1100, 0.08, 'sine', 0.014, t + 0.02, {
      attack: 0.003,
      filterFreq: 3600,
    });
  }

  // ------------------------------------------------------------------ combat

  playHit(): void {
    if (!this.allowSfx('hit', 25)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.07, 0.045, t, 'lowpass', 1800, 400, 0.8);
    this.sfxTone(170, 65, 0.09, 'triangle', 0.06, t, { attack: 0.003, filterFreq: 800 });
  }

  /** Dry clay/plaster shatter for urns and breakable props. */
  playPropBreak(): void {
    if (!this.allowSfx('prop-break', 55)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.16, 0.05, t, 'bandpass', 2600, 900, 1.2);
    this.sfxTone(220, 90, 0.1, 'triangle', 0.035, t, { attack: 0.002, filterFreq: 1200 });
    this.sfxNoise(0.05, 0.018, t + 0.03, 'highpass', 3200, 2200, 0.9);
  }

  playEnemyHit(isCrit = false): void {
    if (!this.allowSfx('enemy-hit', isCrit ? 40 : 22)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.06, isCrit ? 0.065 : 0.05, t, 'lowpass', 2400, 500, 0.8);
    this.sfxTone(190, 70, 0.1, 'triangle', 0.06, t, { attack: 0.003, filterFreq: 1000 });
    if (isCrit) {
      this.sfxTone(880, 880, 0.1, 'sine', 0.018, t, { attack: 0.003, filterFreq: 3600 });
    }
  }

  playBossHit(isCrit = false): void {
    if (!this.allowSfx('boss-hit', isCrit ? 55 : 30)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.1, 0.07, t, 'lowpass', 1200, 200, 0.8);
    this.sfxTone(120, 48, 0.15, 'triangle', 0.08, t, { attack: 0.004, filterFreq: 600 });
    if (isCrit) {
      this.sfxTone(660, 880, 0.2, 'sine', 0.025, t, { attack: 0.004, filterFreq: 3000 });
    }
  }

  playPlayerHurt(): void {
    if (!this.allowSfx('hurt', 80)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.18, 0.06, t, 'lowpass', 900, 200, 0.8);
    this.sfxTone(240, 80, 0.2, 'triangle', 0.095, t, { attack: 0.004, filterFreq: 900 });
    this.sfxTone(120, 55, 0.22, 'sine', 0.075, t, { attack: 0.006, filterFreq: 400 });
  }

  playArmorHit(): void {
    if (!this.allowSfx('armor-hit', 70)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(980, 900, 0.12, 'triangle', 0.035, t, { attack: 0.003, filterFreq: 2800 });
    this.sfxTone(1470, 1400, 0.09, 'sine', 0.016, t + 0.01, {
      attack: 0.003,
      filterFreq: 4200,
    });
  }

  playArmorBreak(): void {
    if (!this.allowSfx('armor-break', 160)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.25, 0.06, t, 'bandpass', 2400, 1200, 1.1);
    this.sfxTone(420, 110, 0.25, 'triangle', 0.075, t, { attack: 0.004, filterFreq: 1400 });
    this.sfxTone(140, 60, 0.2, 'sine', 0.07, t, { attack: 0.005, filterFreq: 400 });
  }

  playEnemyDefeat(): void {
    if (!this.allowSfx('enemy-defeat', 45)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.12, 0.03, t, 'lowpass', 1200, 300, 0.8);
    this.sfxTone(420, 660, 0.18, 'sine', 0.05, t, { attack: 0.004, filterFreq: 2400 });
    this.sfxTone(660, 880, 0.2, 'sine', 0.032, t + 0.05, {
      attack: 0.004,
      filterFreq: 3000,
    });
  }

  playBossDefeat(): void {
    if (!this.allowSfx('boss-defeat', 500)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.gongAt(110, 2.2, 0.09, t, true);
    this.sfxNoise(0.4, 0.05, t, 'lowpass', 500, 100, 0.8, { long: true });
    this.bellAt(440, 1.2, 0.03, t + 0.5, true);
    this.bellAt(554.37, 1.2, 0.028, t + 0.72, true);
  }

  // --------------------------------------------------------------- UI / rooms

  playPickup(): void {
    if (!this.allowSfx('pickup', 35)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(587.33, 587.33, 0.1, 'sine', 0.04, t, { attack: 0.004, filterFreq: 3200 });
    this.sfxTone(880, 880, 0.14, 'sine', 0.032, t + 0.05, { attack: 0.004, filterFreq: 3600 });
  }

  playDoorOpen(): void {
    if (!this.allowSfx('door', 90)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.gongAt(110, 1.4, 0.055, t);
    this.sfxTone(293.66, 293.66, 0.28, 'sine', 0.038, t, {
      attack: 0.01,
      filterFreq: 2200,
    });
    this.sfxTone(440, 440, 0.32, 'triangle', 0.028, t + 0.08, {
      attack: 0.01,
      filterFreq: 2400,
    });
    this.sfxTone(587.33, 587.33, 0.36, 'sine', 0.028, t + 0.16, {
      attack: 0.01,
      filterFreq: 2800,
    });
  }

  playRoomLock(): void {
    if (!this.allowSfx('room-lock', 180)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(130, 120, 0.6, 'triangle', 0.055, t, { attack: 0.02, filterFreq: 500 });
    this.sfxTone(196, 194, 0.5, 'sine', 0.03, t, { attack: 0.02, filterFreq: 700 });
    this.sfxNoise(0.25, 0.035, t, 'lowpass', 600, 100, 0.8);
    this.sfxTone(880, 880, 0.08, 'sine', 0.015, t + 0.22, {
      attack: 0.003,
      filterFreq: 3600,
    });
  }

  playRoomUnlock(): void {
    if (!this.allowSfx('room-unlock', 180)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.gongAt(110, 1.2, 0.04, t);
    this.sfxTone(440, 440, 0.25, 'sine', 0.04, t, { attack: 0.006, filterFreq: 2800 });
    this.sfxTone(587.33, 587.33, 0.28, 'sine', 0.035, t + 0.08, {
      attack: 0.006,
      filterFreq: 3000,
    });
    this.sfxTone(880, 880, 0.32, 'sine', 0.03, t + 0.16, {
      attack: 0.006,
      filterFreq: 3400,
    });
  }

  playSkill(): void {
    if (!this.allowSfx('skill', 80)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(440, 880, 0.18, 'triangle', 0.05, t, { attack: 0.008, filterFreq: 2600 });
    this.sfxTone(660, 1320, 0.2, 'sine', 0.03, t + 0.04, {
      attack: 0.008,
      filterFreq: 3400,
    });
    this.sfxNoise(0.18, 0.018, t, 'bandpass', 2000, 4000, 0.8);
  }

  playBossRoar(): void {
    if (!this.allowSfx('boss-roar', 400)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(130, 55, 0.6, 'triangle', 0.1, t, { attack: 0.01, filterFreq: 500 });
    this.sfxTone(195, 75, 0.55, 'triangle', 0.065, t + 0.05, {
      attack: 0.01,
      filterFreq: 700,
    });
    this.sfxNoise(0.5, 0.05, t, 'lowpass', 800, 100, 0.8);
    this.gongAt(110, 1.6, 0.05, t);
  }

  playBossTelegraph(pattern: string): void {
    if (!this.allowSfx('boss-telegraph', 110)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const base =
      pattern === 'slam'
        ? 90
        : pattern === 'charge'
          ? 120
          : pattern === 'lanes'
            ? 140
            : pattern === 'sweep'
              ? 160
              : pattern === 'spiral'
                ? 180
                : 110;
    this.sfxTone(base, base * 0.9, 0.35, 'triangle', 0.045, t, {
      attack: 0.01,
      filterFreq: 700,
    });
    this.sfxTone(base * 2, base * 2.02, 0.2, 'sine', 0.02, t + 0.05, {
      attack: 0.006,
      filterFreq: 2600,
    });
    this.sfxNoise(0.2, 0.03, t, 'bandpass', 500, 200, 0.8);
  }

  playEnemyTelegraph(kind: string): void {
    if (!this.allowSfx(`enemy-telegraph-${kind}`, 85)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const base =
      kind === 'bilu'
        ? 130
        : kind === 'tathe'
          ? 170
          : kind === 'thaye'
            ? 150
            : kind === 'pritta'
              ? 110
              : 190;
    // Low dread swell + sharp tell so the wind-up cuts through the mix.
    this.sfxTone(base * 0.5, base * 0.45, 0.3, 'sine', 0.024, t, {
      attack: 0.012,
      filterFreq: 500,
    });
    this.sfxNoise(0.22, 0.022, t, 'lowpass', 620, 220, 0.8);
    this.sfxTone(base, base * 0.92, 0.16, 'triangle', 0.032, t, {
      attack: 0.006,
      filterFreq: 900,
    });
    this.sfxTone(base * 1.5, base * 1.5, 0.1, 'sine', 0.016, t + 0.03, {
      attack: 0.004,
      filterFreq: 2600,
    });
  }

  /** War-gong and drum heartbeat when the next enemy wave manifests. */
  playWaveWarning(waveIndex: number, totalWaves: number): void {
    if (!this.allowSfx('wave-warning', 220)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const lift = 1 + Math.min(2, waveIndex) * 0.06;
    this.gongAt(98 * lift, 1.7, 0.055, t);
    this.sfxTone(70, 50, 0.55, 'triangle', 0.06, t, { attack: 0.014, filterFreq: 320 });
    this.sfxNoise(0.55, 0.03, t, 'lowpass', 760, 180, 0.8);
    this.drumMusic(t, 0.05);
    this.drumMusic(t + 0.2, 0.035);
    if (totalWaves > 1 && waveIndex === totalWaves - 1) {
      // Final wave: add a bleak bell toll on top of the drums.
      this.bellAt(196 * lift, 1.0, 0.022, t + 0.26, true);
    }
  }

  playHazardWarning(): void {
    if (!this.allowSfx('hazard-warn', 250)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(220, 180, 0.25, 'triangle', 0.025, t, { attack: 0.01, filterFreq: 800 });
    this.sfxNoise(0.3, 0.018, t, 'lowpass', 600, 200, 0.8);
  }

  playChestOpen(): void {
    if (!this.allowSfx('chest', 120)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxNoise(0.18, 0.04, t, 'bandpass', 1200, 400, 0.9);
    this.sfxTone(330, 494, 0.18, 'triangle', 0.03, t, { attack: 0.006, filterFreq: 1800 });
    this.bellAt(659.25, 0.45, 0.032, t + 0.08);
    this.bellAt(880, 0.5, 0.028, t + 0.16);
  }

  playShrine(): void {
    if (!this.allowSfx('shrine', 200)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.bellAt(523.25, 0.8, 0.038, t);
    this.bellAt(659.25, 0.8, 0.034, t + 0.08);
    this.bellAt(783.99, 0.9, 0.03, t + 0.16);
    this.gongAt(110, 1.2, 0.03, t);
  }

  playUpgrade(): void {
    if (!this.allowSfx('upgrade', 120)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(523.25, 523.25, 0.15, 'sine', 0.04, t, { attack: 0.004, filterFreq: 3000 });
    this.sfxTone(659.25, 659.25, 0.15, 'sine', 0.036, t + 0.07, {
      attack: 0.004,
      filterFreq: 3200,
    });
    this.sfxTone(783.99, 783.99, 0.16, 'sine', 0.032, t + 0.14, {
      attack: 0.004,
      filterFreq: 3400,
    });
    this.bellAt(1046.5, 0.45, 0.025, t + 0.21);
  }

  playUnlock(): void {
    if (!this.allowSfx('unlock', 250)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.bellAt(392, 0.8, 0.038, t);
    this.bellAt(523.25, 0.8, 0.036, t + 0.1);
    this.bellAt(659.25, 0.9, 0.034, t + 0.2);
    this.gongAt(110, 1.4, 0.045, t);
  }

  playBlessingChosen(): void {
    if (!this.allowSfx('blessing', 120)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.sfxTone(392, 392, 0.55, 'sine', 0.03, t, { attack: 0.02, filterFreq: 2200 });
    this.sfxTone(493.88, 493.88, 0.55, 'sine', 0.026, t, { attack: 0.02, filterFreq: 2400 });
    this.sfxTone(587.33, 587.33, 0.55, 'sine', 0.024, t, { attack: 0.02, filterFreq: 2600 });
    this.bellAt(783.99, 0.7, 0.028, t + 0.08);
  }

  // ---------------------------------------------------------------- victory

  playGoldenRain(): void {
    if (!this.allowSfx('golden-rain', 1500)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [440, 493.88, 554.37, 659.25, 739.99, 880, 987.77, 1108.73];
    notes.forEach((freq, index) => {
      this.bellAt(freq, 1.5, 0.028, t + index * 0.13, true);
    });
    this.gongAt(110, 2.6, 0.055, t, true);
    this.gongAt(164.81, 2.2, 0.028, t + 0.55, true);
    this.sfxNoise(2.2, 0.012, t, 'bandpass', 2800, 5200, 0.8, { long: true });
  }

  playPagodaChime(index: number): void {
    if (!this.allowSfx('pagoda-chime', 10)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 880, 1046.5];
    const freq = notes[index % notes.length];
    this.bellAt(freq, 1.2, 0.032, t);
    this.gongAt(110, 1.4, 0.022, t);
  }

  playBuddhaChime(): void {
    if (!this.allowSfx('buddha-chime', 10)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.bellAt(392, 1.5, 0.032, t);
    this.bellAt(523.25, 1.4, 0.028, t + 0.1);
    this.gongAt(110, 1.8, 0.026, t);
  }

  playGameOver(): void {
    if (!this.allowSfx('gameover', 1000)) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.gongAt(110, 2.5, 0.07, t, true);
    this.sfxTone(220, 110, 1.2, 'triangle', 0.04, t + 0.1, {
      attack: 0.03,
      filterFreq: 900,
      long: true,
    });
    this.sfxTone(164.81, 82.41, 1.4, 'sine', 0.035, t + 0.3, {
      attack: 0.03,
      filterFreq: 600,
      long: true,
    });
    this.bellAt(196, 1.8, 0.02, t + 0.6, true);
  }
}

export const sfx = new SoundEngine();
