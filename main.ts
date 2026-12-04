import './style.css';
import Phaser from 'phaser';
import { sfx } from './game/audio.ts';
import { getFlow } from './game/fsm.ts';
import { DialogueScene } from './scenes/DialogueScene.ts';
import { DungeonRoomScene } from './scenes/DungeonRoomScene.ts';
import { GameOverScene } from './scenes/GameOverScene.ts';
import { HubScene } from './scenes/HubScene.ts';
import { StoryScene } from './scenes/StoryScene.ts';
import { TitleScene } from './scenes/TitleScene.ts';
import { VictoryScene } from './scenes/VictoryScene.ts';

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

async function waitForBurmeseFonts(): Promise<void> {
  if (!('fonts' in document)) return;

  // Google Fonts serves Noto Sans Myanmar as unicode-range subsets. A plain
  // document.fonts.load() only pulls the default subset, so Phaser could
  // rasterise Burmese text with a fallback font (showing tofu boxes) before
  // the Myanmar subset arrived. Passing an explicit Myanmar sample forces the
  // browser to load every subset those glyphs need.
  const myanmarSample = Array.from({ length: 0xa0 }, (_, i) => String.fromCharCode(0x1000 + i)).join('');

  try {
    await Promise.all([
      document.fonts.load('400 16px "Noto Sans Myanmar"', myanmarSample),
      document.fonts.load('700 16px "Noto Sans Myanmar"', myanmarSample),
      document.fonts.load('600 16px "Noto Sans Myanmar"', myanmarSample),
    ]);
    await document.fonts.ready;

    // Give the browser two frames to actually apply the freshly loaded face to
    // canvas contexts before Phaser bakes its text textures.
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
  } catch {
    // Fallback gracefully to system Myanmar Unicode font if offline
  }
}

async function boot(): Promise<void> {
  // Web Audio must be unlocked by a real user gesture. Installing this before
  // the font await means a click during loading still starts the music cleanly.
  sfx.installUnlockListeners();
  await waitForBurmeseFonts();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'app',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0d0810',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [
      TitleScene,
      StoryScene,
      HubScene,
      DialogueScene,
      DungeonRoomScene,
      VictoryScene,
      GameOverScene,
    ],
  };

  getFlow().reset();
  const game = new Phaser.Game(config);
  game.canvas?.addEventListener('contextmenu', (e) => e.preventDefault());
}

void boot();
