import Phaser from 'phaser';
import { sfx } from '../game/audio.ts';
import { getFlow } from '../game/fsm.ts';
import { loadSaveProfile } from '../game/saveData.ts';
import { ensureAllTextures } from '../game/textures.ts';
import {
  fitTextToBox,
  isTouchDevice,
  makeButton,
  makePanel,
  myTextCentered,
  myTextStack,
  PALETTE,
} from '../game/ui.ts';

const DISCLAIMER_MY =
  'အသိပေးချက် — ဤဂိမ်းရှိ မှောင်နက်ပယောဂဆရာ ဇာတ်လမ်းသည် စိတ်ကူးယဉ်ပုံပြင်သာ ဖြစ်သည်။ ' +
  'သူရဲကောင်းများနှင့် ၃၇ မင်းနတ်များသည် ပုဂံနှင့် ဆက်စပ်သော မြန်မာ့ရိုးရာဒဏ္ဍာရီများမှ ဆင်းသက်လာပြီး ' +
  'ပုဂံသည် မြန်မာနိုင်ငံရှိ ရှေးဟောင်းသမိုင်းဝင်မြို့တစ်မြို့ အမှန်တကယ် ဖြစ်ပါသည်။';

const DISCLAIMER_EN =
  'Notice — The dark sorcerer plot is fictional. The heroes and 37 Nats draw from authentic ' +
  'Burmese folklore tied to Bagan, and Bagan is a real ancient city in Myanmar.';

const TAGLINE = 'ရှေးဟောင်းပုဂံမြေနှင့် ရွှေမိုးအောက် သူရဲကောင်းများ';

/** Brand crest shipped in `public/icons.svg`; also used by the title screen. */
const LOGO_KEY = 'game-logo';
const LOGO_SIZE = 144;

interface RainMote {
  x: number;
  y: number;
  speed: number;
  len: number;
  alpha: number;
}

export class TitleScene extends Phaser.Scene {
  private motes: RainMote[] = [];
  private rainGfx!: Phaser.GameObjects.Graphics;
  private crestMaskGfx?: Phaser.GameObjects.Graphics;
  private starting = false;

  constructor() {
    super('Title');
  }

  preload(): void {
    // Brand crest (Burmese + English wordmark) supplied as `public/icons.svg`.
    // BASE_URL keeps the path correct for both the dev server and the
    // relative build used on GitHub Pages.
    if (!this.textures.exists(LOGO_KEY)) {
      this.load.svg(LOGO_KEY, `${import.meta.env.BASE_URL}icons.svg`, {
        width: LOGO_SIZE * 2,
        height: LOGO_SIZE * 2,
      });
    }
  }

  create(): void {
    this.starting = false;
    this.input.enabled = true;
    ensureAllTextures(this);
    sfx.setMusicMode('title');
    sfx.duckMusic(false);

    const W = this.scale.width;
    const H = this.scale.height;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x140b1f, 0x140b1f, 0x2c172b, 0x2c172b, 1);
    bg.fillRect(0, 0, W, H);

    bg.fillStyle(0x4a2232, 0.45);
    bg.fillEllipse(W / 2, H * 0.72, W * 0.9, 170);
    bg.fillStyle(0x160c18, 0.9);
    bg.fillRect(0, H * 0.75, W, H * 0.25);

    [95, 215, 745, 865].forEach((sx, idx) => {
      const scale = idx === 1 || idx === 2 ? 1.1 : 0.82;
      this.add.image(sx, H * 0.67, 'victory-pagoda').setScale(scale).setAlpha(0.3);
    });
    this.add.image(W / 2, H * 0.66, 'prop-stupa').setScale(1.65).setAlpha(0.4);

