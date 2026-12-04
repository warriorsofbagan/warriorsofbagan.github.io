import Phaser from 'phaser';
import { sfx } from '../game/audio.ts';
import { getFlow } from '../game/fsm.ts';
import { markStorySeen } from '../game/saveData.ts';
import { ensureAllTextures } from '../game/textures.ts';
import {
  fitTextToBox,
  isTouchDevice,
  makeButton,
  makePanel,
  myTextCentered,
  PALETTE,
} from '../game/ui.ts';

interface StorySlide {
  titleMy: string;
  bodyMy: string;
  leftSprite: string;
  centerSprite: string;
  rightSprite: string;
}

const SLIDES: StorySlide[] = [
  {
    titleMy: '၁။ အနော်ရထာမင်းကြီး၏ ခေါ်ဆိုသံ',
    bodyMy:
      'ရှေးဟောင်းပုဂံပြည်ကြီးသည် စေတီပုထိုးများနှင့် ငြိမ်းချမ်းသာယာစွာ ထွန်းလင်းနေချိန်တွင် ' +
      'အနော်ရထာမင်းကြီးက နိုင်ငံတော်ကို ကာကွယ်ရန် ရဲစွမ်းသတ္တိရှိသော ပုဂံ့စစ်သည်တော်များနှင့် ရိုးရာနတ်သူရဲကောင်းများကို စုစည်းခေါ်ဆိုတော်မူခဲ့သည်။',
    leftSprite: 'hero-kyansittha-0',
    centerSprite: 'victory-pagoda',
    rightSprite: 'hero-shwe-nandar-0',
  },
  {
    titleMy: '၂။ မှောင်နက်ပယောဂဆရာ၏ အရိပ်',
    bodyMy:
      'သို့သော် စိတ်ကူးယဉ်ပုံပြင်လာ မှောင်နက်ပယောဂဆရာတစ်ဦးသည် ပုဂံမြို့ရိုးမှ ပုပ္ပားတောင်ခြေတိုင်အောင် ' +
      'ဘီလူး၊ တစ္ဆေ၊ သရဲ၊ ပြိတ္တာနှင့် ဝိဇ္ဇာများကို လွှတ်ထားပြီး လူသားတို့၏ အတွင်းစိတ်အပြစ်များဖြစ်သော မာန၊ လောဘနှင့် ဒေါသတို့ကို နှိုးဆွလိုက်လေသည်။',
    leftSprite: 'enemy-bilu-0',
    centerSprite: 'enemy-wizzar-0',
    rightSprite: 'boss-dawtha-0',
  },
  {
    titleMy: '၃။ ရွှေမိုးပြန်လည် ရွာသွန်းစေရန်',
    bodyMy:
      'အခန်း (၃) ခန်းကို ဖြတ်သန်း၍ အတွင်းရန်သူ ၃ ပါးကို အောင်နိုင်ပါက အမှောင်ကျိန်စာ ပြယ်ပျောက်ပြီး ' +
      'ပုဂံမြေပေါ် ရွှေမိုးရွာသွန်းကာ စေတီပုထိုးများနှင့် ဗုဒ္ဓရုပ်ပွားတော်များ ပြန်လည်တင့်တယ်စွာ ထွန်းလင်းလာမည်ဖြစ်သည်။',
    leftSprite: 'hero-thone-pan-hla-0',
    centerSprite: 'victory-buddha',
    rightSprite: 'hero-min-mahagiri-0',
  },
];

export class StoryScene extends Phaser.Scene {
  private slideIndex = 0;
  private leaving = false;

  private titleTxt!: Phaser.GameObjects.Text;
  private bodyTxt!: Phaser.GameObjects.Text;
  private pageTxt!: Phaser.GameObjects.Text;
  private leftImg!: Phaser.GameObjects.Image;
  private centerImg!: Phaser.GameObjects.Image;
  private rightImg!: Phaser.GameObjects.Image;

  constructor() {
    super('Story');
  }

