import Phaser from 'phaser';
import { sfx } from './audio.ts';
import { applyBlessingToRun, BLESSINGS, pickThreeBlessings } from './blessings.ts';
import { getFlow } from './fsm.ts';
import { getHero } from './heroes.ts';
import { Rng } from './rng.ts';
import { getRun } from './runState.ts';
import {
  fitTextToBox,
  isTouchDevice,
  makeButton,
  makePanel,
  myTextCentered,
  PALETTE,
  spawnFloatingText,
} from './ui.ts';
import { getWeapon, RARITY_LABEL_MY } from './weapons.ts';
import type { BlessingDef } from './types.ts';

export function showBlessingModal(
  scene: Phaser.Scene,
  rng: Rng,
  onDone: (chosen: BlessingDef) => void,
): Phaser.GameObjects.Container {
  const W = scene.scale.width;
  const H = scene.scale.height;
  const run = getRun();
  const choices = pickThreeBlessings(rng, run.blessings);

  const container = scene.add.container(0, 0).setScrollFactor(0).setDepth(210);
  const backdrop = scene.add
    .rectangle(W / 2, H / 2, W, H, 0x09040d, 0.78)
    .setInteractive();
  const title = myTextCentered(scene, W / 2, 64, 'ပုဂံဆုလာဘ် ရွေးချယ်ပါ (Bagan Blessing)', {
    size: 23,
    bold: true,
    color: '#ffd859',
    strokeColor: '#120816',
    strokeThickness: 5,
    wrapWidth: W - 180,
    lineSpacing: 4,
  }).setOrigin(0.5, 0);
  fitTextToBox(title, W - 180, 50, 12);
  const sub = myTextCentered(
    scene,
    W / 2,
    title.y + title.displayHeight + 4,
    isTouchDevice()
      ? 'ကတ်တစ်ခုကို နှိပ်ပြီး ဆုလာဘ်ကို ရွေးချယ်ပါ'
      : 'ကတ်တစ်ခုကို နှိပ်၍ သို့မဟုတ် [1 / 2 / 3] ဖြင့် ရွေးချယ်ပါ',
    {
      size: 12.5,
      color: '#d4c4e3',
      wrapWidth: W - 220,
    },
  ).setOrigin(0.5, 0);
  fitTextToBox(sub, W - 220, 30, 9);

  container.add([backdrop, title, sub]);

  const cardW = 248;
  const cardH = 240;
  const gap = 22;
  const startX = W / 2 - (cardW + gap);

  let picked = false;
  const choose = (def: BlessingDef) => {
    if (picked) return;
    picked = true;
    applyBlessingToRun(run, def.id);
    sfx.playBlessingChosen();
    scene.input.keyboard?.off('keydown-ONE');
    scene.input.keyboard?.off('keydown-TWO');
    scene.input.keyboard?.off('keydown-THREE');
    container.destroy();
    spawnFloatingText(scene, W / 2, H / 2, `${def.nameMy} ရရှိပြီး!`, def.accentHex, 18);
    onDone(def);
  };

  choices.forEach((def, idx) => {
    const cx = startX + idx * (cardW + gap);
    const cy = 290;
    const cardGroup = scene.add.container(cx, cy);

    const card = makePanel(scene, 0, 0, cardW, cardH, {
      fill: PALETTE.panelBg,
      fillAlpha: 0.97,
      borderColor: def.accentColor,
      radius: 24,
      borderWidth: 2,
    });
    const hit = scene.add.zone(0, 0, cardW, cardH).setOrigin(0.5).setInteractive({ useHandCursor: true });

    const keyTag = myTextCentered(scene, 0, -104, isTouchDevice() ? '✦' : `[${idx + 1}]`, {
      size: 12,
      bold: true,
      color: '#bfb2cc',
    });
    const iconOrb = scene.add.circle(0, -60, 22, def.accentColor, 0.28).setStrokeStyle(2, def.accentColor);
    const nameTxt = myTextCentered(scene, 0, -30, def.nameMy, {
      size: 16,
      bold: true,
      color: def.accentHex,
      wrapWidth: cardW - 32,
      lineSpacing: 3,
    }).setOrigin(0.5, 0);
    fitTextToBox(nameTxt, cardW - 32, 42, 10);
    const descTxt = myTextCentered(scene, 0, 18, def.descMy, {
      size: 12.5,
      color: '#f5eefb',
      wrapWidth: cardW - 32,
      lineSpacing: 6,
    }).setOrigin(0.5, 0);
    fitTextToBox(descTxt, cardW - 32, cardH / 2 - 22 - descTxt.y, 9);

    hit.on('pointerover', () => cardGroup.setScale(1.035));
    hit.on('pointerout', () => cardGroup.setScale(1));
    hit.on('pointerdown', () => cardGroup.setScale(0.975));
    hit.on('pointerup', () => {
      cardGroup.setScale(1.035);
      choose(def);
    });

    cardGroup.add([card, keyTag, iconOrb, nameTxt, descTxt, hit]);
    container.add(cardGroup);
  });

  scene.input.keyboard?.once('keydown-ONE', () => choices[0] && choose(choices[0]));
  scene.input.keyboard?.once('keydown-TWO', () => choices[1] && choose(choices[1]));
  scene.input.keyboard?.once('keydown-THREE', () => choices[2] && choose(choices[2]));

  return container;
}

