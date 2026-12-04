import Phaser from 'phaser';
import { sfx } from '../game/audio.ts';
import { getBossDef } from '../game/bosses.ts';
import { getFlow } from '../game/fsm.ts';
import { getHero } from '../game/heroes.ts';
import { getRun } from '../game/runState.ts';
import { ensureAllTextures } from '../game/textures.ts';
import {
  fitTextToBox,
  isTouchDevice,
  makeButton,
  makePanel,
  myTextCentered,
  PALETTE,
} from '../game/ui.ts';
import type { DialoguePayload } from '../game/types.ts';

const CHAPTER_INTROS: Record<number, { title: string; body: string }> = {
  1: {
    title: 'အခန်း (၁) — ပုဂံမြို့ရိုးအစွန်း အမှောင်ရိပ်',
    body:
      'မှောင်နက်ပယောဂဆရာ၏ ကျိန်စာသည် ရှေးဟောင်းပုဂံမြေပေါ်သို့ ကျရောက်လာခဲ့ပြီ။ ' +
      'အခန်းငယ် ၅ ခန်းကို ဖြတ်သန်း၍ ဘီလူး၊ တစ္ဆေနှင့် သရဲများကို ကျော်လွှားပြီး အတွင်းစိတ်၏ ပထမဆုံး ရန်သူ "မာန" ကို ရင်ဆိုင်အောင်နိုင်ပါ။',
  },
  2: {
    title: 'အခန်း (၂) — ပုပ္ပားနှင့် ဧရာဝတီကြား စမ်းသပ်မှု',
    body:
      'ပထမအခန်းကို ကျော်ဖြတ်နိုင်ခဲ့ပြီဖြစ်သော်လည်း အမှောင်ပယောဂသည် ပိုမိုနက်ရှိုင်းလာသည်။ ' +
      'ပြိတ္တာများနှင့် အထူးရန်သူအုပ်စုတို့ကြားမှ မိမိစိတ်တွင်းရှိ "လောဘ" ကို ရှာဖွေအောင်နိုင်ရန် ရှေ့သို့ ချီတက်ပါ။',
  },
  3: {
    title: 'အခန်း (၃) — မှော်နက်နန်းတော်ပျက်နှင့် ရွှေမိုးကတိ',
    body:
      'နောက်ဆုံးအခန်းသို့ ရောက်ရှိလာပြီ။ ဝိဇ္ဇာဆရာများ စောင့်ကြပ်နေသော အမှောင်နယ်မြေအတွင်း ' +
      'နောက်ဆုံးအတွင်းရန်သူ "ဒေါသ" ကို ငြိမ်းအေးစေနိုင်ပါက ပုဂံတစ်ခွင် ရွှေမိုးရွာသွန်း၍ စေတီပုထိုးများ ထွန်းလင်းလာပေမည်။',
  },
};

export class DialogueScene extends Phaser.Scene {
  private payload!: DialoguePayload;
  private advancing = false;

  constructor() {
    super('Dialogue');
  }

  init(data: DialoguePayload): void {
    this.payload = data ?? { mode: 'chapter-intro', chapter: 1, nextState: 'DungeonRoom' };
  }

  create(): void {
    this.advancing = false;
    this.input.enabled = true;
    ensureAllTextures(this);
    sfx.setMusicMode(this.payload.mode === 'pre-boss' ? 'boss' : 'story');

    const W = this.scale.width;
    const H = this.scale.height;
    const run = getRun();
    const hero = getHero(run.heroId);

    this.add.rectangle(W / 2, H / 2, W, H, 0x100816);

    const boxW = W - 120;
    const boxTop = 72;
    const boxH = 372;
    const boxY = boxTop + boxH / 2;
    makePanel(this, W / 2, boxY, boxW, boxH, {
      fill: PALETTE.panelBg,
      fillAlpha: 0.96,
      borderColor: PALETTE.borderGold,
      radius: 26,
      borderWidth: 2,
    });

    let title = '';
    let body = '';
    let speaker = hero.nameMy;
    let portraitKey = `hero-${hero.id}-0`;
    let portraitScale = 2.4;

    if (this.payload.mode === 'chapter-intro') {
      const info = CHAPTER_INTROS[this.payload.chapter] ?? CHAPTER_INTROS[1];
      title = info.title;
      body = info.body;
    } else if (this.payload.mode === 'pre-boss' && this.payload.bossKind) {
      const boss = getBossDef(this.payload.bossKind);
      title = `မိမိကိုယ်ကို ရှာဖွေခြင်း — ${boss.flawMy}`;
      body = `${boss.reflectionMy}\n\n${boss.tauntMy}`;
      speaker = boss.nameMy;
      portraitKey = `boss-${boss.kind}-0`;
      portraitScale = 2.0;
    } else if (this.payload.mode === 'post-boss' && this.payload.bossKind) {
      const boss = getBossDef(this.payload.bossKind);
      title = `${boss.flawMy} ငြိမ်းအေးသွားပြီ`;
      body = boss.defeatMy;
      speaker = hero.nameMy;
    }

    this.add.circle(W / 2, 128, 44, 0x261736).setStrokeStyle(2, PALETTE.borderGold);
    this.add.image(W / 2, 128, portraitKey).setScale(portraitScale);

    const titleTxt = myTextCentered(this, W / 2, 180, title, {
      size: 19,
      bold: true,
      color: '#ffd859',
      wrapWidth: boxW - 60,
      lineSpacing: 5,
    }).setOrigin(0.5, 0);
    fitTextToBox(titleTxt, boxW - 60, 68, 12);

    const speakerTxt = myTextCentered(
      this,
      W / 2,
      titleTxt.y + titleTxt.displayHeight + 2,
      speaker,
      {
        size: 13,
        color: '#7ef2d4',
        wrapWidth: boxW - 80,
      },
    ).setOrigin(0.5, 0);
    fitTextToBox(speakerTxt, boxW - 80, 32, 9);

    const bodyTxt = myTextCentered(
      this,
      W / 2,
      speakerTxt.y + speakerTxt.displayHeight + 8,
      body,
      {
        size: 14,
        color: '#f8f2e8',
        wrapWidth: boxW - 90,
        lineSpacing: 9,
      },
    ).setOrigin(0.5, 0);
    fitTextToBox(bodyTxt, boxW - 90, 434 - bodyTxt.y, 9);

    makeButton(this, W / 2, H - 56, isTouchDevice() ? 'ရှေ့ဆက်မည်' : 'ရှေ့ဆက်မည် (Space)', {
      width: 260,
      height: 50,
      fontSize: 18,
      fill: 0x5c2642,
      hoverFill: 0x7d355a,
      onClick: () => this.proceed(),
    });

    this.input.keyboard?.once('keydown-SPACE', () => this.proceed());
    this.input.keyboard?.once('keydown-ENTER', () => this.proceed());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeAllListeners();
      this.input.keyboard?.resetKeys();
    });
  }

  private proceed(): void {
    if (this.advancing) return;
    this.advancing = true;
    sfx.playPickup();
    getFlow().go(this, this.payload.nextState, this.payload.nextData);
  }
}