  create(): void {
    this.slideIndex = 0;
    this.leaving = false;
    this.input.enabled = true;
    ensureAllTextures(this);
    sfx.setMusicMode('story');
    sfx.duckMusic(false);

    const W = this.scale.width;
    const H = this.scale.height;

    this.add.rectangle(W / 2, H / 2, W, H, 0x0f0816);

    myTextCentered(this, W / 2 - 70, 36, 'ပုဂံဇာတ်လမ်းအကျဉ်း — စစ်သည်တော်တို့၏ တာဝန်', {
      size: 21,
      bold: true,
      color: '#ffd859',
    });

    makeButton(this, W - 110, 36, 'ကျော်သွားမည် (Skip)', {
      width: 185,
      height: 38,
      fontSize: 13,
      fill: 0x2c1d38,
      hoverFill: 0x452c57,
      borderColor: 0x8e72ab,
      onClick: () => this.finishStory(),
    });

    // Main Story Card
    const boxW = W - 110;
    const boxTop = 70;
    const boxH = 392;
    const boxY = boxTop + boxH / 2;
    makePanel(this, W / 2, boxY, boxW, boxH, {
      fill: PALETTE.panelBg,
      fillAlpha: 0.96,
      borderColor: PALETTE.borderGold,
      radius: 26,
      borderWidth: 2,
    });

    // Visual diorama area inside top of card
    makePanel(this, W / 2, 138, boxW - 80, 108, {
      fill: 0x180e24,
      fillAlpha: 0.9,
      borderColor: 0x6f548c,
      borderWidth: 1,
      radius: 18,
      shadow: false,
    });
    this.leftImg = this.add.image(W / 2 - 140, 138, 'hero-kyansittha-0').setScale(2.0);
    this.centerImg = this.add.image(W / 2, 137, 'victory-pagoda').setScale(1.05);
    this.rightImg = this.add.image(W / 2 + 140, 138, 'hero-shwe-nandar-0').setScale(2.0);

    this.titleTxt = myTextCentered(this, W / 2, 202, '', {
      size: 19,
      bold: true,
      color: '#ffe07d',
      wrapWidth: boxW - 80,
      lineSpacing: 5,
    }).setOrigin(0.5, 0);
    fitTextToBox(this.titleTxt, boxW - 80, 54, 11);

    this.bodyTxt = myTextCentered(this, W / 2, 0, '', {
      size: 14,
      color: '#f8f2e8',
      wrapWidth: boxW - 100,
      lineSpacing: 9,
    }).setOrigin(0.5, 0);

    this.pageTxt = myTextCentered(this, 170, H - 48, '', {
      size: 14,
      bold: true,
      color: '#cbbbd9',
    });

    makeButton(this, W / 2 + 40, H - 48, isTouchDevice() ? 'ရှေ့ဆက်မည်' : 'ရှေ့ဆက်မည် (Space)', {
      width: 260,
      height: 48,
      fontSize: 17,
      fill: 0x6b2847,
      hoverFill: 0x8c355d,
      onClick: () => this.nextSlide(),
    });

    this.input.keyboard?.on('keydown-SPACE', () => this.nextSlide());
    this.input.keyboard?.on('keydown-ENTER', () => this.nextSlide());
    this.input.keyboard?.on('keydown-ESC', () => this.finishStory());

    this.renderSlide();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeAllListeners();
      this.input.keyboard?.resetKeys();
    });
  }

  private renderSlide(): void {
    const s = SLIDES[this.slideIndex];
    this.leftImg.setTexture(s.leftSprite);
    this.centerImg.setTexture(s.centerSprite);
    this.rightImg.setTexture(s.rightSprite);
    this.centerImg.setScale(s.centerSprite.startsWith('victory-') ? 1.0 : 2.0);
    this.titleTxt.setText(s.titleMy);
    fitTextToBox(this.titleTxt, this.scale.width - 190, 54, 11);
    this.bodyTxt
      .setText(s.bodyMy)
      .setY(this.titleTxt.y + this.titleTxt.displayHeight + 8);
    fitTextToBox(this.bodyTxt, this.scale.width - 210, 448 - this.bodyTxt.y, 9);
    this.pageTxt.setText(`စာမျက်နှာ ${this.slideIndex + 1} / ${SLIDES.length}`);
  }

  private nextSlide(): void {
    sfx.unlock();
    sfx.playPickup();
    if (this.slideIndex + 1 < SLIDES.length) {
      this.slideIndex += 1;
      this.renderSlide();
    } else {
      this.finishStory();
    }
  }

  private finishStory(): void {
    if (this.leaving) return;
    this.leaving = true;
    markStorySeen();
    getFlow().go(this, 'Hub');
  }
}
