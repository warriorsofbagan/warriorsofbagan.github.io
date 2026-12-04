import Phaser from 'phaser';
import { getBossDef } from './bosses.ts';
import { getEnemyDef } from './enemies.ts';
import type { BossKind, EnemyKind, WeaponId } from './types.ts';

export interface ProjectileData {
  damage: number;
  isCrit: boolean;
  clearsBullets: boolean;
  pierceLeft: number;
  hitIds: Set<string>;
  expireAt: number;
  spinSpeed: number;
  trailColor: number;
}

export interface EnemyUnit {
  id: string;
  kind: EnemyKind;
  isElite: boolean;
  sprite: Phaser.Physics.Arcade.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  hp: number;
  maxHp: number;
  hpBar: Phaser.GameObjects.Graphics;
  state: 'chase' | 'telegraph' | 'cooldown';
  stateUntil: number;
  nextAttackAt: number;
  stunUntil: number;
  animToggleAt: number;
  animFrame: 0 | 1;
  telegraphGfx: Phaser.GameObjects.Graphics;
  aimAngle: number;
  isBossMinion: boolean;
  /** Sprite scale before telegraph pulses are applied. */
  baseScale: number;
  /** Short manifestation window where the enemy fades in and holds position. */
  spawnGraceUntil: number;
  /** Bruiser lunge window where steering is suspended. */
  lungeUntil: number;
}

export interface BossUnit {
  id: string;
  kind: BossKind;
  sprite: Phaser.Physics.Arcade.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  state: 'move' | 'telegraph' | 'recover';
  stateUntil: number;
  nextPatternAt: number;
  patternIndex: number;
  pendingPattern: 'ring' | 'slam' | 'charge' | 'spiral' | 'lanes' | 'sweep';
  targetX: number;
  targetY: number;
  laneBaseAngle: number;
  stunUntil: number;
  animToggleAt: number;
  animFrame: 0 | 1;
  telegraphGfx: Phaser.GameObjects.Graphics;
  /** Sprite scale before telegraph pulses are applied. */
  baseScale: number;
  /** While dashing from a charge pattern, movement is allowed to carry over. */
  chargeUntil: number;
}

export interface FloorHazard {
  x: number;
  y: number;
  radius: number;
  /** Lane length for arrow traps; radius*2 for circular hazards. */
  length: number;
  /** Lane orientation in radians. */
  angle: number;
  sprite: Phaser.GameObjects.Image;
  gfx: Phaser.GameObjects.Graphics;
  state: 'idle' | 'warn' | 'active';
  stateUntil: number;
  nextCycleAt: number;
  nextTickAt: number;
}

export interface TotemUnit {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  sprite: Phaser.Physics.Arcade.Image;
  gfx: Phaser.GameObjects.Graphics;
  hpBar: Phaser.GameObjects.Graphics;
  alive: boolean;
  nextShotAt: number;
}

export interface SanctuaryZone {
  x: number;
  y: number;
  radius: number;
  until: number;
  gfx: Phaser.GameObjects.Graphics;
  nextTickAt: number;
}

export interface PickupItem {
  kind: 'hp' | 'energy' | 'gold' | 'weapon';
  sprite: Phaser.Physics.Arcade.Sprite;
  value: number;
  weaponId?: WeaponId;
  label?: Phaser.GameObjects.Text;
}

export function createEnemyUnit(
  scene: Phaser.Scene,
  group: Phaser.Physics.Arcade.Group,
  id: string,
  kind: EnemyKind,
  x: number,
  y: number,
  chapter: number,
  isBossMinion = false,
  isElite = false,
): EnemyUnit {
  const def = getEnemyDef(kind);
  const chapterMult = 1 + (chapter - 1) * 0.5;
  const eliteMult = isElite ? 2.0 : 1;
  const scaleHp = Math.round(def.hp * chapterMult * eliteMult);

  const shadow = scene.add.ellipse(x, y + 14, isElite ? 30 : 24, 10, 0x000000, 0.38).setDepth(4);
  const sprite = group.create(x, y, `enemy-${kind}-0`) as Phaser.Physics.Arcade.Sprite;
  sprite.setDepth(10);
  const baseScale = isElite ? 1.22 : 1;
  sprite.setScale(baseScale);
  if (isElite) {
    sprite.setTint(0xffd6b3);
  }
  sprite.setCollideWorldBounds(true);
  const body = sprite.body as Phaser.Physics.Arcade.Body;
  body.setSize(22, 22);
  body.setOffset((sprite.width - 22) / 2, (sprite.height - 22) / 2);
  sprite.setData('unitId', id);

  const hpBar = scene.add.graphics().setDepth(22);
  const telegraphGfx = scene.add.graphics().setDepth(8);

  const now = scene.time.now;
  return {
    id,
    kind,
    isElite,
    sprite,
    shadow,
    hp: scaleHp,
    maxHp: scaleHp,
    hpBar,
    state: 'chase',
    stateUntil: 0,
    nextAttackAt: now + 550 + Math.random() * 650,
    stunUntil: 0,
    animToggleAt: now + 200,
    animFrame: 0,
    telegraphGfx,
    aimAngle: 0,
    isBossMinion,
    baseScale,
    spawnGraceUntil: 0,
    lungeUntil: 0,
  };
}

export function createBossUnit(
  scene: Phaser.Scene,
  group: Phaser.Physics.Arcade.Group,
  id: string,
  kind: BossKind,
  x: number,
  y: number,
): BossUnit {
  const def = getBossDef(kind);
  const shadow = scene.add.ellipse(x, y + 20, 48, 18, 0x000000, 0.48).setDepth(4);
  const sprite = group.create(x, y, `boss-${kind}-0`) as Phaser.Physics.Arcade.Sprite;
  sprite.setDepth(12);
  const baseScale = 1.25;
  sprite.setScale(baseScale);
  sprite.setCollideWorldBounds(true);
  const body = sprite.body as Phaser.Physics.Arcade.Body;
  body.setSize(34, 34);
  body.setOffset((sprite.width - 34) / 2, (sprite.height - 34) / 2);
  sprite.setData('unitId', id);
  sprite.setData('isBoss', true);

  const telegraphGfx = scene.add.graphics().setDepth(7);
  const now = scene.time.now;

  return {
    id,
    kind,
    sprite,
    shadow,
    hp: def.hp,
    maxHp: def.hp,
    phase: 1,
    state: 'move',
    stateUntil: 0,
    nextPatternAt: now + 1000,
    patternIndex: 0,
    pendingPattern: 'ring',
    targetX: x,
    targetY: y,
    laneBaseAngle: 0,
    stunUntil: 0,
    animToggleAt: now + 240,
    animFrame: 0,
    telegraphGfx,
    baseScale,
    chargeUntil: 0,
  };
}

export function drawEnemyHpBar(unit: EnemyUnit): void {
  const g = unit.hpBar;
  g.clear();
  if (!unit.isElite && unit.hp >= unit.maxHp) return;
  const w = unit.isElite ? 36 : 28;
  const h = unit.isElite ? 5 : 4;
  const x = unit.sprite.x - w / 2;
  const y = unit.sprite.y - (unit.isElite ? 28 : 24);
  g.fillStyle(0x140b18, 0.88);
  g.fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle(unit.isElite ? 0xffb347 : 0xe84855, 1);
  g.fillRect(x, y, Math.max(2, w * (unit.hp / unit.maxHp)), h);
}
