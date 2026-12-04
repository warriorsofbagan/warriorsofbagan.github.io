import Phaser from 'phaser';
import { sfx } from '../game/audio.ts';
import { getFlow } from '../game/fsm.ts';
import { getHero, HERO_ORDER } from '../game/heroes.ts';
import {
  getSelectedHeroId,
  isAutoAimEnabled,
  isMuted,
  setSelectedHeroId,
  startNewRun,
  toggleAutoAim,
  toggleMuted,
} from '../game/runState.ts';
import {
  getHeroUpgradeLevels,
  getUpgradeCost,
  isHeroUnlocked,
  loadSaveProfile,
  MAX_UPGRADE_LEVEL,
  tryUnlockHero,
  tryUpgradeHeroStat,
} from '../game/saveData.ts';
import { ensureAllTextures } from '../game/textures.ts';
import {
  fitTextToBox,
  isTouchDevice,
  makeButton,
  makePanel,
  myText,
  myTextCentered,
  PALETTE,
  spawnFloatingText,
} from '../game/ui.ts';
import type { DialoguePayload, HeroId, HeroUpgradeLevels } from '../game/types.ts';
import { getWeapon, RARITY_LABEL_MY } from '../game/weapons.ts';

const HERO_CARD_W = 100;
const HERO_CARD_H = 96;

interface UpgradeRowUI {
  stat: keyof HeroUpgradeLevels;
  titleText: Phaser.GameObjects.Text;
  btnBg: Phaser.GameObjects.Graphics;
  btnX: number;
  btnY: number;
  btnText: Phaser.GameObjects.Text;
}

export class HubScene extends Phaser.Scene {
  private selectedId: HeroId = 'shwe-nandar';
  private cardRings = new Map<HeroId, Phaser.GameObjects.Graphics>();
  private cardLocks = new Map<HeroId, Phaser.GameObjects.Text>();
  private heroSprites = new Map<HeroId, Phaser.GameObjects.Image>();

  private goldBalanceTxt!: Phaser.GameObjects.Text;
  private autoAimBadge!: Phaser.GameObjects.Text;
  private muteBadge!: Phaser.GameObjects.Text;

  private detailPortrait!: Phaser.GameObjects.Image;
  private detailWeapon!: Phaser.GameObjects.Image;
  private detailName!: Phaser.GameObjects.Text;
  private detailTitle!: Phaser.GameObjects.Text;
  private detailBio!: Phaser.GameObjects.Text;
  private detailWeaponName!: Phaser.GameObjects.Text;
  private detailWeaponDesc!: Phaser.GameObjects.Text;
  private detailSkillName!: Phaser.GameObjects.Text;
  private detailSkillDesc!: Phaser.GameObjects.Text;

  // Unlock & Upgrade UI
  private unlockOverlayGroup!: Phaser.GameObjects.Container;
  private unlockCostTxt!: Phaser.GameObjects.Text;
  private upgradeRowsGroup!: Phaser.GameObjects.Container;
  private upgradeRows: UpgradeRowUI[] = [];

  private playBtnContainer!: Phaser.GameObjects.Container;
  private playBtnBg!: Phaser.GameObjects.Graphics;
  private playBtnText!: Phaser.GameObjects.Text;

  private launching = false;
  private animFrame = 0;

  constructor() {
    super('Hub');
  }