export function showPauseHelpModal(
  scene: Phaser.Scene,
  onResume: () => void,
): Phaser.GameObjects.Container {
  const W = scene.scale.width;
  const H = scene.scale.height;
  const run = getRun();
  const hero = getHero(run.heroId);
  const wpn = getWeapon(run.weaponId);
  const rarity = RARITY_LABEL_MY[wpn.rarity];

  const container = scene.add.container(0, 0).setScrollFactor(0).setDepth(220);
  const bg = scene.add.rectangle(W / 2, H / 2, W, H, 0x08040d, 0.82).setInteractive();

  const panelW = 640;
  const panelH = 380;
  const panel = makePanel(scene, W / 2, H / 2, panelW, panelH, {
    fill: PALETTE.panelDark,
    fillAlpha: 0.98,
    borderColor: PALETTE.borderGold,
    radius: 26,
    borderWidth: 2,
  });

  const header = myTextCentered(scene, W / 2, 94, 'ခေတ္တရပ်နားခြင်းနှင့် ထိန်းချုပ်မှုအကူအညီ', {
    size: 20,
    bold: true,
    color: '#ffd859',
    wrapWidth: panelW - 40,
    lineSpacing: 4,
  }).setOrigin(0.5, 0);
  fitTextToBox(header, panelW - 40, 44, 11);

  const controlsCopy = isTouchDevice()
    ? 'ဘယ်ဘက်ကို ထိထားပြီး ရွေ့ပါ   •   ညာဘက်ခလုတ်ဖြင့် ပစ်ပါ\n' +
      'စွမ်း — အထူးစွမ်းရည်   •   ယူ — သေတ္တာ/ဘုရားကျောင်း/လက်နက်   •   လဲ — လက်နက်ပြောင်း\n' +
      'ချိန် — အလိုအလျောက်ချိန် ဖွင့်/ပိတ်   •   II — ခေတ္တရပ်'
    : 'WASD / မြားခလုတ် — ရွေ့လျား   •   ဘယ်မောက်စ် / J — တိုက်ခိုက်\n' +
      'Space / ညာမောက်စ် — အထူးစွမ်းရည်   •   Q — အလိုအလျောက်ချိန် ဖွင့်/ပိတ်\n' +
      'E — သေတ္တာ/ဘုရားကျောင်း/လက်နက်ယူ   •   F — လက်နက်ပြောင်း   •   M — အသံ';

  const controls = myTextCentered(scene, W / 2, 140, controlsCopy, {
    size: 12.5,
    color: '#efe5fa',
    wrapWidth: panelW - 50,
    lineSpacing: 8,
  }).setOrigin(0.5, 0);
  fitTextToBox(controls, panelW - 50, 96, 9);

  const blessingNames =
    run.blessings.length > 0
      ? run.blessings.map((b) => BLESSINGS[b].nameMy).join('၊ ')
      : 'မရှိသေးပါ';

  const statusInfo = myTextCentered(
    scene,
    W / 2,
    244,
    `သူရဲကောင်း: ${hero.nameMy}   |   လက်နက်: ${wpn.nameMy} [${rarity.label}]\n` +
      `တိုက်ခိုက်အားတိုး: +${run.powerBonusPct}%   •   Crit တိုး: +${Math.round(run.critBonus * 100)}%\n` +
      `ဆုလာဘ်များ: ${blessingNames}`,
    {
      size: 12,
      color: '#9ee8d8',
      wrapWidth: panelW - 60,
      lineSpacing: 7,
    },
  ).setOrigin(0.5, 0);
  fitTextToBox(statusInfo, panelW - 60, 122, 8.5);

  const resumeBtn = makeButton(scene, W / 2 - 125, 400, 'ဆက်လက်ကစားမည်', {
    width: 220,
    height: 46,
    fontSize: 16,
    fill: 0x5c2642,
    hoverFill: 0x7d355a,
    onClick: () => {
      container.destroy();
      onResume();
    },
  });

  const hubBtn = makeButton(scene, W / 2 + 125, 400, 'သူရဲကောင်းခန်းမသို့', {
    width: 220,
    height: 46,
    fontSize: 16,
    fill: 0x2c1d38,
    hoverFill: 0x432b57,
    borderColor: 0x9b82b5,
    onClick: () => {
      container.destroy();
      getFlow().go(scene, 'Hub');
    },
  });

  container.add([bg, panel, header, controls, statusInfo, resumeBtn, hubBtn]);
  return container;
}
