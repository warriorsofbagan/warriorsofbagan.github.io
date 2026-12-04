import Phaser from 'phaser';
import { sfx, type MusicMode } from './audio.ts';
import type { GameState } from './types.ts';

/**
 * Allowed scene transitions. Anything not listed is rejected so the game can
 * never drift into an undefined state (anti-soft-lock).
 */
const ALLOWED: Record<GameState, GameState[]> = {
  Title: ['Story', 'Hub'],
  Story: ['Hub'],
  Hub: ['Title', 'Story', 'Dialogue'],
  DungeonRoom: ['DungeonRoom', 'Dialogue', 'Victory', 'GameOver', 'Hub'],
  Dialogue: ['Dialogue', 'DungeonRoom', 'Hub', 'Title', 'Victory', 'GameOver'],
  Victory: ['Hub', 'Title'],
  GameOver: ['Dialogue', 'Hub'],
};

// DungeonRoom picks its own mood in create() (combat / elite / boss / shrine),
// so the transition leaves it null instead of flashing "exploration" first.
const MUSIC_BY_STATE: Record<GameState, MusicMode | null> = {
  Title: 'title',
  Story: 'story',
  Hub: 'hub',
  Dialogue: 'dialogue',
  DungeonRoom: null,
  Victory: 'victory',
  GameOver: 'gameover',
};

class FlowController {
  private current: GameState = 'Title';

  get state(): GameState {
    return this.current;
  }

  reset(): void {
    this.current = 'Title';
  }

  go(scene: Phaser.Scene, target: GameState, data?: object): void {
    if (!ALLOWED[this.current].includes(target)) {
      console.warn(`[Flow] illegal transition ${this.current} -> ${target}; ignored.`);
      return;
    }

    this.current = target;
    sfx.onSceneTransition();
    const music = MUSIC_BY_STATE[target];
    if (music) sfx.setMusicMode(music);
    scene.input.keyboard?.resetKeys();
    scene.input.enabled = false;

    // Ensure only one gameplay/overlay scene is ever active (strict FSM).
    for (const active of scene.scene.manager.getScenes(true)) {
      const key = active.sys.settings.key;
      if (key !== target && key !== scene.sys.settings.key) {
        scene.scene.stop(key);
      }
    }

    scene.scene.start(target, data ?? {});
  }
}

const flow = new FlowController();

export function getFlow(): FlowController {
  return flow;
}
