import Phaser from 'phaser';
import { sfx } from '../game/audio.ts';
import { getFlow } from '../game/fsm.ts';
import { getHero } from '../game/heroes.ts';
import { getRun, startNewRun } from '../game/runState.ts';
import { ensureAllTextures } from '../game/textures.ts';
import { fitTextToBox, makeButton, makePanel, myTextCentered, PALETTE } from '../game/ui.ts';

interface GoldDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  alpha: number;
}

export class VictoryScene extends Phaser.Scene {
  private drops: GoldDrop[] = [];
  private rainGfx!: Phaser.GameObjects.Graphics;
  private leaving = false;

  constructor() {
    super('Victory');
  }

  create(): void {
    this.leaving = false;
    this.input.enabled = true;
    ensureAllTextures(this);
    sfx.setMusicMode('victory');
    sfx.duckMusic(false);
    sfx.playGoldenRain();

    const W = this.scale.width;
    const H = this.scale.height;
    const run = getRun();
    const hero = getHero(run.heroId);

    // Warm golden dawn sky over Bagan
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x281736, 0x281736, 0x805024, 0x805024, 1);
    sky.fillRect(0, 0, W, H);

    // Radiant sun halo behind central pagoda
    sky.fillStyle(0xffe066, 0.2);
    sky.fillCircle(W / 2, H * 0.52, 165);
    sky.fillStyle(0xffd54f, 0.25);
    sky.fillCircle(W / 2, H * 0.52, 105);

    // Bagan Earth Horizon
    sky.fillStyle(0x3a2016, 1);
    sky.fillRect(0, H * 0.72, W, H * 0.28);
    sky.fillStyle(0xd9a44e, 0.45);
    sky.fillRect(0, H * 0.72, W, 3);

    // Rising Pagodas (စေတီပုထိုးများ) & Buddha Statues (ဗုဒ္ဓရုပ်ပွားတော်များ)
    const monuments: { x: number; finalY: number; key: string; scale: number; delay: number }[] = [
      { x: 110, finalY: H * 0.64, key: 'victory-pagoda', scale: 1.05, delay: 120 },
      { x: 245, finalY: H * 0.67, key: 'victory-buddha', scale: 1.0, delay: 320 },
      { x: W / 2, finalY: H * 0.61, key: 'victory-pagoda', scale: 1.45, delay: 500 },
      { x: W - 245, finalY: H * 0.67, key: 'victory-buddha', scale: 1.0, delay: 320 },
      { x: W - 110, finalY: H * 0.64, key: 'victory-pagoda', scale: 1.05, delay: 120 },
    ];

    for (const m of monuments) {
      const sprite = this.add.image(m.x, H + 80, m.key).setScale(m.scale).setDepth(3).setAlpha(0.1);
      this.tweens.add({
        targets: sprite,
        y: m.finalY,
        alpha: 1,
        duration: 1300,
        delay: m.delay,
        ease: 'Back.Out',
      });
    }

    monuments.forEach((m, index) => {
      this.time.delayedCall(m.delay + 650, () => {
        if (this.leaving) return;
        if (m.key === 'victory-buddha') sfx.playBuddhaChime();
        else sfx.playPagodaChime(index);
      });
    });

    // Golden Rain (ရွှေမိုး)
    this.drops = Array.from({ length: 120 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      speed: 90 + Math.random() * 110,
      len: 8 + Math.random() * 12,
      alpha: 0.4 + Math.random() * 0.55,
    }));
    this.rainGfx = this.add.graphics().setDepth(5);

    // Victory Header & Poetic Narration
    const titleTxt = myTextCentered(this, W / 2, 24, 'ရွှေမိုးရွာသွန်းခြင်း — ပုဂံမြေ အောင်ပွဲ', {
      size: 28,
      bold: true,
      color: '#ffe47a',
      strokeColor: '#1f0d14',
      strokeThickness: 6,
      wrapWidth: W - 150,
      lineSpacing: 4,
    })
      .setOrigin(0.5, 0)
      .setDepth(10);
    fitTextToBox(titleTxt, W - 150, 62, 14);

    const panelW = W - 130;
    const panelTop = 92;
    const panelH = 150;
    makePanel(this, W / 2, panelTop + panelH / 2, panelW, panelH, {
      fill: PALETTE.panelDark,
      fillAlpha: 0.88,
      borderColor: PALETTE.borderGold,
      radius: 24,
      borderWidth: 2,
    }).setDepth(9);

    const narration = myTextCentered(
      this,
      W / 2,
      panelTop + 10,
      'မာန၊ လောဘနှင့် ဒေါသတည်းဟူသော အတွင်းရန်သူတို့ ငြိမ်းအေးသွားသည်နှင့်အမျှ မှောင်နက်ပယောဂဆရာ၏ အရိပ်အာဝါသသည် လွင့်ပျောက်သွားလေပြီ။\n' +
        'ရှေးဟောင်းပုဂံမြေတစ်ခွင် ရွှေမိုးများ ရွာသွန်းကာ စေတီပုထိုးများနှင့် ဗုဒ္ဓရုပ်ပွားတော်များ ထွန်းလင်းပေါ်ထွက်၍ နယ်မြေကို အစဉ်စောင့်ရှောက်တော်မူကြသည်။',
      {
        size: 13,
        color: '#fff6e5',
        wrapWidth: panelW - 50,
        lineSpacing: 8,
      },
    )
      .setOrigin(0.5, 0)
      .setDepth(10);
    fitTextToBox(narration, panelW - 50, panelH - 20, 9);

    const stats = myTextCentered(
      this,
      W / 2,
      panelTop + panelH + 14,
      `သူရဲကောင်း: ${hero.nameMy}   •   နှိမ်နင်းပြီး ရန်သူ: ${run.enemiesDefeated}   •   စုဆောင်းရွှေ: ${run.goldEarnedThisRun}`,
      {
        size: 13,
        bold: true,
        color: '#7ef2d4',
        wrapWidth: panelW - 30,
        lineSpacing: 3,
      },
    )
      .setOrigin(0.5, 0)
      .setDepth(10);
    fitTextToBox(stats, panelW - 30, 42, 9);

    // Buttons
    makeButton(this, W / 2 - 145, H - 52, 'ထပ်မံကစားမည်', {
      width: 240,
      height: 50,
      fontSize: 18,
      fill: 0x6b2847,
      hoverFill: 0x8c355d,
      onClick: () => {
        if (this.leaving) return;
        this.leaving = true;
        startNewRun(run.heroId, Date.now());
        getFlow().go(this, 'Hub');
      },
    }).setDepth(12);

    makeButton(this, W / 2 + 145, H - 52, 'မူလစာမျက်နှာ', {
      width: 240,
      height: 50,
      fontSize: 18,
      fill: 0x2c1d38,
      hoverFill: 0x3f2952,
      borderColor: 0x9b82b5,
      onClick: () => {
        if (this.leaving) return;
        this.leaving = true;
        getFlow().go(this, 'Title');
      },
    }).setDepth(12);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeAllListeners();
      this.input.keyboard?.resetKeys();
    });
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    const W = this.scale.width;
    const H = this.scale.height;

    this.rainGfx.clear();
    for (const d of this.drops) {
      d.y += d.speed * dt;
      d.x -= 12 * dt;
      if (d.y > H + 12) {
        d.y = -12;
        d.x = Math.random() * W;
      }
      if (d.x < -10) d.x = W + 8;
      this.rainGfx.lineStyle(2, 0xffe47a, d.alpha);
      this.rainGfx.lineBetween(d.x, d.y, d.x - 2, d.y + d.len);
    }
  }
}
