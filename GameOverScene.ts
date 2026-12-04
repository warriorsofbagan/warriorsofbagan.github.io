import Phaser from 'phaser';
import { sfx } from '../game/audio.ts';
import { getFlow } from '../game/fsm.ts';
import { getHero } from '../game/heroes.ts';
import { getRun, startNewRun } from '../game/runState.ts';
import { ensureAllTextures } from '../game/textures.ts';
import { fitTextToBox, makeButton, makePanel, myTextCentered, PALETTE } from '../game/ui.ts';

export class GameOverScene extends Phaser.Scene {
  private leaving = false;

  constructor() {
    super('GameOver');
  }

  create(): void {
    this.leaving = false;
    this.input.enabled = true;
    ensureAllTextures(this);
    sfx.setMusicMode('gameover');
    sfx.duckMusic(false);
    sfx.playGameOver();

    const W = this.scale.width;
    const H = this.scale.height;
    const run = getRun();
    const hero = getHero(run.heroId);

    this.add.rectangle(W / 2, H / 2, W, H, 0x0e0712);

    makePanel(this, W / 2, 250, W - 220, 300, {
      fill: PALETTE.panelBg,
      fillAlpha: 0.95,
      borderColor: 0x993d50,
      radius: 26,
      borderWidth: 2,
    });

    const titleTxt = myTextCentered(this, W / 2, 116, 'စစ်သည်တော် ကျဆုံးသွားပြီ', {
      size: 30,
      bold: true,
      color: '#ff6b7a',
      strokeColor: '#120816',
      strokeThickness: 6,
      wrapWidth: W - 300,
      lineSpacing: 4,
    }).setOrigin(0.5, 0);
    fitTextToBox(titleTxt, W - 300, 60, 14);

    this.add.image(W / 2, 212, `hero-${hero.id}-0`).setScale(2.0).setAlpha(0.75);

    const stats = myTextCentered(
      this,
      W / 2,
      262,
      `သူရဲကောင်း: ${hero.nameMy}\nရောက်ရှိခဲ့သော အခန်း: (${run.chapter}/3)  •  နှိမ်နင်းပြီး ရန်သူ: ${run.enemiesDefeated}  •  ရွှေ: ${run.goldEarnedThisRun}`,
      {
        size: 14,
        color: '#f2e6f7',
        wrapWidth: W - 300,
        lineSpacing: 9,
      },
    ).setOrigin(0.5, 0);
    fitTextToBox(stats, W - 300, 84, 9);

    makeButton(this, W / 2 - 140, H - 100, 'ပြန်လည်ကြိုးစားမည်', {
      width: 240,
      height: 52,
      fontSize: 18,
      fill: 0x6b2847,
      hoverFill: 0x8c355d,
      onClick: () => {
        if (this.leaving) return;
        this.leaving = true;
        startNewRun(run.heroId, Date.now());
        getFlow().go(this, 'Dialogue', {
          mode: 'chapter-intro',
          chapter: 1,
          nextState: 'DungeonRoom',
        });
      },
    });

    makeButton(this, W / 2 + 140, H - 100, 'သူရဲကောင်း ရွေးမည်', {
      width: 240,
      height: 52,
      fontSize: 18,
      fill: 0x2c1d38,
      hoverFill: 0x3f2952,
      borderColor: 0x8a70a6,
      onClick: () => {
        if (this.leaving) return;
        this.leaving = true;
        getFlow().go(this, 'Hub');
      },
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeAllListeners();
      this.input.keyboard?.resetKeys();
    });
  }
}