  create(): void {
    this.launching = false;
    this.input.enabled = true;
    ensureAllTextures(this);
    sfx.setMusicMode('hub');

    const currentSel = getSelectedHeroId();
    this.selectedId = isHeroUnlocked(currentSel) ? currentSel : 'shwe-nandar';

    const W = this.scale.width;
    const H = this.scale.height;

    this.add.tileSprite(W / 2, H / 2, W, H, 'tile-pagoda-plains').setAlpha(0.38);
    this.add.rectangle(W / 2, H / 2, W, H, 0x110918, 0.78);

    // Top Header Bar (strictly non-overlapping coordinates)
    myText(this, 22, 12, 'ပုဂံသူရဲကောင်းခန်းမ (၁၂ ဦး)', {
      size: 20,
      bold: true,
      color: '#ffd859',
    });

    this.goldBalanceTxt = myText(this, 430, 14, '', {
      size: 16,
      bold: true,
      color: '#ffe066',
    });

    // Settings badges are right-aligned from their measured widths so they
    // never collide with the gold counter or with each other.
    this.autoAimBadge = myText(this, W - 265, 14, '', {
      size: 12,
      bold: true,
      color: '#7ef2c2',
    })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true });
    this.autoAimBadge.on('pointerup', () => {
      toggleAutoAim();
      sfx.playPickup();
      this.refreshSettingBadges();
    });

    this.muteBadge = myText(this, W - 16, 14, '', {
      size: 12,
      bold: true,
      color: '#ffe08a',
    })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true });
    this.muteBadge.on('pointerup', () => {
      toggleMuted();
      sfx.applyMuteState();
      if (!isMuted()) sfx.playPickup();
      this.refreshSettingBadges();
    });
    this.refreshSettingBadges();

    // Left 3x4 Hero Roster Grid (x = 22..340, y = 56..472)
    this.cardRings.clear();
    this.cardLocks.clear();
    this.heroSprites.clear();

    const cols = 3;
    const cardW = HERO_CARD_W;
    const cardH = HERO_CARD_H;
    const gapX = 8;
    const gapY = 8;
    const gridStartX = 22 + cardW / 2;
    const gridStartY = 58 + cardH / 2;

    HERO_ORDER.forEach((heroId, idx) => {
      const hero = getHero(heroId);
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = gridStartX + col * (cardW + gapX);
      const cy = gridStartY + row * (cardH + gapY);

      const bg = this.add.graphics({ x: cx, y: cy });
      this.drawHeroCard(bg, cardW, cardH, false, isHeroUnlocked(heroId));
      this.cardRings.set(heroId, bg);

      const spr = this.add.image(cx, cy - 14, `hero-${heroId}-0`).setScale(1.32);
      this.heroSprites.set(heroId, spr);

      const lockTxt = myText(this, cx + cardW / 2 - 8, cy - cardH / 2 + 4, '', {
        size: 10,
        bold: true,
        color: '#ffd54f',
        align: 'right',
      }).setOrigin(1, 0);
      this.cardLocks.set(heroId, lockTxt);

      myTextCentered(this, cx, cy + 28, hero.nameMy, {
        size: 11,
        bold: true,
        color: '#f8f2e8',
        wrapWidth: cardW - 8,
      });

      const hit = this.add.zone(cx, cy, cardW, cardH).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => {
        sfx.unlock();
        sfx.playPickup();
        this.selectHero(heroId);
      });
    });

    // Right Hero Details + Upgrades Panel (x = 354..938, w = 584, y = 58..466)
    const panelX = 646;
    const panelY = 262;
    const panelW = 584;
    const panelH = 408;
    makePanel(this, panelX, panelY, panelW, panelH, {
      fill: PALETTE.panelDark,
      fillAlpha: 0.95,
      borderColor: PALETTE.borderGold,
      radius: 26,
      borderWidth: 2,
    });

    // Top sub-band: Pedestal + Hero Bio
    const pedX = 418;
    const pedY = 148;
    this.add.ellipse(pedX, pedY + 34, 86, 22, 0x000000, 0.45);
    this.add.ellipse(pedX, pedY + 30, 76, 18, 0x3b234a, 0.9).setStrokeStyle(1.5, PALETTE.borderGold);
    this.detailPortrait = this.add.image(pedX, pedY - 8, 'hero-shwe-nandar-0').setScale(2.3);
    this.detailWeapon = this.add.image(pedX + 34, pedY + 2, 'wpn-shwe-dah').setScale(1.45);

    const bioX = 490;
    this.detailName = myText(this, bioX, 64, '', { size: 18, bold: true, color: '#ffd859' });
    this.detailTitle = myText(this, bioX, 0, '', { size: 11.5, color: '#cbb8de' });
    this.detailBio = myText(this, bioX, 0, '', {
      size: 11,
      color: '#f7f0e6',
      wrapWidth: 424,
      lineSpacing: 5,
    });

    // Middle sub-band: Weapon & Skill side-by-side boxes
    makePanel(this, 505, 264, 272, 92, {
      fill: 0x1d1229,
      fillAlpha: 0.92,
      borderColor: 0x62497a,
      borderWidth: 1,
      radius: 18,
    });
    this.detailWeaponName = myText(this, 378, 222, '', { size: 12.5, bold: true, color: '#ffd859' });
    this.detailWeaponDesc = myText(this, 378, 250, '', {
      size: 11,
      color: '#ded2eb',
      wrapWidth: 254,
      lineSpacing: 4,
    });

    makePanel(this, 789, 264, 272, 92, {
      fill: 0x1d1229,
      fillAlpha: 0.92,
      borderColor: 0x62497a,
      borderWidth: 1,
      radius: 18,
    });
    this.detailSkillName = myText(this, 662, 222, '', { size: 12.5, bold: true, color: '#7ef2d4' });
    this.detailSkillDesc = myText(this, 662, 250, '', {
      size: 11,
      color: '#d4e8e2',
      wrapWidth: 254,
      lineSpacing: 4,
    });

    // Bottom sub-band: Upgrade Grid OR Unlock Prompt
    this.upgradeRowsGroup = this.add.container(0, 0);
    this.upgradeRows = [];
    const statDefs: { stat: keyof HeroUpgradeLevels; label: string }[] = [
      { stat: 'hp', label: 'အသက် +1' },
      { stat: 'armor', label: 'ဒိုင်း +1' },
      { stat: 'energy', label: 'စွမ်းအင် +25' },
      { stat: 'power', label: 'တိုက်ခိုက်အား +12%' },
    ];

    statDefs.forEach((sd, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 505 + col * 284;
      const by = 352 + row * 62;

      const card = makePanel(this, bx, by, 272, 52, {
        fill: 0x1c1126,
        fillAlpha: 0.95,
        borderColor: 0x573f70,
        borderWidth: 1,
        radius: 15,
      });
      const titleText = myText(this, bx - 128, by - 18, sd.label, {
        size: 11.5,
        bold: true,
        color: '#f5ebff',
        wrapWidth: 144,
        lineSpacing: 2,
      });
      const btnBg = this.add.graphics();
      this.drawUpgradeButton(btnBg, bx + 76, by, 104, 32, 0x45275c, PALETTE.borderGold);
      const btnHit = this.add
        .zone(bx + 76, by, 104, 32)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      const btnText = myTextCentered(this, bx + 76, by, '', {
        size: 11,
        bold: true,
        color: '#ffe57f',
      });

      btnHit.on('pointerup', () => this.handleUpgrade(sd.stat, bx, by - 20));

      this.upgradeRowsGroup.add([card, titleText, btnBg, btnText, btnHit]);
      this.upgradeRows.push({ stat: sd.stat, titleText, btnBg, btnX: bx + 76, btnY: by, btnText });
    });

    this.unlockOverlayGroup = this.add.container(0, 0);
    const lockBg = makePanel(this, 646, 382, 540, 140, {
      fill: 0x20132b,
      fillAlpha: 0.97,
      borderColor: PALETTE.borderGold,
      borderWidth: 1.5,
      radius: 20,
    });
    this.unlockCostTxt = myTextCentered(this, 646, 346, '', {
      size: 15,
      bold: true,
      color: '#ffd859',
      wrapWidth: 500,
      lineSpacing: 4,
    });
    const unlockBtn = makeButton(this, 646, 404, 'ရွှေဖြင့် သော့ဖွင့်မည်', {
      width: 260,
      height: 44,
      fontSize: 16,
      fill: 0x6b2847,
      hoverFill: 0x8c355d,
      onClick: () => this.handleUnlock(),
    });
    this.unlockOverlayGroup.add([lockBg, this.unlockCostTxt, unlockBtn]);

    // Bottom Navigation & Enter Dungeon Bar (y = 506)
    makeButton(this, 108, H - 34, '← မူလစာမျက်နှာ', {
      width: 176,
      height: 44,
      fontSize: 14,
      fill: 0x2c1d38,
      hoverFill: 0x3f2952,
      borderColor: 0x8a70a6,
      onClick: () => getFlow().go(this, 'Title'),
    });

    makeButton(this, 294, H - 34, 'ဇာတ်လမ်း', {
      width: 150,
      height: 44,
      fontSize: 14,
      fill: 0x2c1d38,
      hoverFill: 0x3f2952,
      borderColor: 0x8a70a6,
      onClick: () => getFlow().go(this, 'Story'),
    });

    // Enter Dungeon button
    this.playBtnContainer = this.add.container(690, H - 34);
    this.playBtnBg = this.add.graphics();
    this.drawPlayButton(0x6b2847, PALETTE.borderGold);
    this.playBtnText = myTextCentered(
      this,
      0,
      0,
      isTouchDevice() ? 'တိုက်ပွဲဝင်မည်' : 'တိုက်ပွဲဝင်မည် (Enter)',
      {
        size: 18,
        bold: true,
        color: '#fff6db',
      },
    );
    const playHit = this.add
      .zone(0, 0, 340, 48)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.playBtnContainer.add([this.playBtnBg, this.playBtnText, playHit]);
    playHit.on('pointerdown', () => this.playBtnContainer.setScale(0.975));
    playHit.on('pointerup', () => {
      this.playBtnContainer.setScale(1);
      this.beginDungeon();
    });

    this.input.keyboard?.on('keydown-LEFT', () => this.cycleHero(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.cycleHero(1));
    this.input.keyboard?.on('keydown-Q', () => {
      toggleAutoAim();
      this.refreshSettingBadges();
    });
    this.input.keyboard?.on('keydown-M', () => {
      toggleMuted();
      sfx.applyMuteState();
      if (!isMuted()) sfx.playPickup();
      this.refreshSettingBadges();
    });
    this.input.keyboard?.on('keydown-ENTER', () => this.beginDungeon());
    this.input.keyboard?.on('keydown-SPACE', () => this.beginDungeon());

    this.time.addEvent({
      delay: 340,
      loop: true,
      callback: () => {
        this.animFrame = this.animFrame === 0 ? 1 : 0;
        for (const id of HERO_ORDER) {
          this.heroSprites.get(id)?.setTexture(`hero-${id}-${this.animFrame}`);
        }
        this.detailPortrait.setTexture(`hero-${this.selectedId}-${this.animFrame}`);
      },
    });

    this.selectHero(this.selectedId);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeAllListeners();
      this.input.keyboard?.resetKeys();
    });
  }

  private drawHeroCard(
    g: Phaser.GameObjects.Graphics,
    w: number,
    h: number,
    selected: boolean,
    unlocked: boolean,
  ): void {
    g.clear();
    const radius = 16;
    g.fillStyle(0x000000, 0.28);
    g.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, radius);
    g.fillStyle(selected ? 0x3a214d : PALETTE.panelBg, unlocked ? 0.96 : 0.66);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    g.lineStyle(selected ? 3 : 1.5, selected ? PALETTE.borderGold : unlocked ? PALETTE.borderMuted : 0x3b2c47, 0.95);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
    g.lineStyle(1, 0xffffff, selected ? 0.18 : 0.09);
    g.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, Math.max(3, radius - 4));
    if (selected) {
      g.fillStyle(PALETTE.borderGold, 0.9);
      g.fillRoundedRect(-w / 2 + 16, h / 2 - 4, w - 32, 2, 1);
    }
  }

  private drawUpgradeButton(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    w: number,
    h: number,
    fill: number,
    border: number,
  ): void {
    g.clear();
    const r = 12;
    g.fillStyle(0x000000, 0.24);
    g.fillRoundedRect(cx - w / 2, cy - h / 2 + 2, w, h, r);
    g.fillStyle(fill, 1);
    g.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, r);
    g.lineStyle(1.5, border, 0.95);
    g.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, r);
    g.lineStyle(1, 0xffffff, 0.12);
    g.strokeRoundedRect(cx - w / 2 + 3, cy - h / 2 + 3, w - 6, h - 6, Math.max(2, r - 3));
  }

  private drawPlayButton(fill: number, border: number): void {
    const g = this.playBtnBg;
    g.clear();
    const w = 340;
    const h = 48;
    const r = 20;
    g.fillStyle(0x000000, 0.28);
    g.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, r);
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(2, border, 0.95);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(1, 0xffffff, 0.16);
    g.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, Math.max(3, r - 4));
    g.fillStyle(border, 0.9);
    g.fillRoundedRect(-w / 2 + 18, h / 2 - 5, w - 36, 2, 1);
  }

  private refreshSettingBadges(): void {
    const aim = isAutoAimEnabled();
    const muted = isMuted();
    const W = this.scale.width;
    const touch = isTouchDevice();
    this.autoAimBadge.setText(`${touch ? '' : '[Q] '}ချိန်: ${aim ? 'ဖွင့်' : 'ပိတ်'}`);
    this.autoAimBadge.setColor(aim ? '#7ef2c2' : '#ff9ca8');
    this.muteBadge.setText(`${touch ? '' : '[M] '}အသံ: ${muted ? 'ပိတ်' : 'ဖွင့်'}`);
    this.muteBadge.setColor(muted ? '#b5a8c4' : '#ffe08a');

    // Re-anchor from measured widths so the two badges can never overlap.
    this.muteBadge.setOrigin(1, 0).setPosition(W - 16, 14);
    this.autoAimBadge
      .setOrigin(1, 0)
      .setPosition(W - 16 - this.muteBadge.displayWidth - 20, 14);
  }

  private cycleHero(delta: number): void {
    const idx = HERO_ORDER.indexOf(this.selectedId);
    const next = (idx + delta + HERO_ORDER.length) % HERO_ORDER.length;
    sfx.unlock();
    sfx.playPickup();
    this.selectHero(HERO_ORDER[next]);
  }

  private selectHero(id: HeroId): void {
    this.selectedId = id;
    if (isHeroUnlocked(id)) {
      setSelectedHeroId(id);
    }

    const save = loadSaveProfile();

    const hero = getHero(id);
    const weapon = getWeapon(hero.weaponId);
    const rarity = RARITY_LABEL_MY[weapon.rarity];
    const unlocked = isHeroUnlocked(id);
    const upg = getHeroUpgradeLevels(id);

    for (const hid of HERO_ORDER) {
      const rect = this.cardRings.get(hid);
      const lock = this.cardLocks.get(hid);
      const spr = this.heroSprites.get(hid);
      const hUnlocked = isHeroUnlocked(hid);
      const hDef = getHero(hid);

      if (rect) {
        this.drawHeroCard(rect, HERO_CARD_W, HERO_CARD_H, hid === id, hUnlocked);
      }
      if (lock) {
        lock.setText(hUnlocked ? '' : `🔒${hDef.unlockCost}`);
      }
      if (spr) {
        spr.setAlpha(hUnlocked ? 1 : 0.48);
      }
    }

    this.detailPortrait.setTexture(`hero-${id}-${this.animFrame}`).setAlpha(unlocked ? 1 : 0.6);
    this.detailWeapon.setTexture(weapon.textureKey);
    this.detailName.setText(hero.nameMy).setColor(hero.accentHex).setY(64);
    fitTextToBox(this.detailName, 424, 42, 12);
    this.detailTitle.setText(hero.titleMy).setY(this.detailName.y + this.detailName.displayHeight + 1);
    fitTextToBox(this.detailTitle, 424, 32, 9);
    this.detailBio
      .setText(hero.bioMy)
      .setY(this.detailTitle.y + this.detailTitle.displayHeight + 5);
    fitTextToBox(this.detailBio, 424, 212 - this.detailBio.y, 8.5);

    this.detailWeaponName.setText(`${weapon.nameMy} [${rarity.label}]`).setColor(rarity.colorHex);
    fitTextToBox(this.detailWeaponName, 254, 30, 9);
    this.detailWeaponDesc.setText(weapon.descMy);
    fitTextToBox(this.detailWeaponDesc, 254, 54, 8.5);
    this.detailSkillName.setText(hero.skillNameMy);
    fitTextToBox(this.detailSkillName, 254, 30, 9);
    this.detailSkillDesc.setText(hero.skillDescMy);
    fitTextToBox(this.detailSkillDesc, 254, 54, 8.5);

    this.goldBalanceTxt.setText(`စုဆောင်းရွှေ: ${save.gold}`);
    fitTextToBox(this.goldBalanceTxt, 240, 34, 9);

    if (unlocked) {
      this.unlockOverlayGroup.setVisible(false);
      this.upgradeRowsGroup.setVisible(true);

      const statValues: Record<keyof HeroUpgradeLevels, string> = {
        hp: `အသက် ${hero.maxHp + upg.hp} (Lv.${upg.hp}/${MAX_UPGRADE_LEVEL})`,
        armor: `ဒိုင်း ${hero.maxArmor + upg.armor} (Lv.${upg.armor}/${MAX_UPGRADE_LEVEL})`,
        energy: `စွမ်းအင် ${hero.maxEnergy + upg.energy * 25} (Lv.${upg.energy}/${MAX_UPGRADE_LEVEL})`,
        power: `အား +${upg.power * 12}% (Lv.${upg.power}/${MAX_UPGRADE_LEVEL})`,
      };

      for (const row of this.upgradeRows) {
        const lv = upg[row.stat];
        row.titleText.setText(statValues[row.stat]);
        fitTextToBox(row.titleText, 144, 34, 8.5);
        if (lv >= MAX_UPGRADE_LEVEL) {
          row.btnText.setText('အပြည့်').setColor('#7ef2c2');
          this.drawUpgradeButton(row.btnBg, row.btnX, row.btnY, 104, 32, 0x28473c, 0x7ef2c2);
        } else {
          const cost = getUpgradeCost(lv);
          const canAfford = save.gold >= cost;
          row.btnText.setText(`မြှင့် (${cost} ရွှေ)`).setColor(canAfford ? '#ffe57f' : '#9c8fb0');
          this.drawUpgradeButton(
            row.btnBg,
            row.btnX,
            row.btnY,
            104,
            32,
            canAfford ? 0x4b2b63 : 0x261a30,
            canAfford ? PALETTE.borderGold : 0x4a3558,
          );
        }
        fitTextToBox(row.btnText, 96, 30, 8);
      }

      this.drawPlayButton(0x6b2847, PALETTE.borderGold);
      this.playBtnText
        .setText(isTouchDevice() ? 'တိုက်ပွဲဝင်မည်' : 'တိုက်ပွဲဝင်မည် (Enter)')
        .setColor('#fff6db');
      fitTextToBox(this.playBtnText, 320, 40, 11);
    } else {
      this.upgradeRowsGroup.setVisible(false);
      this.unlockOverlayGroup.setVisible(true);
      this.unlockCostTxt.setText(
        `${hero.nameMy} ကို ဖွင့်လှစ်ရန် — လိုအပ်ရွှေ: ${hero.unlockCost} (လက်ရှိ: ${save.gold})`,
      );
      fitTextToBox(this.unlockCostTxt, 500, 62, 9);
      this.drawPlayButton(0x2b2033, 0x614e73);
      this.playBtnText.setText('သော့ဖွင့်ပြီးမှ တိုက်ပွဲဝင်နိုင်မည်').setColor('#9c8fb0');
      fitTextToBox(this.playBtnText, 320, 40, 11);
    }
  }

  private handleUnlock(): void {
    sfx.unlock();
    const res = tryUnlockHero(this.selectedId);
    if (!res.ok) {
      spawnFloatingText(this, 646, 326, res.reason ?? 'ရွှေမလုံလောက်ပါ', '#ff7a8a', 14);
      return;
    }
    sfx.playUnlock();
    spawnFloatingText(this, 646, 326, 'သူရဲကောင်း ဖွင့်လှစ်ပြီး!', '#ffe066', 16);
    this.selectHero(this.selectedId);
  }

  private handleUpgrade(stat: keyof HeroUpgradeLevels, fxX: number, fxY: number): void {
    sfx.unlock();
    const res = tryUpgradeHeroStat(this.selectedId, stat);
    if (!res.ok) {
      spawnFloatingText(this, fxX, fxY, res.reason ?? 'မအောင်မြင်ပါ', '#ff7a8a', 13);
      return;
    }
    sfx.playUpgrade();
    spawnFloatingText(this, fxX, fxY, 'အဆင့်မြှင့်တင်ပြီး!', '#7ef2c2', 14);
    this.selectHero(this.selectedId);
  }

  private beginDungeon(): void {
    if (this.launching) return;
    if (!isHeroUnlocked(this.selectedId)) {
      spawnFloatingText(this, 690, 470, 'ဤသူရဲကောင်းကို ဦးစွာ ရွှေဖြင့် ဖွင့်လှစ်ပါ', '#ff8599', 14);
      return;
    }
    this.launching = true;
    sfx.unlock();
    sfx.playDoorOpen();
    startNewRun(this.selectedId, Date.now());
    const payload: DialoguePayload = {
      mode: 'chapter-intro',
      chapter: 1,
      nextState: 'DungeonRoom',
    };
    getFlow().go(this, 'Dialogue', payload);
  }
}