    this.motes = Array.from({ length: 75 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      speed: 35 + Math.random() * 60,
      len: 4 + Math.random() * 8,
      alpha: 0.2 + Math.random() * 0.5,
    }));
    this.rainGfx = this.add.graphics().setDepth(2);

    // Measured header stack: the crest, tagline and disclaimer can never
    // collide, and the buttons below are positioned from the real box bottom.
    const header = this.createHeader(W / 2, 8);

    const tagline = myTextCentered(this, W / 2, header.bottom + 8, TAGLINE, {
      size: 12,
      color: '#d9c8e8',
      wrapWidth: W - 140,
      lineSpacing: 4,
    }).setOrigin(0.5, 0);
    tagline.setDepth(5);
    fitTextToBox(tagline, W - 140, 34, 9);

    // Disclaimer Box (measured height, strict vertical separation, zero overlap)
    const boxW = W - 110;
    const boxTop = tagline.y + tagline.displayHeight + 12;
    const discMy = myTextCentered(this, W / 2, boxTop + 10, DISCLAIMER_MY, {
      size: 12,
      color: '#fff6e8',
      wrapWidth: boxW - 48,
      lineSpacing: 6,
    }).setOrigin(0.5, 0);
    fitTextToBox(discMy, boxW - 48, 88, 10);
    const discEn = myTextCentered(
      this,
      W / 2,
      discMy.y + discMy.displayHeight + 6,
      DISCLAIMER_EN,
      {
        size: 11,
        color: '#cbbbd9',
        wrapWidth: boxW - 48,
        lineSpacing: 4,
      },
    ).setOrigin(0.5, 0);
    fitTextToBox(discEn, boxW - 48, 54, 9);
    discMy.setDepth(5);
    discEn.setDepth(5);

    const boxH = discEn.y + discEn.displayHeight + 10 - boxTop;
    const boxY = boxTop + boxH / 2;
    makePanel(this, W / 2, boxY, boxW, boxH, {
      fill: PALETTE.panelBg,
      fillAlpha: 0.93,
      borderColor: PALETTE.borderGold,
      radius: 24,
      borderWidth: 2,
    }).setDepth(4);

    const touch = isTouchDevice();
    const boxBottom = boxTop + boxH;
    const startBtnY = boxBottom + 44;
    makeButton(this, W / 2, startBtnY, 'စတင်ကစားမည်', {
      width: 280,
      height: 58,
      fontSize: 21,
      fill: 0x5c2642,
      hoverFill: 0x7d355a,
      subText: touch ? 'နှိပ်၍ စတင်ပါ' : 'Space / Enter',
      onClick: () => this.beginFlow(false),
    }).setDepth(6);

    const storyBtnY = startBtnY + 29 + 10 + 20;
    makeButton(this, W / 2, storyBtnY, 'ပုဂံဇာတ်လမ်းအကျဉ်း (Story)', {
      width: 250,
      height: 40,
      fontSize: 14,
      fill: 0x2b1b38,
      hoverFill: 0x3f2952,
      borderColor: 0x8e72ab,
      onClick: () => this.beginFlow(true),
    }).setDepth(6);

    const helpTxt = myTextCentered(
      this,
      W / 2,
      storyBtnY + 30,
      touch
        ? 'ဘယ်ဘက်ကို ထိထားပြီး ရွေ့ပါ  •  ညာဘက်ခလုတ်ဖြင့် ပစ်ပါ\nခလုတ်များကို နှိပ်ရုံဖြင့် စွမ်းရည်နှင့် လက်နက်ကို အသုံးပြုနိုင်သည်'
        : 'WASD / မြား — ရွေ့လျား  •  မောက်စ် / J — ပစ်ခတ်\nSpace — စွမ်းရည်  •  Q — အလိုအလျောက်ချိန်  •  P — အကူအညီ',
      {
        size: 11.5,
        color: '#b8a6cc',
        wrapWidth: W - 120,
        lineSpacing: 3,
      },
    ).setOrigin(0.5, 0);
    fitTextToBox(helpTxt, W - 120, 48, 9);
    helpTxt.setDepth(5);

    const onKey = () => this.beginFlow(false);
    this.input.keyboard?.once('keydown-SPACE', onKey);
    this.input.keyboard?.once('keydown-ENTER', onKey);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeAllListeners();
      this.input.keyboard?.resetKeys();
      this.crestMaskGfx?.destroy();
      this.crestMaskGfx = undefined;
    });
  }

  /**
   * Draws the brand crest from `public/icons.svg`. If the SVG cannot be
   * decoded, falls back to a plain Unicode title stack so the screen is never
   * blank or left with a broken image.
   */
  private createHeader(cx: number, top: number): { bottom: number } {
    if (!this.textures.exists(LOGO_KEY)) {
      const stack = myTextStack(this, cx, top + 2, [
        {
          text: 'ပုဂံ့စစ်သည်',
          opts: {
            size: 38,
            bold: true,
            color: '#ffd859',
            strokeColor: '#1a0a18',
            strokeThickness: 8,
          },
          gapAfter: 2,
        },
        {
          text: 'WARRIORS OF BAGAN',
          opts: {
            size: 13,
            bold: true,
            color: '#f2d8ff',
            strokeColor: '#120814',
            strokeThickness: 4,
          },
          gapAfter: 0,
        },
      ]);
      stack.texts.forEach((t) => t.setDepth(5));
      return { bottom: stack.bottom };
    }

    const cy = top + LOGO_SIZE / 2;

    // Warm halo behind the crest, breathing slowly. Several faint circles
    // stack into a soft gradient so the glow has no hard edge.
    const glow = this.add.graphics().setDepth(2);
    for (let i = 0; i < 7; i += 1) {
      glow.fillStyle(0xe6b64c, 0.02);
      glow.fillCircle(cx, cy, LOGO_SIZE * (0.78 - i * 0.045));
    }
    this.tweens.add({
      targets: glow,
      alpha: { from: 0.65, to: 1 },
      duration: 3000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    const crest = this.add
      .image(cx, cy, LOGO_KEY)
      .setDisplaySize(LOGO_SIZE, LOGO_SIZE)
      .setDepth(3);
    // The crest is painted art, so smooth it instead of using the game-wide
    // nearest-neighbour pixel filter.
    crest.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);

    // The source is a circular emblem on a black square; a matching circular
    // mask removes the square corners without cropping the artwork.
    const maskGfx = this.make.graphics({ x: 0, y: 0 });
    maskGfx.fillStyle(0xffffff, 1);
    maskGfx.fillCircle(cx, cy, LOGO_SIZE / 2 - 1);
    crest.setMask(maskGfx.createGeometryMask());
    this.crestMaskGfx = maskGfx;

    const ring = this.add.graphics().setDepth(4);
    ring.lineStyle(2, PALETTE.borderGold, 0.55);
    ring.strokeCircle(cx, cy, LOGO_SIZE / 2 - 1);
    ring.lineStyle(1, 0xfff0c0, 0.22);
    ring.strokeCircle(cx, cy, LOGO_SIZE / 2 - 5);

    return { bottom: top + LOGO_SIZE };
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    const W = this.scale.width;
    const H = this.scale.height;

    this.rainGfx.clear();
    for (const m of this.motes) {
      m.y += m.speed * dt;
      m.x -= 6 * dt;
      if (m.y > H + 10) {
        m.y = -10;
        m.x = Math.random() * W;
      }
      if (m.x < -10) m.x = W + 5;
      this.rainGfx.lineStyle(1.5, 0xffd859, m.alpha);
      this.rainGfx.lineBetween(m.x, m.y, m.x - 1.5, m.y + m.len);
    }
  }

  private beginFlow(forceStory: boolean): void {
    if (this.starting) return;
    this.starting = true;
    sfx.unlock();
    sfx.playPickup();
    const profile = loadSaveProfile();
    if (forceStory || !profile.storySeen) {
      getFlow().go(this, 'Story');
    } else {
      getFlow().go(this, 'Hub');
    }
  }
}
