import Phaser from 'phaser';
import { sfx } from '../game/audio.ts';
import { getBackdrop } from '../game/backdrops.ts';
import { bossForChapter, getBossDef } from '../game/bosses.ts';
import {
  createBossUnit,
  createEnemyUnit,
  drawEnemyHpBar,
  type BossUnit,
  type EnemyUnit,
  type FloorHazard,
  type PickupItem,
  type ProjectileData,
  type SanctuaryZone,
  type TotemUnit,
} from '../game/combatEntities.ts';
import type { RoomChallengeDef } from '../game/challenges.ts';
import { enemiesForChapter, buildWaveComposition, describeWaveThreat, getEnemyDef } from '../game/enemies.ts';
import { getFlow } from '../game/fsm.ts';
import { getHero } from '../game/heroes.ts';
import { Rng } from '../game/rng.ts';
import { showBlessingModal, showPauseHelpModal } from '../game/roomModals.ts';
import {
  generateRoomPlan,
  pickRandomBackdrop,
  ROOM_COLS,
  ROOM_H,
  ROOM_ROWS,
  ROOM_W,
  TILE_SIZE,
  type RoomPlan,
} from '../game/rooms.ts';
import {
  awardRunGold,
  CHAPTER_FLOW,
  getRun,
  isAutoAimEnabled,
  isMuted,
  recordBackdropVisit,
  ROOMS_PER_CHAPTER,
  toggleAutoAim,
  toggleMuted,
  TOTAL_CHAPTERS,
} from '../game/runState.ts';
import { ensureAllTextures } from '../game/textures.ts';
import { TUNING } from '../game/tuning.ts';
import {
  drawHudBar,
  fitTextToBox,
  isTouchDevice,
  makePanel,
  makeRoundButton,
  myText,
  myTextCentered,
  PALETTE,
  spawnFloatingText,
  type RoundButtonHandle,
} from '../game/ui.ts';
import { getWeapon, pickWeightedChestWeapon, RARITY_LABEL_MY } from '../game/weapons.ts';
import type { DialoguePayload, EnemyKind, RoomKind, WeaponId } from '../game/types.ts';

export class DungeonRoomScene extends Phaser.Scene {
  private plan!: RoomPlan;
  private rng!: Rng;
  private kind: RoomKind = 'combat';

  // Player & weapon
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private weaponSprite!: Phaser.GameObjects.Image;
  private aimAngle = 0;
  private playerAnimAt = 0;
  private playerFrame: 0 | 1 = 0;

  // Player combat timers
  private lastAttackAt = 0;
  private lastSkillAt = -10000;
  private invulnUntil = 0;
  private dashingUntil = 0;
  private nextAfterimageAt = 0;
  private lastDamageAt = -10000;
  private nextArmorRegenAt = 0;
  private energyAccum = 0;
  private hitStopUntil = 0;

  // Groups
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private propsGroup!: Phaser.Physics.Arcade.StaticGroup;
  private urnGroup!: Phaser.Physics.Arcade.StaticGroup;
  private totemsGroup!: Phaser.Physics.Arcade.StaticGroup;
  private enemyGroup!: Phaser.Physics.Arcade.Group;
  private playerBullets!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;

  // Tracked entities & room lock
  private enemies = new Map<string, EnemyUnit>();
  private boss: BossUnit | null = null;
  private hazards: FloorHazard[] = [];
  private totems: TotemUnit[] = [];
  private activeEnemyIds = new Set<string>();
  private enemySeq = 0;
  private totemSeq = 0;
  private roomLocked = false;
  private doorOpen = false;
  private transitioning = false;
  private modalOpen = false;
  private pauseModalOpen = false;
  private blessingOffered = false;

  // Room challenge / objective state
  private challenge!: RoomChallengeDef;
  private totalWaves = 1;
  private waveIndex = 0;
  private wavePending = false;
  private perWave = 1;
  private waveCompositions: EnemyKind[][] = [];
  private sunbeamGfx: Phaser.GameObjects.Graphics | null = null;
  private sunbeamAngle = 0;

  // Touch / mobile controls
  private touchUI = false;
  private moveVec = { x: 0, y: 0 };
  private joystickOrigin = { x: 0, y: 0 };
  private joystickPointerId: number | null = null;
  private touchFiring = false;
  private joystickBase: Phaser.GameObjects.Arc | null = null;
  private joystickRing: Phaser.GameObjects.Arc | null = null;
  private joystickKnob: Phaser.GameObjects.Arc | null = null;
  private mobileSkillBtn: RoundButtonHandle | null = null;
  private mobileSwapBtn: RoundButtonHandle | null = null;
  private mobileAimBtn: RoundButtonHandle | null = null;

  // Room interactables
  private door!: Phaser.Physics.Arcade.Image;
  private doorArrow!: Phaser.GameObjects.Text;
  private chest: { sprite: Phaser.Physics.Arcade.Image; opened: boolean } | null = null;
  private shrine: { sprite: Phaser.Physics.Arcade.Image; used: boolean } | null = null;
  private pickups: PickupItem[] = [];
  private sanctuaries: SanctuaryZone[] = [];
  private interactPrompt!: Phaser.GameObjects.Text;
  private activeModal: Phaser.GameObjects.Container | null = null;

  // Visual helpers & HUD
  private aimReticle!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private hpLabel!: Phaser.GameObjects.Text;
  private armorLabel!: Phaser.GameObjects.Text;
  private energyLabel!: Phaser.GameObjects.Text;
  private skillLabel!: Phaser.GameObjects.Text;
  private weaponLabel!: Phaser.GameObjects.Text;
  private goldLabel!: Phaser.GameObjects.Text;
  private autoAimLabel!: Phaser.GameObjects.Text;
  private pauseLabel!: Phaser.GameObjects.Text;
  private bossHudGfx!: Phaser.GameObjects.Graphics;
  private bossNameLabel!: Phaser.GameObjects.Text;

  // Keys
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    j: Phaser.Input.Keyboard.Key;
    f: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
  };
  private fireHeld = false;

  constructor() {
    super('DungeonRoom');
  }

  create(): void {
    this.input.enabled = true;
    ensureAllTextures(this);

    const run = getRun();
    this.enemies.clear();
    this.activeEnemyIds.clear();
    this.boss = null;
    this.hazards = [];
    this.totems = [];
    this.pickups = [];
    this.sanctuaries = [];
    this.chest = null;
    this.shrine = null;
    this.activeModal = null;
    this.modalOpen = false;
    this.pauseModalOpen = false;
    this.blessingOffered = false;
    this.transitioning = false;
    this.doorOpen = false;
    this.roomLocked = false;
    this.fireHeld = false;
    this.touchFiring = false;
    this.moveVec = { x: 0, y: 0 };
    this.joystickPointerId = null;
    this.enemySeq = 0;
    this.totemSeq = 0;
    this.totalWaves = 1;
    this.waveIndex = 0;
    this.wavePending = false;
    this.waveCompositions = [];
    this.perWave = 1;
    this.lastAttackAt = 0;
    this.lastSkillAt = -10000;
    this.invulnUntil = 0;
    this.dashingUntil = 0;
    this.nextAfterimageAt = 0;
    this.lastDamageAt = -10000;
    this.hitStopUntil = 0;
    this.touchUI = isTouchDevice();

    this.kind = CHAPTER_FLOW[Math.min(run.roomInChapter, CHAPTER_FLOW.length - 1)] ?? 'combat';
    sfx.setMusicMode(
      this.kind === 'boss'
        ? 'boss'
        : this.kind === 'elite'
          ? 'elite'
          : this.kind === 'combat'
            ? 'combat'
            : 'exploration',
    );

    const salt = run.chapter * 10007 + run.roomInChapter * 7919 + run.roomsClearedTotal * 313;
    this.rng = new Rng(run.seed ^ salt);

    const lastBd = run.visitedBackdrops[run.visitedBackdrops.length - 1];
    const backdropId = pickRandomBackdrop(this.rng, lastBd);
    recordBackdropVisit(backdropId);
    const backdrop = getBackdrop(backdropId);

    this.plan = generateRoomPlan(this.rng, this.kind, backdropId, run.chapter);
    this.challenge = this.plan.challenge;
    this.totalWaves = Math.max(1, this.plan.waveCount);
    this.perWave = Math.max(1, this.plan.enemiesPerWave);

    // Pre-roll each wave's threat formation so encounters are deterministic and
    // visibly composed (flankers, bruiser + artillery, then casters).
    this.waveCompositions = [];
    if (this.kind === 'combat' || this.kind === 'elite') {
      const pool = enemiesForChapter(run.chapter);
      for (let wave = 0; wave < this.totalWaves; wave++) {
        this.waveCompositions.push(
          buildWaveComposition(this.rng, pool, wave, this.perWave, this.kind === 'elite'),
        );
      }
    }

    // Compact arena centered cleanly in the 960x540 camera
    this.physics.world.setBounds(TILE_SIZE, TILE_SIZE, ROOM_W - TILE_SIZE * 2, ROOM_H - TILE_SIZE * 2);
    this.cameras.main.setBounds(
      -(this.scale.width - ROOM_W) / 2,
      -(this.scale.height - ROOM_H) / 2 - 12,
      this.scale.width,
      this.scale.height,
    );
    this.cameras.main.setBackgroundColor(backdrop.floorDark);
    this.cameras.main.fadeIn(200, 0, 0, 0);

    // 1. Tiled Floor
    this.add.tileSprite(ROOM_W / 2, ROOM_H / 2, ROOM_W, ROOM_H, `tile-${backdropId}`).setDepth(0);
    if (backdrop.ambientDark) {
      this.add.rectangle(ROOM_W / 2, ROOM_H / 2, ROOM_W, ROOM_H, 0x0b0514, 0.24).setDepth(1);
    }

    // 2. Ornate Perimeter Bagan Walls
    this.walls = this.physics.add.staticGroup();
    for (let c = 0; c < ROOM_COLS; c++) {
      this.placeWallTile(c * TILE_SIZE + 16, 16, backdropId);
      this.placeWallTile(c * TILE_SIZE + 16, ROOM_H - 16, backdropId);
    }
    for (let r = 1; r < ROOM_ROWS - 1; r++) {
      this.placeWallTile(16, r * TILE_SIZE + 16, backdropId);
      this.placeWallTile(ROOM_W - 16, r * TILE_SIZE + 16, backdropId);
    }

    // 3. Props, Hazards & Destructible Urns
    this.propsGroup = this.physics.add.staticGroup();
    for (const p of this.plan.props) {
      this.add.ellipse(p.x, p.y + 14, 30, 12, 0x000000, 0.35).setDepth(3);
      const img = this.propsGroup.create(p.x, p.y, p.textureKey) as Phaser.Physics.Arcade.Image;
      img.setDepth(8);
      img.refreshBody();
      const body = img.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(26, 24);
      body.setOffset((img.width - 26) / 2, img.height - 26);
    }

    for (const h of this.plan.hazards) {
      const sprite = this.add.image(h.x, h.y, 'prop-hazard').setDepth(2).setAlpha(0.7);
      if (this.challenge.kind === 'bramble') sprite.setTint(0x63a66d);
      else if (this.challenge.kind === 'current') sprite.setTint(0x6fd8ec);
      else if (this.challenge.kind === 'curse-totem') sprite.setTint(0xe36da7);
      else if (this.challenge.kind === 'geyser') sprite.setTint(0xa4e072);
      else sprite.setTint(this.challenge.accentColor);
      const gfx = this.add.graphics().setDepth(3);
      this.hazards.push({
        x: h.x,
        y: h.y,
        radius: h.radius,
        length: h.length ?? h.radius * 2,
        angle: h.angle ?? 0,
        sprite,
        gfx,
        state: 'idle',
        stateUntil: 0,
        nextCycleAt: this.time.now + 900 + Math.random() * 1200,
        nextTickAt: 0,
      });
    }

    this.urnGroup = this.physics.add.staticGroup();
    for (const u of this.plan.urns) {
      this.add.ellipse(u.x, u.y + 10, 20, 8, 0x000000, 0.3).setDepth(3);
      const urn = this.urnGroup.create(u.x, u.y, 'prop-urn') as Phaser.Physics.Arcade.Image;
      urn.setDepth(8);
      urn.refreshBody();
    }

    // 3b. Curse totems (dark sanctuary objective)
    this.totemsGroup = this.physics.add.staticGroup();
    for (const t of this.plan.totems) {
      this.createTotem(t.x, t.y);
    }

    // 4. Exit Gate
    this.door = this.physics.add.staticImage(this.plan.doorPos.x, this.plan.doorPos.y, 'door-locked').setDepth(9);
    this.doorArrow = myTextCentered(this, this.plan.doorPos.x, this.plan.doorPos.y - 34, '▼ ထွက်ပေါက်', {
      size: 12,
      bold: true,
      color: '#ffe066',
      strokeColor: '#120816',
      strokeThickness: 4,
    })
      .setDepth(30)
      .setVisible(false);

    // 5. Player & Weapon
    const hero = getHero(run.heroId);
    const weapon = getWeapon(run.weaponId);
    this.playerShadow = this.add.ellipse(this.plan.playerSpawn.x, this.plan.playerSpawn.y + 14, 24, 10, 0x000000, 0.42).setDepth(5);
    this.player = this.physics.add.sprite(this.plan.playerSpawn.x, this.plan.playerSpawn.y, `hero-${hero.id}-0`);
    this.player.setDepth(11);
    this.player.setCollideWorldBounds(true);
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    pBody.setSize(20, 20);
    pBody.setOffset((this.player.width - 20) / 2, (this.player.height - 20) / 2);

    this.weaponSprite = this.add.image(this.player.x, this.player.y, weapon.textureKey).setDepth(13);

    // 6. Combat Groups & HUD (HUD created BEFORE spawning boss)
    this.enemyGroup = this.physics.add.group();
    this.playerBullets = this.physics.add.group();
    this.enemyBullets = this.physics.add.group();
    this.createHud();

    // 7. Spawn Room Contents
    if (this.kind === 'combat' || this.kind === 'elite') {
      this.roomLocked = true;
      this.waveIndex = 0;
      this.spawnWave(0);
    } else if (this.kind === 'boss') {
      const bossKind = bossForChapter(run.chapter);
      this.spawnBoss(bossKind, this.plan.bossSpawn.x, this.plan.bossSpawn.y);
      this.roomLocked = true;
    } else {
      // Shrine / Treasure Room
      const chestSprite = this.physics.add
        .staticImage(ROOM_W * 0.5, ROOM_H * 0.4, 'prop-chest-closed')
        .setDepth(9);
      this.chest = { sprite: chestSprite, opened: false };

      const shrineSprite = this.physics.add
        .staticImage(ROOM_W * 0.5, ROOM_H * 0.62, 'prop-shrine')
        .setDepth(9);
      this.shrine = { sprite: shrineSprite, used: false };

      this.blessingOffered = true;
      this.unlockDoor(true);
    }

    // 7b. Rotating sunbeam challenge (pagoda plains)
    if (this.challenge.kind === 'sunbeam' && this.kind !== 'shrine' && this.kind !== 'boss') {
      this.sunbeamGfx = this.add.graphics().setDepth(6);
    }

    // 8. Colliders & Overlaps
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.player, this.propsGroup);
    this.physics.add.collider(this.player, this.urnGroup);
    this.physics.add.collider(this.player, this.totemsGroup);
    this.physics.add.collider(this.enemyGroup, this.walls);
    this.physics.add.collider(this.enemyGroup, this.propsGroup);
    this.physics.add.collider(this.enemyGroup, this.enemyGroup);

    this.physics.add.collider(this.playerBullets, this.walls, (b) => {
      this.destroyBullet(b as Phaser.Physics.Arcade.Sprite);
    });
    this.physics.add.collider(this.playerBullets, this.propsGroup, (b) => {
      this.destroyBullet(b as Phaser.Physics.Arcade.Sprite);
    });
    this.physics.add.overlap(this.playerBullets, this.urnGroup, (b, u) => {
      this.smashUrn(u as Phaser.Physics.Arcade.Image);
      const bullet = b as Phaser.Physics.Arcade.Sprite;
      const data = bullet.getData('pData') as ProjectileData | undefined;
      if (!data || data.pierceLeft <= 0) {
        this.destroyBullet(bullet);
      }
    });

    this.physics.add.overlap(this.playerBullets, this.totemsGroup, (b, target) => {
      this.onPlayerBulletHitTotem(
        b as Phaser.Physics.Arcade.Sprite,
        target as Phaser.Physics.Arcade.Image,
      );
    });

    this.physics.add.collider(this.enemyBullets, this.walls, (b) => {
      this.destroyBullet(b as Phaser.Physics.Arcade.Sprite);
    });
    this.physics.add.collider(this.enemyBullets, this.propsGroup, (b) => {
      this.destroyBullet(b as Phaser.Physics.Arcade.Sprite);
    });

    this.physics.add.overlap(this.playerBullets, this.enemyGroup, (b, target) => {
      this.onPlayerBulletHitEnemy(
        b as Phaser.Physics.Arcade.Sprite,
        target as Phaser.Physics.Arcade.Sprite,
      );
    });

    this.physics.add.overlap(this.playerBullets, this.enemyBullets, (pb, eb) => {
      const pBullet = pb as Phaser.Physics.Arcade.Sprite;
      const eBullet = eb as Phaser.Physics.Arcade.Sprite;
      const data = pBullet.getData('pData') as ProjectileData | undefined;
      if (data?.clearsBullets) {
        this.spawnBurst(eBullet.x, eBullet.y, 0xffe066, 4);
        this.destroyBullet(eBullet);
        sfx.playDeflect();
      }
    });

    this.physics.add.overlap(this.player, this.enemyBullets, (_p, eb) => {
      if (this.modalOpen) return;
      const dmg = ((eb as Phaser.Physics.Arcade.Sprite).getData('dmg') as number) || 1;
      this.destroyBullet(eb as Phaser.Physics.Arcade.Sprite);
      this.damagePlayer(dmg);
    });

    this.physics.add.overlap(this.player, this.enemyGroup, (_p, target) => {
      if (this.modalOpen) return;
      const eSprite = target as Phaser.Physics.Arcade.Sprite;
      if (eSprite.getData('isBoss') && this.boss) {
        this.damagePlayer(getBossDef(this.boss.kind).contactDamage);
      } else {
        const uid = eSprite.getData('unitId') as string;
        const unit = this.enemies.get(uid);
        if (unit) {
          // Manifesting enemies cannot body-check the player for free.
          if (this.time.now < unit.spawnGraceUntil) return;
          this.damagePlayer(getEnemyDef(unit.kind).contactDamage);
        }
      }
    });

    // 9. Interact Prompt & Aim Reticle
    this.interactPrompt = myTextCentered(this, 0, 0, '', {
      size: 12.5,
      bold: true,
      color: '#ffe57f',
      strokeColor: '#120816',
      strokeThickness: 4,
    })
      .setDepth(85)
      .setVisible(false);

    this.aimReticle = this.add.graphics().setDepth(25);

    // 10. Input Setup & Initial HUD Sync
    this.refreshHud();
    this.bindInput();
    if (this.touchUI) this.createTouchControls();

    const roomKindName =
      this.kind === 'boss'
        ? 'အတွင်းစိတ် စမ်းသပ်ခန်း (Boss)'
        : this.kind === 'elite'
          ? 'အထူးရန်သူအုပ်စုခန်း (Elite)'
          : this.kind === 'shrine'
            ? 'ရတနာနှင့် မေတ္တာစခန်း'
            : 'တိုက်ပွဲခန်း';
    spawnFloatingText(
      this,
      ROOM_W / 2,
      86,
      `${backdrop.nameMy} — ${roomKindName}`,
      backdrop.accentHex,
      16,
    );

    if (this.roomLocked) sfx.playRoomLock();
    if (this.kind === 'combat' || this.kind === 'elite' || this.kind === 'boss') {
      this.time.delayedCall(520, () => {
        if (!this.scene.isActive('DungeonRoom') || this.transitioning) return;
        spawnFloatingText(
          this,
          ROOM_W / 2,
          ROOM_H / 2 - 44,
          `${this.challenge.nameMy}\n${this.challenge.objectiveMy}`,
          this.challenge.accentHex,
          13,
          2800,
        );
      });
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      sfx.duckMusic(false);
      sfx.setCombatPressure(0);
      this.touchFiring = false;
      this.moveVec = { x: 0, y: 0 };
      this.joystickPointerId = null;
      this.input.keyboard?.removeAllListeners();
      this.input.keyboard?.resetKeys();
      this.input.removeAllListeners();
      this.joystickBase = null;
      this.joystickRing = null;
      this.joystickKnob = null;
      this.mobileSkillBtn = null;
      this.mobileSwapBtn = null;
      this.mobileAimBtn = null;
      this.sunbeamGfx = null;
    });
  }

  private createTotem(x: number, y: number): void {
    const id = `totem-${++this.totemSeq}`;
    this.add.ellipse(x, y + 18, 34, 12, 0x000000, 0.4).setDepth(4);
    const sprite = this.totemsGroup.create(x, y, 'prop-totem') as Phaser.Physics.Arcade.Image;
    sprite.setDepth(9);
    sprite.setTint(0xe8a9d0);
    sprite.refreshBody();
    const body = sprite.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(20, 24);
    body.setOffset((sprite.width - 20) / 2, sprite.height - 26);

    const gfx = this.add.graphics().setDepth(7);
    const hpBar = this.add.graphics().setDepth(23);
    this.totems.push({
      id,
      x,
      y,
      hp: 90 + getRun().chapter * 34,
      maxHp: 90 + getRun().chapter * 34,
      sprite,
      gfx,
      hpBar,
      alive: true,
      nextShotAt: this.time.now + 1300 + Math.random() * 800,
    });
  }

  private spawnWave(index: number): void {
    const composition = this.waveCompositions[index] ?? [];
    const fallbackPool = enemiesForChapter(getRun().chapter);
    let spawned = 0;

    for (let slot = 0; slot < this.perWave; slot++) {
      const kind = composition[slot] ?? this.rng.pick(fallbackPool);
      const sp = this.pickWaveSpawn(index * this.perWave + slot);
      // Elite rooms lead each wave with one champion; the rest form its escort.
      const makeElite = this.kind === 'elite' && slot === 0;
      // Ranged casters threaten first, melee closes in a beat later. This reads
      // as a coordinated pincer instead of eight attacks in the same frame.
      const roleDelay = kind === 'wizzar' || kind === 'pritta' ? 620 : 1020;
      const attackDelay = roleDelay + slot * TUNING.waves.attackStaggerMs;
      this.spawnEnemy(kind, sp.x, sp.y, false, makeElite, attackDelay);
      spawned += 1;
    }

    this.waveIndex = index;
    if (spawned <= 0) return;

    const threat = describeWaveThreat(composition.length > 0 ? composition : fallbackPool);
    const waveLabel =
      this.totalWaves > 1
        ? `လှိုင်း ${index + 1}/${this.totalWaves} — ${threat}`
        : `ရန်သူ — ${threat}`;
    spawnFloatingText(
      this,
      ROOM_W / 2,
      ROOM_H * 0.3,
      waveLabel,
      index === this.totalWaves - 1 ? '#ff8a8a' : this.challenge.accentHex,
      index === this.totalWaves - 1 ? 17 : 15,
      1900,
    );
    this.cameras.main.shake(150, 0.0045);
    sfx.playWaveWarning(index, this.totalWaves);
  }

  /** Cycles spawn points so late waves never run dry on a tight arena plan. */
  private pickWaveSpawn(seedIndex: number): { x: number; y: number } {
    const spawns = this.plan.enemySpawns;
    const base =
      spawns.length > 0
        ? spawns[seedIndex % spawns.length]
        : { x: ROOM_W * 0.72, y: ROOM_H * 0.5 };
    return {
      x: Phaser.Math.Clamp(
        base.x + this.rng.range(-14, 14),
        TILE_SIZE + 28,
        ROOM_W - TILE_SIZE - 28,
      ),
      y: Phaser.Math.Clamp(
        base.y + this.rng.range(-14, 14),
        TILE_SIZE + 28,
        ROOM_H - TILE_SIZE - 28,
      ),
    };
  }

  private placeWallTile(x: number, y: number, backdropId: string): void {
    const wall = this.walls.create(x, y, `wall-${backdropId}`) as Phaser.Physics.Arcade.Image;
    wall.setDepth(6);
    wall.refreshBody();
  }

  private createHud(): void {
    const W = this.scale.width;
    const H = this.scale.height;
    this.hudGfx = this.add.graphics().setScrollFactor(0).setDepth(100);

    // Top-left vitals panel
    makePanel(this, 158, 63, 300, 114, {
      fill: PALETTE.panelDark,
      fillAlpha: 0.9,
      borderColor: PALETTE.borderGold,
      borderAlpha: 0.85,
      radius: 20,
    })
      .setScrollFactor(0)
      .setDepth(99);

    this.hpLabel = myText(this, 14, 10, '', { size: 11, bold: true, color: '#ff9ca8' })
      .setScrollFactor(0)
      .setDepth(101);
    this.armorLabel = myText(this, 14, 44, '', { size: 11, bold: true, color: '#9cd0ff' })
      .setScrollFactor(0)
      .setDepth(101);
    this.energyLabel = myText(this, 14, 78, '', { size: 11, bold: true, color: '#8ef5eb' })
      .setScrollFactor(0)
      .setDepth(101);

    // Top-right info panel. On mobile it is shorter so the lower-right action
    // buttons have room, and it carries weapon/objective copy instead of the
    // bottom keyboard bars.
    const rightW = this.touchUI ? 336 : 292;
    const rightH = this.touchUI ? 106 : 140;
    const rightX = W - 8 - rightW / 2;
    makePanel(this, rightX, 6 + rightH / 2, rightW, rightH, {
      fill: PALETTE.panelDark,
      fillAlpha: 0.9,
      borderColor: PALETTE.borderMuted,
      borderAlpha: 0.9,
      radius: 20,
    })
      .setScrollFactor(0)
      .setDepth(99);

    const run = getRun();
    const bd = getBackdrop(this.plan.backdropId);
    const chapterTxt = myText(
      this,
      W - 16,
      8,
      `အခန်း (${run.chapter}/${TOTAL_CHAPTERS}) • ${run.roomInChapter + 1}/${ROOMS_PER_CHAPTER}`,
      { size: 11, bold: true, color: '#ffe082', align: 'right' },
    )
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(101);
    fitTextToBox(chapterTxt, rightW - 20, 28, 9);

    const backdropTxt = myText(this, W - 16, 34, `${bd.nameMy} • ${this.challenge.nameMy}`, {
      size: 10.5,
      color: '#d9c8e8',
      align: 'right',
      wrapWidth: rightW - 20,
      lineSpacing: 2,
    })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(101);
    fitTextToBox(backdropTxt, rightW - 20, 28, 8);

    this.goldLabel = myText(this, W - 16, this.touchUI ? 62 : 72, '', {
      size: 10.5,
      bold: true,
      color: '#ffd54f',
      align: 'right',
    })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(101);

    this.autoAimLabel = myText(this, 676, 104, '', {
      size: 10.5,
      bold: true,
      color: '#7ef2c2',
    })
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(101)
      .setVisible(!this.touchUI)
      .setInteractive({ useHandCursor: true });

    this.autoAimLabel.on('pointerup', () => {
      toggleAutoAim();
      this.refreshHud();
    });

    this.pauseLabel = myText(this, W - 16, 104, '[P] အကူအညီ', {
      size: 10.5,
      bold: true,
      color: '#d8c8eb',
      align: 'right',
    })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(101)
      .setVisible(!this.touchUI)
      .setInteractive({ useHandCursor: true });

    this.pauseLabel.on('pointerup', () => this.togglePauseModal());

    if (this.touchUI) {
      // Compact weapon/objective line tucked inside the info panel.
      this.weaponLabel = myText(this, W - 16, 82, '', {
        size: 10.5,
        bold: true,
        color: '#fff3cc',
        align: 'right',
        wrapWidth: rightW - 20,
        lineSpacing: 2,
      })
        .setOrigin(1, 0)
        .setScrollFactor(0)
        .setDepth(101);
      this.skillLabel = myText(this, 0, 0, '', { size: 10 }).setVisible(false);
    } else {
      // Bottom-left Weapon bar
      makePanel(this, 195, H - 24, 374, 38, {
        fill: PALETTE.panelDark,
        fillAlpha: 0.9,
        borderColor: PALETTE.borderMuted,
        borderAlpha: 0.9,
        radius: 14,
      })
        .setScrollFactor(0)
        .setDepth(99);

      this.weaponLabel = myText(this, 16, H - 39, '', {
        size: 11.5,
        bold: true,
        color: '#fff3cc',
        wrapWidth: 356,
        lineSpacing: 2,
      })
        .setScrollFactor(0)
        .setDepth(101);

      // Bottom-right Skill bar
      makePanel(this, W - 185, H - 24, 354, 38, {
        fill: PALETTE.panelDark,
        fillAlpha: 0.9,
        borderColor: PALETTE.borderMuted,
        borderAlpha: 0.9,
        radius: 14,
      })
        .setScrollFactor(0)
        .setDepth(99);

      this.skillLabel = myText(this, W - 16, H - 39, '', {
        size: 11.5,
        bold: true,
        color: '#7ef2d4',
        align: 'right',
        wrapWidth: 342,
        lineSpacing: 2,
      })
        .setOrigin(1, 0)
        .setScrollFactor(0)
        .setDepth(101);
    }

    // Top-center Boss HP Bar
    this.bossHudGfx = this.add.graphics().setScrollFactor(0).setDepth(102);
    this.bossNameLabel = myTextCentered(this, W / 2, 6, '', {
      size: 12,
      bold: true,
      color: '#ffe082',
      strokeColor: '#120816',
      strokeThickness: 4,
      wrapWidth: this.touchUI ? 270 : 330,
      lineSpacing: 2,
    })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(103)
      .setVisible(false);
  }

  private bindInput(): void {
    if (this.touchUI && this.input.manager.pointersTotal < 4) {
      this.input.addPointer(3);
    }

    const kb = this.input.keyboard;
    if (!kb) return;
    this.keys = {
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      j: kb.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      f: kb.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      m: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
    };

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.modalOpen) return;
      sfx.unlock();
      if (this.touchUI) {
        // Left half of the screen summons the floating movement joystick.
        if (this.canStartJoystick(ptr)) this.beginJoystick(ptr);
        return;
      }
      if (ptr.rightButtonDown()) {
        this.triggerSkill();
      } else {
        this.fireHeld = true;
      }
    });
    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (this.touchUI) this.moveJoystick(ptr);
    });
    const release = (ptr: Phaser.Input.Pointer) => {
      if (this.touchUI) this.endJoystick(ptr);
      else this.fireHeld = false;
    };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);

    kb.on('keydown-SPACE', () => {
      if (this.modalOpen) return;
      sfx.unlock();
      this.triggerSkill();
    });
    kb.on('keydown-Q', () => {
      if (this.modalOpen) return;
      toggleAutoAim();
      this.refreshHud();
      spawnFloatingText(
        this,
        this.player.x,
        this.player.y - 32,
        isAutoAimEnabled() ? 'အလိုအလျောက်ချိန်: ဖွင့်' : 'အလိုအလျောက်ချိန်: ပိတ်',
        '#7ef2c2',
        13,
      );
    });
    kb.on('keydown-E', () => {
      if (!this.modalOpen) this.tryInteract();
    });
    kb.on('keydown-F', () => {
      if (!this.modalOpen) this.swapSecondaryWeapon();
    });
    kb.on('keydown-M', () => {
      toggleMuted();
      sfx.applyMuteState();
      if (!isMuted()) sfx.playPickup();
      spawnFloatingText(
        this,
        this.player.x,
        this.player.y - 32,
        isMuted() ? 'အသံ ပိတ်' : 'အသံ ဖွင့်',
        '#ffd54f',
        13,
      );
    });
    kb.on('keydown-P', () => this.togglePauseModal());
    kb.on('keydown-ESC', () => this.togglePauseModal());
  }

  private canStartJoystick(ptr: Phaser.Input.Pointer): boolean {
    if (this.joystickPointerId !== null) return false;
    const W = this.scale.width;
    const H = this.scale.height;
    return ptr.x > 10 && ptr.x < W * 0.44 && ptr.y > 140 && ptr.y < H - 12;
  }

  private beginJoystick(ptr: Phaser.Input.Pointer): void {
    const W = this.scale.width;
    const H = this.scale.height;
    this.joystickPointerId = ptr.id;
    this.joystickOrigin = {
      x: Phaser.Math.Clamp(ptr.x, 68, W * 0.44),
      y: Phaser.Math.Clamp(ptr.y, 150, H - 72),
    };
    if (this.joystickBase) {
      this.joystickBase
        .setPosition(this.joystickOrigin.x, this.joystickOrigin.y)
        .setVisible(true)
        .setAlpha(0.95);
    }
    if (this.joystickRing) {
      this.joystickRing.setPosition(this.joystickOrigin.x, this.joystickOrigin.y).setVisible(true);
    }
    if (this.joystickKnob) {
      this.joystickKnob
        .setPosition(this.joystickOrigin.x, this.joystickOrigin.y)
        .setVisible(true)
        .setAlpha(0.95);
    }
    this.moveVec = { x: 0, y: 0 };
  }

  private moveJoystick(ptr: Phaser.Input.Pointer): void {
    if (ptr.id !== this.joystickPointerId) return;
    const maxRadius = 54;
    const dx = ptr.x - this.joystickOrigin.x;
    const dy = ptr.y - this.joystickOrigin.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 5) {
      this.moveVec = { x: 0, y: 0 };
      this.joystickKnob?.setPosition(this.joystickOrigin.x, this.joystickOrigin.y);
      return;
    }
    const nx = dx / dist;
    const ny = dy / dist;
    const clamped = Math.min(dist, maxRadius);
    this.moveVec = { x: nx * (clamped / maxRadius), y: ny * (clamped / maxRadius) };
    this.joystickKnob?.setPosition(
      this.joystickOrigin.x + nx * clamped,
      this.joystickOrigin.y + ny * clamped,
    );
  }

  private endJoystick(ptr: Phaser.Input.Pointer): void {
    if (ptr.id !== this.joystickPointerId) return;
    this.joystickPointerId = null;
    this.moveVec = { x: 0, y: 0 };
    this.joystickBase?.setVisible(false);
    this.joystickRing?.setVisible(false);
    this.joystickKnob?.setVisible(false);
  }

  private createTouchControls(): void {
    const W = this.scale.width;
    const H = this.scale.height;

    // Touch-to-appear left movement joystick.
    this.joystickBase = this.add
      .circle(0, 0, 58, 0x0f0914, 0.34)
      .setStrokeStyle(2, PALETTE.borderGold, 0.55)
      .setScrollFactor(0)
      .setDepth(158)
      .setVisible(false);
    this.joystickRing = this.add
      .circle(0, 0, 40, 0x000000, 0)
      .setStrokeStyle(1, 0xffffff, 0.18)
      .setScrollFactor(0)
      .setDepth(159)
      .setVisible(false);
    this.joystickKnob = this.add
      .circle(0, 0, 23, PALETTE.borderGold, 0.32)
      .setStrokeStyle(2, 0xffefbe, 0.92)
      .setScrollFactor(0)
      .setDepth(160)
      .setVisible(false);

    // Rounded right-side action cluster, deliberately clear of the HUD and
    // each other. The fire button is holdable; everything else is a tap.
    makeRoundButton(this, W - 82, H - 88, {
      radius: 42,
      label: 'ပစ်',
      fontSize: 15,
      fill: 0x6b2847,
      borderColor: 0xffd27a,
      holdable: true,
      onDown: () => {
        this.touchFiring = true;
      },
      onUp: () => {
        this.touchFiring = false;
      },
    });
    this.mobileSkillBtn = makeRoundButton(this, W - 166, H - 66, {
      radius: 31,
      label: 'စွမ်း',
      fontSize: 11.5,
      fill: 0x2f5f57,
      borderColor: 0x8ef5db,
      onDown: () => {
        if (!this.modalOpen) this.triggerSkill();
      },
    });
    makeRoundButton(this, W - 78, H - 178, {
      radius: 27,
      label: 'ယူ',
      fontSize: 11.5,
      fill: 0x45275c,
      borderColor: 0xd7b6f2,
      onDown: () => {
        if (!this.modalOpen) this.tryInteract();
      },
    });
    this.mobileSwapBtn = makeRoundButton(this, W - 158, H - 146, {
      radius: 24,
      label: 'လဲ',
      fontSize: 10.5,
      fill: 0x2c1d38,
      borderColor: 0x9b82b5,
      onDown: () => {
        if (!this.modalOpen) this.swapSecondaryWeapon();
      },
    });
    this.mobileSwapBtn.container.setVisible(false);

    // Pause and auto-aim controls sit just below the info panel.
    this.mobileAimBtn = makeRoundButton(this, W - 86, 132, {
      radius: 20,
      label: 'ချိန်',
      fontSize: 8.5,
      fill: 0x28473c,
      borderColor: 0x7ef2c2,
      onDown: () => {
        toggleAutoAim();
        this.refreshHud();
      },
    });
    makeRoundButton(this, W - 34, 132, {
      radius: 20,
      label: 'II',
      fontSize: 13,
      fill: 0x2c1d38,
      borderColor: 0xd8c8eb,
      onDown: () => this.togglePauseModal(),
    });
  }

  private freezeMotion(): void {
    this.fireHeld = false;
    this.touchFiring = false;
    this.moveVec = { x: 0, y: 0 };
    this.joystickPointerId = null;
    this.joystickBase?.setVisible(false);
    this.joystickRing?.setVisible(false);
    this.joystickKnob?.setVisible(false);
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    for (const u of this.enemies.values()) {
      (u.sprite.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
    if (this.boss && this.boss.sprite.active) {
      (this.boss.sprite.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
  }

  private togglePauseModal(): void {
    if (this.transitioning) return;
    if (this.modalOpen) {
      // Only the pause overlay may be dismissed here. A blessing/level-up
      // modal must be resolved by choosing a card, otherwise P/tap could
      // silently discard the reward.
      if (!this.pauseModalOpen || !this.activeModal) return;
      this.activeModal.destroy();
      this.activeModal = null;
      this.modalOpen = false;
      this.pauseModalOpen = false;
      sfx.duckMusic(false);
      return;
    }
    this.modalOpen = true;
    this.pauseModalOpen = true;
    sfx.duckMusic(true);
    this.freezeMotion();
    this.activeModal = showPauseHelpModal(this, () => {
      this.activeModal = null;
      this.modalOpen = false;
      this.pauseModalOpen = false;
      sfx.duckMusic(false);
    });
  }

  update(time: number, delta: number): void {
    if (this.transitioning || this.modalOpen) return;
    if (time < this.hitStopUntil) return;

    const dt = delta / 1000;

    this.updatePlayerMovement(time, dt);
    this.updateAim(time);

    if (this.fireHeld || this.touchFiring || this.keys?.j.isDown) {
      this.tryAttack(time);
    }

    this.updateRegen(time, dt);
    this.updateHazards(time);
    this.updateSunbeam(time);
    this.updateSanctuaries(time);
    this.updateTotems(time);
    this.updateEnemies(time, dt);
    this.updateBoss(time, dt);
    this.updateBullets(time, dt);
    this.updatePickups();
    this.updateInteractPrompt();
    sfx.setCombatPressure(this.activeEnemyIds.size);

    if (this.roomLocked) this.checkRoomClear();

    if (this.doorOpen) {
      const distToDoor = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.door.x,
        this.door.y,
      );
      if (distToDoor < 36) {
        this.enterNextRoom();
      }
    }

    this.refreshHud();
  }

  private updatePlayerMovement(time: number, dt: number): void {
    const run = getRun();
    const hero = getHero(run.heroId);
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (time < this.dashingUntil) {
      this.playerShadow.setPosition(this.player.x, this.player.y + 14);
      if (time >= this.nextAfterimageAt) {
        this.nextAfterimageAt = time + 45;
        this.spawnAfterimage(this.player.x, this.player.y, this.player.texture.key, hero.accentColor);
      }
      return;
    }

    let vx = 0;
    let vy = 0;
    let magnitude = 0;
    if (this.touchUI) {
      vx = this.moveVec.x;
      vy = this.moveVec.y;
      magnitude = Math.min(1, Math.hypot(vx, vy));
    } else {
      if (this.keys.a.isDown || this.keys.left.isDown) vx -= 1;
      if (this.keys.d.isDown || this.keys.right.isDown) vx += 1;
      if (this.keys.w.isDown || this.keys.up.isDown) vy -= 1;
      if (this.keys.s.isDown || this.keys.down.isDown) vy += 1;
      magnitude = Math.hypot(vx, vy) > 0 ? 1 : 0;
    }

    // Persistent bramble patches slow movement while standing inside them.
    let slowMult = 1;
    for (const h of this.hazards) {
      if (this.challenge.kind !== 'bramble') break;
      if (this.pointNearHazard(h, this.player.x, this.player.y, 4)) {
        slowMult = Math.min(slowMult, this.challenge.hazard.slowPct);
      }
    }

    const moveSpeed =
      hero.speed * (1 + run.speedBonusPct / 100) * slowMult * TUNING.player.moveSpeedScale;
    let targetVx = 0;
    let targetVy = 0;
    if (magnitude > 0.02) {
      const len = Math.hypot(vx, vy) || 1;
      targetVx = (vx / len) * moveSpeed * magnitude;
      targetVy = (vy / len) * moveSpeed * magnitude;
      if (time >= this.playerAnimAt) {
        this.playerFrame = this.playerFrame === 0 ? 1 : 0;
        this.player.setTexture(`hero-${hero.id}-${this.playerFrame}`);
        this.playerAnimAt = time + TUNING.player.animFrameMs;
      }
      if (targetVx < -5) this.player.setFlipX(true);
      else if (targetVx > 5) this.player.setFlipX(false);
    } else if (this.playerFrame !== 0) {
      this.playerFrame = 0;
      this.player.setTexture(`hero-${hero.id}-0`);
    }

    // Exponential steering gives the hero weight without feeling floaty:
    // quick enough to dodge, smooth enough to stop the old twitchy snap.
    const rate = magnitude > 0.02 ? TUNING.player.accelerateRate : TUNING.player.brakeRate;
    const alpha = 1 - Math.exp(-rate * dt);
    body.setVelocity(
      Phaser.Math.Linear(body.velocity.x, targetVx, alpha),
      Phaser.Math.Linear(body.velocity.y, targetVy, alpha),
    );
    this.playerShadow.setPosition(this.player.x, this.player.y + 14);
  }

  private spawnAfterimage(x: number, y: number, tex: string, tint: number): void {
    const ghost = this.add.image(x, y, tex).setDepth(10).setAlpha(0.55).setTint(tint).setFlipX(this.player.flipX);
    this.tweens.add({
      targets: ghost,
      alpha: 0,
      scale: 0.9,
      duration: 210,
      onComplete: () => ghost.destroy(),
    });
  }

  private spawnSwingArc(angle: number, color: number, radius = 34): void {
    const g = this.add.graphics().setDepth(17);
    g.lineStyle(4, color, 0.9);
    g.beginPath();
    g.arc(this.player.x, this.player.y, radius, angle - 0.85, angle + 0.85);
    g.strokePath();
    this.tweens.add({
      targets: g,
      alpha: 0,
      duration: 130,
      onComplete: () => g.destroy(),
    });
  }

  private updateAim(time: number): void {
    this.aimReticle.clear();
    let target: { x: number; y: number } | null = null;

    if (isAutoAimEnabled()) {
      let bestDist = 480;
      for (const u of this.enemies.values()) {
        if (!u.sprite.active) continue;
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, u.sprite.x, u.sprite.y);
        if (d < bestDist) {
          bestDist = d;
          target = { x: u.sprite.x, y: u.sprite.y };
        }
      }
      if (this.boss && this.boss.sprite.active) {
        const d = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          this.boss.sprite.x,
          this.boss.sprite.y,
        );
        if (d < bestDist) {
          target = { x: this.boss.sprite.x, y: this.boss.sprite.y };
        }
      }
    }

    if (target) {
      this.aimAngle = Phaser.Math.Angle.Between(this.player.x, this.player.y, target.x, target.y);
      const pulse = 18 + Math.sin(time * 0.01) * 3;
      this.aimReticle.lineStyle(2, 0xffd54f, 0.9);
      this.aimReticle.strokeCircle(target.x, target.y, pulse);
    } else if (this.touchUI) {
      // No mouse on touch devices: aim where the joystick points, or keep the
      // last facing direction when standing still.
      if (Math.hypot(this.moveVec.x, this.moveVec.y) > 0.16) {
        this.aimAngle = Math.atan2(this.moveVec.y, this.moveVec.x);
      }
    } else {
      const ptr = this.input.activePointer;
      const worldPt = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
      this.aimAngle = Phaser.Math.Angle.Between(this.player.x, this.player.y, worldPt.x, worldPt.y);
    }

    const offsetDist = 18;
    this.weaponSprite.setPosition(
      this.player.x + Math.cos(this.aimAngle) * offsetDist,
      this.player.y + Math.sin(this.aimAngle) * offsetDist + 2,
    );
    this.weaponSprite.setRotation(this.aimAngle);
    this.weaponSprite.setFlipY(Math.cos(this.aimAngle) < 0);
  }

  private tryAttack(time: number): void {
    const run = getRun();
    const weapon = getWeapon(run.weaponId);
    if (time - this.lastAttackAt < weapon.cooldownMs) return;

    const cost = run.energy >= weapon.energyCost ? weapon.energyCost : 0;
    const lowEnergyFallback = run.energy < weapon.energyCost && weapon.energyCost > 0;
    if (lowEnergyFallback && time - this.lastAttackAt < weapon.cooldownMs * 1.9) return;

    this.lastAttackAt = time;
    run.energy = Math.max(0, run.energy - cost);

    if (weapon.style === 'slash-arc') {
      sfx.playSlash();
      this.spawnSwingArc(this.aimAngle, weapon.tint, 34);
    } else if (weapon.style === 'bow-arrow') {
      sfx.playBow();
    } else if (weapon.style === 'staff-orb' || weapon.style === 'ember-burst') {
      sfx.playStaff();
    } else if (weapon.style === 'hammer-wave') {
      sfx.playHammer();
      this.spawnSwingArc(this.aimAngle, weapon.tint, 44);
      this.cameras.main.shake(95, 0.006);
      this.clearBulletsInRadius(this.player.x, this.player.y, 78);
    } else {
      sfx.playSpear();
    }

    this.tweens.add({
      targets: this.weaponSprite,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: 60,
      yoyo: true,
    });

    const count = lowEnergyFallback ? 1 : weapon.count + run.extraProjectiles;
    const spreadRad = Phaser.Math.DegToRad(Math.max(weapon.spreadDeg, count > 1 ? 10 : 0));

    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : ((i / (count - 1)) - 0.5) * spreadRad;
      const ang = this.aimAngle + offset + (count === 1 ? Phaser.Math.DegToRad((Math.random() - 0.5) * weapon.spreadDeg * TUNING.projectiles.aimJitterScale) : 0);
      const isCrit = Math.random() < weapon.critChance + run.critBonus;
      const baseDmg = (lowEnergyFallback ? weapon.damage * 0.55 : weapon.damage) * (1 + run.powerBonusPct / 100);
      const dmg = Math.max(2, Math.round(baseDmg * (isCrit ? 1.55 : 1)));

      this.spawnPlayerBullet(
        this.player.x + Math.cos(ang) * 18,
        this.player.y + Math.sin(ang) * 18,
        ang,
        weapon.projectileSpeed,
        weapon.projectileKey,
        {
          damage: dmg,
          isCrit,
          clearsBullets: weapon.clearsBullets,
          pierceLeft: weapon.pierce,
          hitIds: new Set<string>(),
          expireAt: time + weapon.rangeMs,
          spinSpeed: weapon.style === 'chakram' ? 10 : 0,
          trailColor: weapon.tint,
        },
        weapon.style === 'slash-arc' ? 1.35 : weapon.style === 'hammer-wave' ? 1.5 : 1.0,
      );
    }
  }

  private spawnPlayerBullet(
    x: number,
    y: number,
    angle: number,
    speed: number,
    textureKey: string,
    data: ProjectileData,
    scale = 1,
  ): void {
    const b = this.playerBullets.create(x, y, textureKey) as Phaser.Physics.Arcade.Sprite;
    b.setDepth(16);
    b.setScale(scale);
    b.setRotation(angle);
    b.setData('pData', data);
    const body = b.body as Phaser.Physics.Arcade.Body;
    const pacedSpeed = speed * TUNING.projectiles.playerSpeedScale;
    body.setVelocity(Math.cos(angle) * pacedSpeed, Math.sin(angle) * pacedSpeed);
  }

  private triggerSkill(): void {
    const now = this.time.now;
    const run = getRun();
    const hero = getHero(run.heroId);
    const effectiveCd = hero.skillCooldownMs * (1 - run.cooldownReductionPct / 100);
    if (now - this.lastSkillAt < effectiveCd) return;

    this.lastSkillAt = now;
    sfx.playSkill();
    spawnFloatingText(this, this.player.x, this.player.y - 34, hero.skillNameMy, hero.accentHex, 14);
    const pwr = 1 + run.powerBonusPct / 100;
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    switch (hero.id) {
      case 'shwe-nandar':
      case 'koe-myo-shin': {
        this.dashingUntil = now + 220;
        this.invulnUntil = Math.max(this.invulnUntil, now + 400);
        body.setVelocity(Math.cos(this.aimAngle) * 530 * TUNING.player.dashSpeedScale, Math.sin(this.aimAngle) * 530 * TUNING.player.dashSpeedScale);
        this.clearBulletsInRadius(this.player.x, this.player.y, 135);
        const count = hero.id === 'koe-myo-shin' ? 10 : 8;
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count;
          this.spawnPlayerBullet(this.player.x, this.player.y, ang, 390, 'proj-slash', {
            damage: Math.round(14 * pwr),
            isCrit: true,
            clearsBullets: true,
            pierceLeft: 3,
            hitIds: new Set(),
            expireAt: now + 330,
            spinSpeed: 0,
            trailColor: hero.accentColor,
          }, 1.25);
        }
        break;
      }
      case 'thone-pan-hla':
      case 'nyaung-u-hpi': {
        this.dashingUntil = now + 180;
        this.invulnUntil = Math.max(this.invulnUntil, now + 320);
        const dir = hero.id === 'thone-pan-hla' ? -1 : 1;
        body.setVelocity(dir * Math.cos(this.aimAngle) * 400 * TUNING.player.dashSpeedScale, dir * Math.sin(this.aimAngle) * 400 * TUNING.player.dashSpeedScale);
        const tex = hero.id === 'nyaung-u-hpi' ? 'proj-trident' : 'proj-arrow';
        for (let i = -3; i <= 3; i++) {
          const ang = this.aimAngle + i * 0.14;
          this.spawnPlayerBullet(this.player.x, this.player.y, ang, 690, tex, {
            damage: Math.round(13 * pwr),
            isCrit: Math.abs(i) <= 1,
            clearsBullets: false,
            pierceLeft: 2,
            hitIds: new Set(),
            expireAt: now + 820,
            spinSpeed: 0,
            trailColor: hero.accentColor,
          });
        }
        break;
      }
      case 'shin-kwa':
      case 'shin-arahan': {
        const gfx = this.add.graphics().setDepth(4);
        this.sanctuaries.push({
          x: this.player.x,
          y: this.player.y,
          radius: 105,
          until: now + 5200,
          gfx,
          nextTickAt: now + 100,
        });
        run.armor = Math.min(run.maxArmor, run.armor + 2);
        if (hero.id === 'shin-kwa') {
          run.hp = Math.min(run.maxHp, run.hp + 1);
          spawnFloatingText(this, this.player.x, this.player.y - 16, '+1 HP / +2 ဒိုင်း', '#7ef2d4', 13);
        } else {
          run.energy = Math.min(run.maxEnergy, run.energy + 35);
          spawnFloatingText(this, this.player.x, this.player.y - 16, '+2 ဒိုင်း / +35 စွမ်းအင်', '#ffe07d', 13);
        }
        break;
      }
      case 'min-mahagiri':
      case 'nga-lon-letpe': {
        this.dashingUntil = now + 190;
        this.invulnUntil = Math.max(this.invulnUntil, now + 460);
        body.setVelocity(Math.cos(this.aimAngle) * 440 * TUNING.player.dashSpeedScale, Math.sin(this.aimAngle) * 440 * TUNING.player.dashSpeedScale);
        this.time.delayedCall(180, () => {
          if (!this.scene.isActive('DungeonRoom') || this.modalOpen) return;
          sfx.playHammer();
          this.cameras.main.shake(180, 0.012);
          this.clearBulletsInRadius(this.player.x, this.player.y, 165);
          this.spawnBurst(this.player.x, this.player.y, hero.accentColor, 16);
          for (let i = 0; i < 12; i++) {
            const ang = (Math.PI * 2 * i) / 12;
            this.spawnPlayerBullet(this.player.x, this.player.y, ang, 330, 'proj-wave', {
              damage: Math.round(17 * pwr),
              isCrit: true,
              clearsBullets: true,
              pierceLeft: 3,
              hitIds: new Set(),
              expireAt: this.time.now + 380,
              spinSpeed: 0,
              trailColor: hero.accentColor,
            }, 1.45);
          }
          for (const u of this.enemies.values()) {
            if (Phaser.Math.Distance.Between(this.player.x, this.player.y, u.sprite.x, u.sprite.y) < 170) {
              u.stunUntil = this.time.now + 1300;
            }
          }
        });
        break;
      }
      case 'shwe-phyin':
      case 'kyansittha': {
        this.dashingUntil = now + 220;
        this.invulnUntil = Math.max(this.invulnUntil, now + 380);
        body.setVelocity(Math.cos(this.aimAngle) * 560 * TUNING.player.dashSpeedScale, Math.sin(this.aimAngle) * 560 * TUNING.player.dashSpeedScale);
        if (hero.id === 'kyansittha') {
          this.clearBulletsInRadius(this.player.x, this.player.y, 110);
        }
        for (let i = 0; i < 6; i++) {
          const ang = this.aimAngle + (i - 2.5) * 0.12;
          this.spawnPlayerBullet(this.player.x, this.player.y, ang, 730, 'proj-spear', {
            damage: Math.round(12 * pwr),
            isCrit: i === 2 || i === 3,
            clearsBullets: hero.id === 'kyansittha',
            pierceLeft: 3,
            hitIds: new Set(),
            expireAt: now + 720,
            spinSpeed: 0,
            trailColor: hero.accentColor,
          }, 1.15);
        }
        break;
      }
      case 'nga-htwe-yu':
      case 'popa-medaw': {
        this.dashingUntil = now + 180;
        this.invulnUntil = Math.max(this.invulnUntil, now + 340);
        body.setVelocity(Math.cos(this.aimAngle) * 480 * TUNING.player.dashSpeedScale, Math.sin(this.aimAngle) * 480 * TUNING.player.dashSpeedScale);
        const ringCount = hero.id === 'nga-htwe-yu' ? 10 : 8;
        const projKey = hero.id === 'nga-htwe-yu' ? 'proj-spear' : 'proj-chakram';
        for (let i = 0; i < ringCount; i++) {
          const ang = (Math.PI * 2 * i) / ringCount;
          this.spawnPlayerBullet(this.player.x, this.player.y, ang, 560, projKey, {
            damage: Math.round(13 * pwr),
            isCrit: true,
            clearsBullets: false,
            pierceLeft: 2,
            hitIds: new Set(),
            expireAt: now + 760,
            spinSpeed: hero.id === 'popa-medaw' ? 10 : 0,
            trailColor: hero.accentColor,
          });
        }
        break;
      }
    }
  }

  private clearBulletsInRadius(cx: number, cy: number, radius: number): void {
    const children = this.enemyBullets.getChildren() as Phaser.Physics.Arcade.Sprite[];
    let cleared = 0;
    for (const eb of [...children]) {
      if (!eb.active) continue;
      if (Phaser.Math.Distance.Between(cx, cy, eb.x, eb.y) <= radius) {
        this.spawnBurst(eb.x, eb.y, 0xffe066, 3);
        this.destroyBullet(eb);
        cleared += 1;
      }
    }
    if (cleared > 0) sfx.playParry();
  }

  private updateRegen(time: number, dt: number): void {
    const run = getRun();
    this.energyAccum += run.energyRegenPerSec * dt;
    if (this.energyAccum >= 1) {
      const add = Math.floor(this.energyAccum);
      this.energyAccum -= add;
      run.energy = Math.min(run.maxEnergy, run.energy + add);
    }

    if (run.armor < run.maxArmor && time - this.lastDamageAt > 3500 && time >= this.nextArmorRegenAt) {
      run.armor += 1;
      this.nextArmorRegenAt = time + 850;
      spawnFloatingText(this, this.player.x, this.player.y - 22, '+1 ဒိုင်း', '#75baff', 12);
    }
  }

  private hazardDistance(h: FloorHazard, px: number, py: number): number {
    if (this.challenge.kind === 'arrow-volley') {
      const dx = Math.cos(h.angle);
      const dy = Math.sin(h.angle);
      const half = h.length / 2;
      const t = Phaser.Math.Clamp((px - h.x) * dx + (py - h.y) * dy, -half, half);
      return Math.hypot(px - (h.x + dx * t), py - (h.y + dy * t));
    }
    return Math.hypot(px - h.x, py - h.y);
  }

  private pointNearHazard(h: FloorHazard, px: number, py: number, pad = 0): boolean {
    return this.hazardDistance(h, px, py) <= h.radius + pad;
  }

  private updateHazards(time: number): void {
    const cfg = this.challenge.hazard;
    const kind = this.challenge.kind;

    for (const h of this.hazards) {
      h.gfx.clear();

      // Brambles are permanent terrain: visible thorns, damage over time and a
      // movement slow while the player stands inside.
      if (kind === 'bramble') {
        h.gfx.fillStyle(0x18301d, 0.62);
        h.gfx.fillCircle(h.x, h.y, h.radius);
        h.gfx.lineStyle(2, 0x63a66d, 0.9);
        h.gfx.strokeCircle(h.x, h.y, h.radius);
        h.gfx.lineStyle(2, 0x9be07f, 0.8);
        for (let i = 0; i < 9; i++) {
          const a = (Math.PI * 2 * i) / 9 + time * 0.0002;
          h.gfx.lineBetween(
            h.x + Math.cos(a) * (h.radius * 0.35),
            h.y + Math.sin(a) * (h.radius * 0.35),
            h.x + Math.cos(a) * h.radius,
            h.y + Math.sin(a) * h.radius,
          );
        }
        if (this.pointNearHazard(h, this.player.x, this.player.y, 0) && time >= h.nextTickAt) {
          h.nextTickAt = time + 950;
          this.damagePlayer(Math.max(1, cfg.damage));
        }
        continue;
      }

      if (h.state === 'idle') {
        // Resting hazard: show a faint rune footprint so the space still reads.
        h.gfx.lineStyle(1, this.challenge.accentColor, 0.28);
        h.gfx.strokeCircle(h.x, h.y, h.radius);
        if (time >= h.nextCycleAt) {
          h.state = 'warn';
          h.stateUntil = time + cfg.telegraphMs;
          sfx.playHazardWarning();
        }
        continue;
      }

      if (h.state === 'warn') {
        const progress = Phaser.Math.Clamp(1 - (h.stateUntil - time) / cfg.telegraphMs, 0, 1);
        if (kind === 'arrow-volley') {
          const dx = Math.cos(h.angle);
          const dy = Math.sin(h.angle);
          const half = h.length / 2;
          h.gfx.lineStyle(h.radius * 2, 0xff3b63, 0.1 + progress * 0.22);
          h.gfx.lineBetween(h.x - dx * half, h.y - dy * half, h.x + dx * half, h.y + dy * half);
          h.gfx.lineStyle(2, 0xffb0be, 0.9);
          h.gfx.lineBetween(h.x - dx * half, h.y - dy * half, h.x + dx * half, h.y + dy * half);
        } else {
          h.gfx.fillStyle(0xff3b63, 0.12 + progress * 0.24);
          h.gfx.fillCircle(h.x, h.y, h.radius * Math.max(0.25, progress));
          h.gfx.lineStyle(2, 0xff5a7a, 0.9);
          h.gfx.strokeCircle(h.x, h.y, h.radius);
        }

        if (time >= h.stateUntil) {
          h.state = 'active';
          h.stateUntil = time + cfg.activeMs;
          this.spawnBurst(h.x, h.y, this.challenge.accentColor, 10);
          if (kind === 'geyser') this.cameras.main.shake(90, 0.004);

          if (kind === 'arrow-volley') {
            if (this.pointNearHazard(h, this.player.x, this.player.y, 6)) {
              this.damagePlayer(Math.max(1, cfg.damage));
            }
          } else if (kind === 'geyser') {
            if (this.pointNearHazard(h, this.player.x, this.player.y, 8)) {
              this.damagePlayer(Math.max(1, cfg.damage));
              const away = Phaser.Math.Angle.Between(h.x, h.y, this.player.x, this.player.y);
              (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(
                Math.cos(away) * 250,
                Math.sin(away) * 250,
              );
            }
          } else if (kind === 'curse-totem') {
            for (let i = 0; i < 6; i++) {
              const a = (Math.PI * 2 * i) / 6 + time * 0.001;
              this.spawnEnemyBullet(h.x, h.y, a, 135, 1, 'proj-enemy', 1900);
            }
            if (this.pointNearHazard(h, this.player.x, this.player.y, 6)) {
              this.damagePlayer(Math.max(1, cfg.damage));
            }
          } else if (kind !== 'current') {
            if (this.pointNearHazard(h, this.player.x, this.player.y, 6)) {
              this.damagePlayer(Math.max(1, cfg.damage));
            }
          }
        }
        continue;
      }

      // Active phase.
      if (kind === 'arrow-volley') {
        const dx = Math.cos(h.angle);
        const dy = Math.sin(h.angle);
        const half = h.length / 2;
        h.gfx.lineStyle(h.radius * 2, 0xff2f57, 0.5);
        h.gfx.lineBetween(h.x - dx * half, h.y - dy * half, h.x + dx * half, h.y + dy * half);
        h.gfx.lineStyle(3, 0xffe1e7, 0.95);
        h.gfx.lineBetween(h.x - dx * half, h.y - dy * half, h.x + dx * half, h.y + dy * half);
      } else if (kind === 'current') {
        const pulse = 0.3 + 0.2 * Math.sin(time * 0.012);
        h.gfx.fillStyle(0x5fd6f0, pulse);
        h.gfx.fillCircle(h.x, h.y, h.radius);
        h.gfx.lineStyle(2, 0xbdf6ff, 0.9);
        h.gfx.strokeCircle(h.x, h.y, h.radius);
        // Currents visibly push the player along their lane direction.
        for (let i = -1; i <= 1; i++) {
          const ox = Math.cos(h.angle + Math.PI / 2) * i * 18;
          const oy = Math.sin(h.angle + Math.PI / 2) * i * 18;
          h.gfx.lineStyle(2, 0xffffff, 0.45);
          h.gfx.lineBetween(
            h.x + ox - Math.cos(h.angle) * 16,
            h.y + oy - Math.sin(h.angle) * 16,
            h.x + ox + Math.cos(h.angle) * 16,
            h.y + oy + Math.sin(h.angle) * 16,
          );
        }
        if (this.pointNearHazard(h, this.player.x, this.player.y, 0)) {
          const body = this.player.body as Phaser.Physics.Arcade.Body;
          body.velocity.x += Math.cos(h.angle) * 120;
          body.velocity.y += Math.sin(h.angle) * 120;
        }
      } else if (kind === 'geyser') {
        h.gfx.fillStyle(0xa4e072, 0.38);
        h.gfx.fillCircle(h.x, h.y, h.radius);
        h.gfx.lineStyle(3, 0xe8ffd1, 0.9);
        h.gfx.strokeCircle(h.x, h.y, h.radius);
      } else {
        h.gfx.fillStyle(this.challenge.accentColor, 0.35);
        h.gfx.fillCircle(h.x, h.y, h.radius);
        h.gfx.lineStyle(2, 0xffd3e5, 0.9);
        h.gfx.strokeCircle(h.x, h.y, h.radius);
      }

      if (time >= h.stateUntil) {
        h.state = 'idle';
        h.nextCycleAt = time + cfg.cooldownMs + Math.random() * 500;
        this.spawnBurst(h.x, h.y, this.challenge.accentColor, 6);
      }
    }
  }

  private updateSunbeam(time: number): void {
    if (!this.sunbeamGfx) return;
    this.sunbeamAngle = time * 0.00045;
    const cx = ROOM_W / 2;
    const cy = ROOM_H / 2;
    const len = Math.hypot(ROOM_W, ROOM_H) / 2 + 40;
    const dx = Math.cos(this.sunbeamAngle);
    const dy = Math.sin(this.sunbeamAngle);

    this.sunbeamGfx.clear();
    // Wide soft glow, then a bright core, so the sweep is readable.
    this.sunbeamGfx.lineStyle(34, 0xffd466, 0.1);
    this.sunbeamGfx.lineBetween(cx, cy, cx + dx * len, cy + dy * len);
    this.sunbeamGfx.lineStyle(16, 0xffe08a, 0.24);
    this.sunbeamGfx.lineBetween(cx, cy, cx + dx * len, cy + dy * len);
    this.sunbeamGfx.lineStyle(3, 0xfff6cf, 0.9);
    this.sunbeamGfx.lineBetween(cx, cy, cx + dx * len, cy + dy * len);
    this.sunbeamGfx.fillStyle(0xffe08a, 0.35);
    this.sunbeamGfx.fillCircle(cx, cy, 18);

    const t = Phaser.Math.Clamp((this.player.x - cx) * dx + (this.player.y - cy) * dy, 0, len);
    const dist = Math.hypot(this.player.x - (cx + dx * t), this.player.y - (cy + dy * t));
    if (dist <= 17) {
      this.damagePlayer(1);
    }
  }

  private updateSanctuaries(time: number): void {
    for (let i = this.sanctuaries.length - 1; i >= 0; i--) {
      const s = this.sanctuaries[i];
      if (time >= s.until) {
        s.gfx.destroy();
        this.sanctuaries.splice(i, 1);
        continue;
      }
      s.gfx.clear();
      const pulse = 0.25 + 0.12 * Math.sin(time * 0.008);
      s.gfx.fillStyle(0x62e6c5, pulse);
      s.gfx.fillCircle(s.x, s.y, s.radius);
      s.gfx.lineStyle(2, 0x9ef7e2, 0.75);
      s.gfx.strokeCircle(s.x, s.y, s.radius);

      this.clearBulletsInRadius(s.x, s.y, s.radius);

      if (time >= s.nextTickAt) {
        s.nextTickAt = time + 600;
        for (const u of [...this.enemies.values()]) {
          if (Phaser.Math.Distance.Between(s.x, s.y, u.sprite.x, u.sprite.y) <= s.radius) {
            this.damageEnemy(u, 5, false);
          }
        }
      }
    }
  }

  private updateTotems(time: number): void {
    for (const t of this.totems) {
      if (!t.alive) continue;
      t.gfx.clear();
      const pulse = 0.2 + 0.1 * Math.sin(time * 0.008 + t.x);
      t.gfx.fillStyle(this.challenge.accentColor, pulse);
      t.gfx.fillCircle(t.x, t.y, 30);
      t.gfx.lineStyle(2, this.challenge.accentColor, 0.8);
      t.gfx.strokeCircle(t.x, t.y, 30);
      t.gfx.lineStyle(1, 0xffd1e8, 0.55);
      t.gfx.strokeCircle(t.x, t.y, 22);

      t.hpBar.clear();
      if (t.hp < t.maxHp) {
        const w = 40;
        const x = t.x - w / 2;
        const y = t.y - 32;
        t.hpBar.fillStyle(0x140b18, 0.9);
        t.hpBar.fillRoundedRect(x - 1, y - 1, w + 2, 7, 3);
        t.hpBar.fillStyle(this.challenge.accentColor, 1);
        t.hpBar.fillRoundedRect(x, y, Math.max(2, w * (t.hp / t.maxHp)), 5, 2);
      }

      if (time >= t.nextShotAt) {
        const d = Phaser.Math.Distance.Between(t.x, t.y, this.player.x, this.player.y);
        if (d < 440) {
          t.nextShotAt = time + 1700 + Math.random() * 700;
          const ang = Phaser.Math.Angle.Between(t.x, t.y, this.player.x, this.player.y);
          for (let i = -1; i <= 1; i++) {
            this.spawnEnemyBullet(t.x, t.y - 6, ang + i * 0.2, 190, 1, 'proj-enemy', 2400);
          }
          this.spawnBurst(t.x, t.y - 8, this.challenge.accentColor, 4);
        }
      }
    }
  }

  private spawnEnemy(
    kind: EnemyKind,
    x: number,
    y: number,
    isBossMinion: boolean,
    isElite = false,
    attackDelayMs = 0,
  ): EnemyUnit {
    const id = `e-${++this.enemySeq}`;
    const unit = createEnemyUnit(this, this.enemyGroup, id, kind, x, y, getRun().chapter, isBossMinion, isElite);
    this.enemies.set(id, unit);
    this.activeEnemyIds.add(id);

    const now = this.time.now;
    unit.spawnGraceUntil = now + TUNING.enemy.spawnGraceMs;
    unit.nextAttackAt =
      now +
      (attackDelayMs > 0
        ? attackDelayMs
        : TUNING.enemy.spawnGraceMs + 380 + Math.random() * 500);

    // Manifestation: the enemy fades in from a threat ring so its arrival is
    // scary but never a surprise unfair hit.
    unit.sprite.setAlpha(0.22);
    const def = getEnemyDef(kind);
    const ring = this.add
      .circle(x, y, 24, def.accentColor, 0.14)
      .setStrokeStyle(2, def.accentColor, 0.9)
      .setDepth(9);
    this.tweens.add({
      targets: ring,
      scale: 1.7,
      alpha: 0,
      duration: 460,
      onComplete: () => ring.destroy(),
    });
    this.spawnBurst(x, y, def.accentColor, isElite ? 10 : 5);
    return unit;
  }

  private spawnBoss(kind: 'mana' | 'lawba' | 'dawtha', x: number, y: number): void {
    const id = `boss-${kind}`;
    this.boss = createBossUnit(this, this.enemyGroup, id, kind, x, y);
    this.activeEnemyIds.add(id);
    sfx.playBossRoar();
    const def = getBossDef(kind);
    this.bossNameLabel.setText(def.nameMy).setVisible(true);
    fitTextToBox(this.bossNameLabel, 330, 30, 8);
    spawnFloatingText(this, x, y - 44, def.flawMy, def.accentHex, 17);
  }

  private updateEnemies(time: number, dt: number): void {
    for (const u of this.enemies.values()) {
      if (!u.sprite.active) continue;
      const def = getEnemyDef(u.kind);
      const body = u.sprite.body as Phaser.Physics.Arcade.Body;
      u.shadow.setPosition(u.sprite.x, u.sprite.y + 14);
      drawEnemyHpBar(u);

      if (time >= u.animToggleAt) {
        u.animFrame = u.animFrame === 0 ? 1 : 0;
        u.sprite.setTexture(`enemy-${u.kind}-${u.animFrame}`);
        u.animToggleAt = time + 210;
      }

      u.telegraphGfx.clear();

      // Manifestation window: fade in from the warning ring without attacking.
      if (time < u.spawnGraceUntil) {
        const p = 1 - Math.max(0, (u.spawnGraceUntil - time) / TUNING.enemy.spawnGraceMs);
        u.sprite.setAlpha(0.22 + 0.78 * p);
        u.sprite.setScale(u.baseScale * (0.9 + 0.1 * p));
        body.setVelocity(0, 0);
        continue;
      }
      if (u.sprite.alpha < 1) u.sprite.setAlpha(1);

      if (time < u.stunUntil) {
        body.setVelocity(0, 0);
        u.sprite.setScale(u.baseScale);
        if (u.isElite) u.sprite.setTint(0xffd6b3);
        else u.sprite.clearTint();
        continue;
      }

      const dist = Phaser.Math.Distance.Between(u.sprite.x, u.sprite.y, this.player.x, this.player.y);
      const angleToPlayer = Phaser.Math.Angle.Between(u.sprite.x, u.sprite.y, this.player.x, this.player.y);
      u.sprite.setFlipX(Math.cos(angleToPlayer) < 0);

      if (u.state === 'telegraph') {
        body.setVelocity(0, 0);
        const progress = 1 - Math.max(0, (u.stateUntil - time) / def.telegraphMs);
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.026);
        u.sprite.setScale(u.baseScale * (1 + 0.06 * pulse));
        this.drawEnemyTelegraph(u, progress, time);

        if (time >= u.stateUntil) {
          u.sprite.setScale(u.baseScale);
          if (u.isElite) u.sprite.setTint(0xffd6b3);
          else u.sprite.clearTint();
          this.executeEnemyAttack(u);
          u.state = 'cooldown';
          u.nextAttackAt = time + def.attackCooldownMs * (u.isElite ? 0.78 : 1);
        }
        continue;
      }

      u.sprite.setScale(u.baseScale);
      if (time < u.lungeUntil) {
        // Carry the bull-rush through, then settle back into steering.
        body.setVelocity(body.velocity.x * 0.975, body.velocity.y * 0.975);
        continue;
      }
      const spd =
        def.speed * TUNING.enemy.moveSpeedScale * (u.isElite ? TUNING.enemy.eliteSpeedScale : 1);
      let targetVx = 0;
      let targetVy = 0;
      if (dist > def.preferredRange + 18) {
        targetVx = Math.cos(angleToPlayer) * spd;
        targetVy = Math.sin(angleToPlayer) * spd;
      } else if (dist < def.preferredRange - 32 && u.kind !== 'bilu') {
        targetVx = -Math.cos(angleToPlayer) * spd * 0.78;
        targetVy = -Math.sin(angleToPlayer) * spd * 0.78;
      } else {
        const strafe = angleToPlayer + Math.PI / 2;
        targetVx = Math.cos(strafe) * spd * 0.58;
        targetVy = Math.sin(strafe) * spd * 0.58;
      }

      // Smooth steering: packs glide into position instead of vibrating.
      const steer = 1 - Math.exp(-TUNING.enemy.steerRate * dt);
      body.setVelocity(
        Phaser.Math.Linear(body.velocity.x, targetVx, steer),
        Phaser.Math.Linear(body.velocity.y, targetVy, steer),
      );

      if (time >= u.nextAttackAt && dist < 460) {
        u.state = 'telegraph';
        u.aimAngle = angleToPlayer;
        u.stateUntil = time + def.telegraphMs * (u.isElite ? 0.92 : 1);
        u.sprite.setTint(0xff8f9a);
        sfx.playEnemyTelegraph(u.kind);
      }
    }
  }

  /**
   * Distinct pre-attack shapes per threat so players can read the danger even
   * in a crowded pack: lunge line, twin jaws, ghost vortex, soul cone, rune ring.
   */
  private drawEnemyTelegraph(u: EnemyUnit, progress: number, time: number): void {
    const g = u.telegraphGfx;
    const x = u.sprite.x;
    const y = u.sprite.y;
    const a = u.aimAngle;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const danger = 0xff4d6d;

    g.lineStyle(3, danger, 0.95);
    g.fillStyle(danger, 0.12 + progress * 0.14);
    g.strokeCircle(x, y, 18 + progress * 12);

    if (u.kind === 'bilu') {
      const len = 160;
      g.lineStyle(5, 0xff2d55, 0.9);
      g.lineBetween(x, y, x + cos * len, y + sin * len);
      g.fillStyle(danger, 0.18 + progress * 0.16);
      g.fillCircle(x + cos * len, y + sin * len, 30 + progress * 8);
      g.strokeCircle(x + cos * len, y + sin * len, 34);
    } else if (u.kind === 'tathe') {
      for (const off of [-0.13, 0.13]) {
        g.lineBetween(x, y, x + Math.cos(a + off) * 190, y + Math.sin(a + off) * 190);
      }
      g.fillCircle(x + cos * 190, y + sin * 190, 10 + progress * 12);
    } else if (u.kind === 'thaye') {
      g.strokeCircle(x, y, 26 + progress * 24);
      for (let i = 0; i < 4; i++) {
        const ang = a + (Math.PI * 2 * i) / 4 + time * 0.004;
        g.lineBetween(
          x + Math.cos(ang) * 22,
          y + Math.sin(ang) * 22,
          x + Math.cos(ang) * (58 + progress * 16),
          y + Math.sin(ang) * (58 + progress * 16),
        );
      }
    } else if (u.kind === 'pritta') {
      const spread = 0.42;
      const len = 210;
      g.fillStyle(danger, 0.1 + progress * 0.12);
      g.fillTriangle(
        x,
        y,
        x + Math.cos(a - spread) * len,
        y + Math.sin(a - spread) * len,
        x + Math.cos(a + spread) * len,
        y + Math.sin(a + spread) * len,
      );
      g.lineStyle(3, danger, 0.9);
      g.lineBetween(x, y, x + Math.cos(a - spread) * len, y + Math.sin(a - spread) * len);
      g.lineBetween(x, y, x + Math.cos(a + spread) * len, y + Math.sin(a + spread) * len);
    } else {
      const spokes = 8;
      for (let i = 0; i < spokes; i++) {
        const ang = a + (Math.PI * 2 * i) / spokes + time * 0.003;
        g.lineBetween(
          x + Math.cos(ang) * 20,
          y + Math.sin(ang) * 20,
          x + Math.cos(ang) * (62 + progress * 12),
          y + Math.sin(ang) * (62 + progress * 12),
        );
      }
      g.strokeCircle(x, y, 30 + progress * 16);
      g.fillCircle(x, y, 10 + progress * 8);
    }
  }

  private executeEnemyAttack(u: EnemyUnit): void {
    const def = getEnemyDef(u.kind);
    const body = u.sprite.body as Phaser.Physics.Arcade.Body;
    const speedBoost = u.isElite ? 1.16 : 1;
    this.spawnBurst(u.sprite.x, u.sprite.y, def.accentColor, u.isElite ? 6 : 3);

    if (u.kind === 'bilu') {
      // Bruiser lunge: slower than before, but contact damage is now severe.
      u.lungeUntil = this.time.now + 260;
      body.setVelocity(Math.cos(u.aimAngle) * 300, Math.sin(u.aimAngle) * 300);
      this.cameras.main.shake(95, 0.004);
      const half = u.isElite ? 2 : 1;
      for (let i = -half; i <= half; i++) {
        this.spawnEnemyBullet(u.sprite.x, u.sprite.y, u.aimAngle + i * 0.24, 245 * speedBoost, def.bulletDamage, 'proj-enemy', 2200);
      }
    } else if (u.kind === 'tathe') {
      this.spawnEnemyBullet(u.sprite.x, u.sprite.y, u.aimAngle - 0.08, 275 * speedBoost, def.bulletDamage, 'proj-enemy', 2500);
      this.spawnEnemyBullet(u.sprite.x, u.sprite.y, u.aimAngle + 0.08, 275 * speedBoost, def.bulletDamage, 'proj-enemy', 2500);
    } else if (u.kind === 'thaye') {
      for (let i = -1; i <= 1; i++) {
        this.spawnEnemyBullet(u.sprite.x, u.sprite.y, u.aimAngle + i * 0.16, 290 * speedBoost, def.bulletDamage, 'proj-enemy', 2400);
      }
    } else if (u.kind === 'pritta') {
      for (let i = -1; i <= 1; i++) {
        this.spawnEnemyBullet(u.sprite.x, u.sprite.y, u.aimAngle + i * 0.22, 260 * speedBoost, def.bulletDamage, 'proj-enemy', 2600);
      }
      if (u.isElite) {
        this.spawnEnemyBullet(u.sprite.x, u.sprite.y, u.aimAngle, 300, def.bulletDamage, 'proj-enemy', 2500);
      }
    } else if (u.kind === 'wizzar') {
      const bolts = u.isElite ? 8 : 6;
      for (let i = 0; i < bolts; i++) {
        const ang = u.aimAngle + (Math.PI * 2 * i) / bolts;
        this.spawnEnemyBullet(u.sprite.x, u.sprite.y, ang, 235 * speedBoost, def.bulletDamage, 'proj-enemy', 3000);
      }
      this.spawnEnemyBullet(u.sprite.x, u.sprite.y, u.aimAngle, 290, def.bulletDamage, 'proj-enemy', 2600);
    }
  }

  private enterBossPhase(
    b: BossUnit,
    time: number,
    message: string,
    color: string,
    size: number,
  ): void {
    sfx.playBossRoar();
    this.cameras.main.shake(260, 0.014);
    this.clearBulletsInRadius(b.sprite.x, b.sprite.y, 240);
    this.spawnBurst(b.sprite.x, b.sprite.y, getBossDef(b.kind).accentColor, 22);
    spawnFloatingText(this, b.sprite.x, b.sprite.y - 44, message, color, size);
    b.state = 'recover';
    b.stateUntil = time + 700;
    b.nextPatternAt = time + 900;
  }

  private updateBoss(time: number, dt: number): void {
    const b = this.boss;
    if (!b || !b.sprite.active) return;
    const def = getBossDef(b.kind);
    const body = b.sprite.body as Phaser.Physics.Arcade.Body;

    b.shadow.setPosition(b.sprite.x, b.sprite.y + 22);
    if (time >= b.animToggleAt) {
      b.animFrame = b.animFrame === 0 ? 1 : 0;
      b.sprite.setTexture(`boss-${b.kind}-${b.animFrame}`);
      b.animToggleAt = time + 240;
    }

    // 3-Phase Boss Escalation with a readable recovery window on each break.
    if (b.phase === 1 && b.hp <= b.maxHp * 0.7) {
      b.phase = 2;
      this.enterBossPhase(b, time, 'ဒုတိယအဆင့် — စွမ်းအားနိုးထပြီ!', def.accentHex, 16);
    } else if (b.phase === 2 && b.hp <= b.maxHp * 0.35) {
      b.phase = 3;
      this.enterBossPhase(b, time, 'တတိယအဆင့် — အပြင်းထန်ဆုံးမုန်တိုင်း!', '#ff6b7a', 17);
    }

    b.telegraphGfx.clear();
    const telegraphMs = TUNING.boss.telegraphMs[b.phase];

    if (b.state === 'telegraph') {
      body.setVelocity(0, 0);
      const progress = 1 - Math.max(0, (b.stateUntil - time) / telegraphMs);
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.022);
      b.sprite.setScale(b.baseScale * (1 + 0.045 * pulse));
      b.telegraphGfx.lineStyle(3, 0xff4757, 0.95);
      b.telegraphGfx.fillStyle(0xff4757, 0.16);

      if (b.pendingPattern === 'slam') {
        b.telegraphGfx.fillCircle(b.targetX, b.targetY, 118 * progress);
        b.telegraphGfx.strokeCircle(b.targetX, b.targetY, 118);
        b.telegraphGfx.lineBetween(b.targetX - 26, b.targetY, b.targetX + 26, b.targetY);
        b.telegraphGfx.lineBetween(b.targetX, b.targetY - 26, b.targetX, b.targetY + 26);
      } else if (b.pendingPattern === 'charge') {
        b.telegraphGfx.lineStyle(4, 0xff6b7a, 0.92);
        b.telegraphGfx.lineBetween(b.sprite.x, b.sprite.y, b.targetX, b.targetY);
        b.telegraphGfx.strokeCircle(b.targetX, b.targetY, 30);
        const chargeAng = Phaser.Math.Angle.Between(b.sprite.x, b.sprite.y, b.targetX, b.targetY);
        b.telegraphGfx.fillStyle(0xff6b7a, 0.5);
        b.telegraphGfx.fillTriangle(
          b.targetX,
          b.targetY,
          b.targetX - Math.cos(chargeAng - 0.4) * 22,
          b.targetY - Math.sin(chargeAng - 0.4) * 22,
          b.targetX - Math.cos(chargeAng + 0.4) * 22,
          b.targetY - Math.sin(chargeAng + 0.4) * 22,
        );
      } else if (b.pendingPattern === 'lanes') {
        const laneCount = b.phase === 3 ? 6 : 4;
        b.telegraphGfx.lineStyle(3, 0xffc44d, 0.88);
        for (let i = 0; i < laneCount; i++) {
          const ang = b.laneBaseAngle + (Math.PI * 2 * i) / laneCount;
          b.telegraphGfx.lineBetween(
            b.sprite.x,
            b.sprite.y,
            b.sprite.x + Math.cos(ang) * 420,
            b.sprite.y + Math.sin(ang) * 420,
          );
        }
      } else if (b.pendingPattern === 'sweep') {
        const arms = b.phase === 3 ? 3 : 2;
        const base = time * 0.004;
        b.telegraphGfx.lineStyle(4, 0xffc44d, 0.92);
        for (let i = 0; i < arms; i++) {
          const ang = b.laneBaseAngle + base + (Math.PI * 2 * i) / arms;
          b.telegraphGfx.lineBetween(
            b.sprite.x,
            b.sprite.y,
            b.sprite.x + Math.cos(ang) * 270,
            b.sprite.y + Math.sin(ang) * 270,
          );
        }
      } else if (b.pendingPattern === 'spiral') {
        b.telegraphGfx.lineStyle(3, 0xff9a4d, 0.92);
        for (let i = 0; i < 3; i++) {
          const ang = time * 0.006 + (Math.PI * 2 * i) / 3;
          b.telegraphGfx.lineBetween(
            b.sprite.x,
            b.sprite.y,
            b.sprite.x + Math.cos(ang) * 150,
            b.sprite.y + Math.sin(ang) * 150,
          );
        }
      } else {
        const radius = 34 + progress * 30;
        b.telegraphGfx.strokeCircle(b.sprite.x, b.sprite.y, radius);
        b.telegraphGfx.fillCircle(b.sprite.x, b.sprite.y, radius * 0.55);
      }

      if (time >= b.stateUntil) {
        b.sprite.setScale(b.baseScale);
        this.executeBossPattern(b, time);
        b.state = 'recover';
        b.stateUntil = time + (b.phase === 3 ? 520 : b.phase === 2 ? 650 : 820);
      }
      return;
    }

    if (b.state === 'recover' && time < b.stateUntil) {
      b.sprite.setScale(b.baseScale);
      if (time < b.chargeUntil) {
        // Let the charge dash carry through instead of cancelling it instantly.
        body.setVelocity(body.velocity.x * 0.985, body.velocity.y * 0.985);
      } else {
        body.setVelocity(0, 0);
      }
      return;
    }
    b.state = 'move';
    b.sprite.setScale(b.baseScale);

    const ang = Phaser.Math.Angle.Between(b.sprite.x, b.sprite.y, this.player.x, this.player.y);
    b.sprite.setFlipX(Math.cos(ang) < 0);
    const spd = def.speed * (b.phase === 3 ? 1.5 : b.phase === 2 ? 1.25 : 1);
    const steer = 1 - Math.exp(-TUNING.boss.moveSteerRate * dt);
    body.setVelocity(
      Phaser.Math.Linear(body.velocity.x, Math.cos(ang) * spd, steer),
      Phaser.Math.Linear(body.velocity.y, Math.sin(ang) * spd, steer),
    );

    if (time >= b.nextPatternAt) {
      b.state = 'telegraph';
      b.stateUntil = time + telegraphMs;
      b.patternIndex = (b.patternIndex + 1) % 5;
      b.targetX = this.player.x;
      b.targetY = this.player.y;
      b.laneBaseAngle = ang;

      if (b.patternIndex === 0) b.pendingPattern = 'ring';
      else if (b.patternIndex === 1) b.pendingPattern = 'slam';
      else if (b.patternIndex === 2) b.pendingPattern = 'lanes';
      else if (b.patternIndex === 3) b.pendingPattern = b.phase >= 2 ? 'sweep' : 'charge';
      else b.pendingPattern = b.phase >= 2 ? 'spiral' : 'ring';

      b.nextPatternAt = time + TUNING.boss.patternCooldownMs[b.phase];
      sfx.playBossTelegraph(b.pendingPattern);
    }
  }

  private executeBossPattern(b: BossUnit, time: number): void {
    const bulletTex = b.kind === 'mana' ? 'proj-boss-gold' : b.kind === 'lawba' ? 'proj-boss-jade' : 'proj-enemy';
    const bulletDmg = TUNING.boss.bulletDamage[b.phase];
    const baseCount = b.phase === 3 ? 22 : b.phase === 2 ? 18 : 14;
    const ringSpeed = b.phase === 3 ? 265 : b.phase === 2 ? 248 : 230;
    const delayedGuard = (): boolean =>
      this.transitioning ||
      this.modalOpen ||
      !this.scene.isActive('DungeonRoom') ||
      !b.sprite.active ||
      this.boss !== b;

    if (b.pendingPattern === 'ring') {
      for (let i = 0; i < baseCount; i++) {
        const ang = (Math.PI * 2 * i) / baseCount + time * 0.002;
        this.spawnEnemyBullet(b.sprite.x, b.sprite.y, ang, ringSpeed, bulletDmg, bulletTex, 3200);
      }
      if (b.phase >= 2) {
        const aimed = Phaser.Math.Angle.Between(b.sprite.x, b.sprite.y, this.player.x, this.player.y);
        const extra = b.phase === 3 ? 5 : 3;
        for (let i = -extra; i <= extra; i++) {
          this.spawnEnemyBullet(
            b.sprite.x,
            b.sprite.y,
            aimed + i * 0.09,
            ringSpeed + 40,
            1,
            bulletTex,
            2200,
          );
        }
      }
    } else if (b.pendingPattern === 'slam') {
      const slamRadius = 118;
      this.cameras.main.shake(160, 0.01);
      this.spawnBurst(b.targetX, b.targetY, getBossDef(b.kind).accentColor, 18);
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, b.targetX, b.targetY) <= slamRadius) {
        this.damagePlayer(TUNING.boss.slamDamage[b.phase]);
      }
      const ringCount = b.phase === 3 ? 16 : b.phase === 2 ? 14 : 12;
      for (let i = 0; i < ringCount; i++) {
        const ang = (Math.PI * 2 * i) / ringCount;
        this.spawnEnemyBullet(b.targetX, b.targetY, ang, 225, bulletDmg, bulletTex, 2500);
      }
      if (b.phase === 3) {
        this.time.delayedCall(180, () => {
          if (delayedGuard()) return;
          for (let i = 0; i < 12; i++) {
            const ang = (Math.PI * 2 * i) / 12 + Math.PI / 12;
            this.spawnEnemyBullet(b.targetX, b.targetY, ang, 255, bulletDmg, bulletTex, 2300);
          }
        });
      }
    } else if (b.pendingPattern === 'lanes') {
      const laneCount = b.phase === 3 ? 6 : 4;
      const volleys = b.phase === 3 ? 4 : 3;
      for (let i = 0; i < laneCount; i++) {
        const ang = b.laneBaseAngle + (Math.PI * 2 * i) / laneCount;
        for (let k = 0; k < volleys; k++) {
          this.spawnEnemyBullet(b.sprite.x, b.sprite.y, ang, 215 + k * 55, bulletDmg, bulletTex, 2700);
        }
      }
      if (b.phase === 3) {
        this.time.delayedCall(160, () => {
          if (delayedGuard()) return;
          for (let i = 0; i < laneCount; i++) {
            const ang = b.laneBaseAngle + Math.PI / laneCount + (Math.PI * 2 * i) / laneCount;
            for (let k = 0; k < 3; k++) {
              this.spawnEnemyBullet(b.sprite.x, b.sprite.y, ang, 220 + k * 50, bulletDmg, bulletTex, 2600);
            }
          }
        });
      }
    } else if (b.pendingPattern === 'charge') {
      const ang = Phaser.Math.Angle.Between(b.sprite.x, b.sprite.y, b.targetX, b.targetY);
      const body = b.sprite.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(
        Math.cos(ang) * TUNING.boss.chargeSpeed,
        Math.sin(ang) * TUNING.boss.chargeSpeed,
      );
      b.chargeUntil = time + TUNING.boss.chargeDurationMs;
      this.cameras.main.shake(120, 0.006);
      const spread = b.phase === 3 ? 4 : 2;
      for (let i = -spread; i <= spread; i++) {
        this.spawnEnemyBullet(b.sprite.x, b.sprite.y, ang + i * 0.18, 270, bulletDmg, bulletTex, 2600);
      }
    } else if (b.pendingPattern === 'sweep') {
      const arms = b.phase === 3 ? 3 : 2;
      for (let wave = 0; wave < 3; wave++) {
        this.time.delayedCall(wave * 130, () => {
          if (delayedGuard()) return;
          const base = b.laneBaseAngle + wave * 0.5;
          for (let i = 0; i < arms; i++) {
            const ang = base + (Math.PI * 2 * i) / arms;
            for (let k = 0; k < 3; k++) {
              this.spawnEnemyBullet(b.sprite.x, b.sprite.y, ang, 200 + k * 50, bulletDmg, bulletTex, 2800);
            }
          }
        });
      }
    } else {
      const spiralCount = b.phase === 3 ? 26 : 20;
      for (let i = 0; i < spiralCount; i++) {
        const ang = (Math.PI * 2 * i) / spiralCount + 0.2;
        this.spawnEnemyBullet(b.sprite.x, b.sprite.y, ang, 210 + (i % 3) * 45, bulletDmg, bulletTex, 3400);
      }
      const minionCap = b.phase === 3 ? 4 : 3;
      if (this.enemies.size < minionCap) {
        const spawnKinds: EnemyKind[] =
          b.kind === 'dawtha' ? ['pritta', 'thaye'] : ['thaye', 'tathe'];
        const minions = b.phase === 3 ? 2 : 1;
        for (let n = 0; n < minions; n++) {
          const sx = Phaser.Math.Clamp(
            b.sprite.x + (n === 0 ? 56 : -56),
            TILE_SIZE + 28,
            ROOM_W - TILE_SIZE - 28,
          );
          const sy = Phaser.Math.Clamp(
            b.sprite.y + (n === 0 ? 0 : 24),
            TILE_SIZE + 28,
            ROOM_H - TILE_SIZE - 28,
          );
          this.spawnEnemy(spawnKinds[n % spawnKinds.length], sx, sy, true, false);
        }
      }
      if (b.phase >= 2) {
        this.time.delayedCall(220, () => {
          if (delayedGuard()) return;
          for (let i = 0; i < 14; i++) {
            const ang = (Math.PI * 2 * i) / 14 + 0.45;
            this.spawnEnemyBullet(b.sprite.x, b.sprite.y, ang, 250, bulletDmg, bulletTex, 2600);
          }
        });
      }
    }
  }

  private spawnEnemyBullet(
    x: number,
    y: number,
    angle: number,
    speed: number,
    dmg: number,
    tex: string,
    lifeMs: number,
  ): void {
    const b = this.enemyBullets.create(x, y, tex) as Phaser.Physics.Arcade.Sprite;
    b.setDepth(15);
    b.setData('dmg', dmg);
    b.setData('expireAt', this.time.now + lifeMs);
    const body = b.body as Phaser.Physics.Arcade.Body;
    const pacedSpeed = speed * TUNING.projectiles.enemySpeedScale;
    body.setVelocity(Math.cos(angle) * pacedSpeed, Math.sin(angle) * pacedSpeed);
  }

  private updateBullets(time: number, dt: number): void {
    for (const pb of [...(this.playerBullets.getChildren() as Phaser.Physics.Arcade.Sprite[])]) {
      if (!pb.active) continue;
      const data = pb.getData('pData') as ProjectileData | undefined;
      if (!data || time >= data.expireAt) {
        this.destroyBullet(pb);
        continue;
      }
      if (data.spinSpeed !== 0) {
        pb.rotation += data.spinSpeed * dt;
      }
      if (Math.random() < TUNING.projectiles.playerTrailChance) {
        const dot = this.add.rectangle(pb.x, pb.y, 3, 3, data.trailColor, 0.55).setDepth(14);
        this.tweens.add({
          targets: dot,
          alpha: 0,
          duration: 140,
          onComplete: () => dot.destroy(),
        });
      }
    }

    for (const eb of [...(this.enemyBullets.getChildren() as Phaser.Physics.Arcade.Sprite[])]) {
      if (!eb.active) continue;
      const expireAt = (eb.getData('expireAt') as number) || 0;
      if (time >= expireAt) {
        this.destroyBullet(eb);
      }
    }
  }

  private onPlayerBulletHitEnemy(
    bullet: Phaser.Physics.Arcade.Sprite,
    target: Phaser.Physics.Arcade.Sprite,
  ): void {
    const data = bullet.getData('pData') as ProjectileData | undefined;
    if (!data) {
      this.destroyBullet(bullet);
      return;
    }

    const uid = target.getData('unitId') as string;
    if (data.hitIds.has(uid)) return;
    data.hitIds.add(uid);

    if (target.getData('isBoss') && this.boss) {
      this.damageBoss(this.boss, data.damage, data.isCrit);
    } else {
      const unit = this.enemies.get(uid);
      if (unit) {
        this.damageEnemy(unit, data.damage, data.isCrit);
      }
    }

    if (data.pierceLeft > 0) {
      data.pierceLeft -= 1;
    } else {
      this.destroyBullet(bullet);
    }
  }

  private onPlayerBulletHitTotem(
    bullet: Phaser.Physics.Arcade.Sprite,
    target: Phaser.Physics.Arcade.Image,
  ): void {
    const data = bullet.getData('pData') as ProjectileData | undefined;
    if (!data) {
      this.destroyBullet(bullet);
      return;
    }
    const totem = this.totems.find((t) => t.sprite === target && t.alive);
    if (!totem) {
      this.destroyBullet(bullet);
      return;
    }
    if (data.hitIds.has(totem.id)) return;
    data.hitIds.add(totem.id);
    this.damageTotem(totem, data.damage, data.isCrit);
    if (data.pierceLeft > 0) data.pierceLeft -= 1;
    else this.destroyBullet(bullet);
  }

  private damageTotem(totem: TotemUnit, dmg: number, isCrit: boolean): void {
    if (!totem.alive) return;
    totem.hp -= dmg;
    sfx.playEnemyHit(isCrit);
    totem.sprite.setTintFill(0xffffff);
    this.time.delayedCall(65, () => {
      if (totem.sprite.active) totem.sprite.setTint(0xe8a9d0);
    });
    spawnFloatingText(
      this,
      totem.x,
      totem.y - 28,
      isCrit ? `${dmg}!` : `${dmg}`,
      isCrit ? '#ffe066' : '#ffffff',
      isCrit ? 15 : 12,
    );
    if (totem.hp <= 0) this.destroyTotem(totem);
  }

  private destroyTotem(totem: TotemUnit): void {
    if (!totem.alive) return;
    totem.alive = false;
    this.spawnBurst(totem.x, totem.y, this.challenge.accentColor, 16);
    sfx.playPropBreak();
    totem.sprite.destroy();
    totem.gfx.destroy();
    totem.hpBar.destroy();
    spawnFloatingText(this, totem.x, totem.y - 30, 'ကျိန်စာတိုင် ပျက်စီးပြီ', '#ffd1e8', 13);
    this.checkRoomClear();
  }

  private damageEnemy(unit: EnemyUnit, dmg: number, isCrit: boolean): void {
    if (!unit.sprite.active) return;
    unit.hp -= dmg;
    sfx.playEnemyHit(isCrit);
    unit.sprite.setTintFill(0xffffff);
    this.time.delayedCall(65, () => {
      if (unit.sprite.active) {
        if (unit.isElite) unit.sprite.setTint(0xffd6b3);
        else unit.sprite.clearTint();
      }
    });
    if (isCrit && dmg >= 20) {
      this.hitStopUntil = this.time.now + 24;
    }
    spawnFloatingText(
      this,
      unit.sprite.x,
      unit.sprite.y - 20,
      isCrit ? `${dmg}!` : `${dmg}`,
      isCrit ? '#ffe066' : '#ffffff',
      isCrit ? 16 : 13,
    );

    if (unit.hp <= 0) {
      this.killEnemyUnit(unit);
    }
  }

  private killEnemyUnit(unit: EnemyUnit): void {
    const def = getEnemyDef(unit.kind);
    const { x, y } = unit.sprite;
    this.spawnBurst(x, y, def.accentColor, unit.isElite ? 16 : 10);
    sfx.playEnemyDefeat();

    unit.sprite.destroy();
    unit.shadow.destroy();
    unit.hpBar.destroy();
    unit.telegraphGfx.destroy();

    this.enemies.delete(unit.id);
    this.activeEnemyIds.delete(unit.id);

    const run = getRun();
    run.enemiesDefeated += 1;

    this.spawnPickup('gold', x, y, unit.isElite ? def.goldDrop * 2 : def.goldDrop);
    if (this.rng.chance(0.45)) {
      this.spawnPickup('energy', x + 14, y + 6, 18);
    }
    if (this.rng.chance(unit.isElite ? 0.4 : 0.16)) {
      this.spawnPickup('hp', x - 14, y + 6, 1);
    }
    if (unit.isElite && this.rng.chance(0.45)) {
      this.spawnPickup('weapon', x, y + 16, 0, pickWeightedChestWeapon(this.rng, run.chapter));
    }

    this.checkRoomClear();
  }

  private damageBoss(b: BossUnit, dmg: number, isCrit: boolean): void {
    if (!b.sprite.active) return;
    b.hp -= dmg;
    sfx.playBossHit(isCrit);
    b.sprite.setTintFill(0xffffff);
    this.time.delayedCall(65, () => {
      if (b.sprite.active) b.sprite.clearTint();
    });
    spawnFloatingText(
      this,
      b.sprite.x + (Math.random() - 0.5) * 20,
      b.sprite.y - 28,
      isCrit ? `${dmg}!` : `${dmg}`,
      isCrit ? '#ffe066' : '#ffffff',
      isCrit ? 17 : 13,
    );

    if (b.hp <= 0) {
      this.killBossUnit(b);
    }
  }

  private killBossUnit(b: BossUnit): void {
    const def = getBossDef(b.kind);
    const { x, y } = b.sprite;
    this.cameras.main.shake(280, 0.016);
    this.spawnBurst(x, y, def.accentColor, 26);
    sfx.playBossDefeat();

    b.sprite.destroy();
    b.shadow.destroy();
    b.telegraphGfx.destroy();
    this.boss = null;
    this.activeEnemyIds.delete(b.id);
    this.bossNameLabel.setVisible(false);
    this.bossHudGfx.clear();

    this.clearBulletsInRadius(ROOM_W / 2, ROOM_H / 2, ROOM_W);
    for (const minion of [...this.enemies.values()]) {
      this.killEnemyUnit(minion);
    }

    const run = getRun();
    run.enemiesDefeated += 1;
    this.spawnPickup('gold', x, y, 30 + run.chapter * 10);
    this.spawnPickup('hp', x - 20, y + 10, 2);
    this.spawnPickup('energy', x + 20, y + 10, 40);

    this.checkRoomClear();
  }

  private damagePlayer(amount: number): void {
    const now = this.time.now;
    if (now < this.invulnUntil || this.transitioning || this.modalOpen) return;

    const run = getRun();
    this.invulnUntil = now + 700;
    this.lastDamageAt = now;
    this.cameras.main.shake(120 + Math.min(90, amount * 30), 0.008 + Math.min(0.01, amount * 0.0025));

    this.player.setTintFill(0xff5a6e);
    this.time.delayedCall(120, () => {
      if (this.player.active) this.player.clearTint();
    });

    let remaining = amount;
    let absorbed = 0;
    if (run.armor > 0) {
      absorbed = Math.min(run.armor, remaining);
      run.armor -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) {
      run.hp = Math.max(0, run.hp - remaining);
    }

    sfx.playPlayerHurt();
    if (absorbed > 0) {
      if (run.armor <= 0) sfx.playArmorBreak();
      else sfx.playArmorHit();
    }

    spawnFloatingText(this, this.player.x, this.player.y - 24, `-${amount}`, '#ff5c6c', 16);

    if (run.hp <= 0) {
      this.transitioning = true;
      this.cameras.main.fadeOut(320, 0, 0, 0);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        getFlow().go(this, 'GameOver');
      });
    }
  }

  private smashUrn(urn: Phaser.Physics.Arcade.Image): void {
    if (!urn.active) return;
    const { x, y } = urn;
    this.spawnBurst(x, y, 0xb85a3a, 7);
    sfx.playPropBreak();
    urn.destroy();
    if (this.rng.chance(0.45)) {
      this.spawnPickup('energy', x, y, 15);
    } else if (this.rng.chance(0.45)) {
      this.spawnPickup('gold', x, y, 4);
    }
  }

  private spawnPickup(kind: 'hp' | 'energy' | 'gold' | 'weapon', x: number, y: number, value: number, weaponId?: WeaponId): void {
    const tex =
      kind === 'hp'
        ? 'pickup-hp'
        : kind === 'energy'
          ? 'pickup-energy'
          : kind === 'gold'
            ? 'pickup-gold'
            : getWeapon(weaponId ?? 'bagan-chakram').textureKey;

    const spr = this.physics.add.sprite(x, y, tex).setDepth(9);
    let label: Phaser.GameObjects.Text | undefined;
    if (kind === 'weapon' && weaponId) {
      const w = getWeapon(weaponId);
      const r = RARITY_LABEL_MY[w.rarity];
      label = myTextCentered(this, x, y - 22, `${w.nameMy} [${r.label}]`, {
        size: 11.5,
        bold: true,
        color: r.colorHex,
        strokeColor: '#120816',
        strokeThickness: 3,
      }).setDepth(24);
    }

    this.pickups.push({ kind, sprite: spr, value, weaponId, label });
  }

  private updatePickups(): void {
    const run = getRun();
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      if (!p.sprite.active) {
        p.label?.destroy();
        this.pickups.splice(i, 1);
        continue;
      }

      if (p.kind === 'weapon') continue;

      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, p.sprite.x, p.sprite.y);
      if (dist < 95) {
        const ang = Phaser.Math.Angle.Between(p.sprite.x, p.sprite.y, this.player.x, this.player.y);
        p.sprite.x += Math.cos(ang) * 4.8;
        p.sprite.y += Math.sin(ang) * 4.8;
      }
      if (dist < 24) {
        sfx.playPickup();
        if (p.kind === 'gold') {
          awardRunGold(p.value);
          spawnFloatingText(this, p.sprite.x, p.sprite.y, `+${p.value} ရွှေ`, '#ffd54f', 12);
        } else if (p.kind === 'energy') {
          run.energy = Math.min(run.maxEnergy, run.energy + p.value);
          spawnFloatingText(this, p.sprite.x, p.sprite.y, `+${p.value} စွမ်းအင်`, '#62e6c5', 12);
        } else if (p.kind === 'hp') {
          run.hp = Math.min(run.maxHp, run.hp + p.value);
          spawnFloatingText(this, p.sprite.x, p.sprite.y, `+${p.value} အသက်`, '#ff7a8a', 12);
        }
        p.sprite.destroy();
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateInteractPrompt(): void {
    let promptText = '';
    let px = 0;
    let py = 0;

    const keyTag = this.touchUI ? '' : '[E] ';
    if (this.chest && !this.chest.opened) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.chest.sprite.x, this.chest.sprite.y);
      if (d < 64) {
        promptText = `${keyTag}ရတနာသေတ္တာ ဖွင့်မည်`;
        px = this.chest.sprite.x;
        py = this.chest.sprite.y - 28;
      }
    }
    if (!promptText && this.shrine && !this.shrine.used) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.shrine.sprite.x, this.shrine.sprite.y);
      if (d < 64) {
        promptText = `${keyTag}မေတ္တာကြာပန်း နားခိုမည်`;
        px = this.shrine.sprite.x;
        py = this.shrine.sprite.y - 30;
      }
    }
    if (!promptText) {
      for (const p of this.pickups) {
        if (p.kind === 'weapon' && p.weaponId) {
          const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, p.sprite.x, p.sprite.y);
          if (d < 52) {
            promptText = `${keyTag}${getWeapon(p.weaponId).nameMy} ယူမည်`;
            px = p.sprite.x;
            py = p.sprite.y - 38;
            break;
          }
        }
      }
    }

    if (promptText) {
      this.interactPrompt.setText(promptText).setPosition(px, py).setVisible(true);
    } else {
      this.interactPrompt.setVisible(false);
    }
  }

  private tryInteract(): void {
    const run = getRun();
    if (this.chest && !this.chest.opened) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.chest.sprite.x, this.chest.sprite.y);
      if (d < 68) {
        this.chest.opened = true;
        this.chest.sprite.setTexture('prop-chest-open');
        sfx.playChestOpen();
        this.spawnBurst(this.chest.sprite.x, this.chest.sprite.y, 0xffd54f, 12);
        this.spawnPickup('gold', this.chest.sprite.x - 18, this.chest.sprite.y + 22, 16);
        this.spawnPickup('energy', this.chest.sprite.x + 18, this.chest.sprite.y + 22, 35);
        const bonusWpn = pickWeightedChestWeapon(this.rng, run.chapter);
        this.spawnPickup('weapon', this.chest.sprite.x, this.chest.sprite.y + 30, 0, bonusWpn);
        return;
      }
    }

    if (this.shrine && !this.shrine.used) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.shrine.sprite.x, this.shrine.sprite.y);
      if (d < 68) {
        this.shrine.used = true;
        this.shrine.sprite.setAlpha(0.55);
        sfx.playShrine();
        run.hp = Math.min(run.maxHp, run.hp + 2);
        run.armor = run.maxArmor;
        run.energy = run.maxEnergy;
        spawnFloatingText(this, this.player.x, this.player.y - 26, 'အသက် +2 နှင့် စွမ်းအင်အပြည့်!', '#7ef2d4', 14);
        return;
      }
    }

    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      if (p.kind !== 'weapon' || !p.weaponId) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, p.sprite.x, p.sprite.y);
      if (d < 56) {
        const picked = p.weaponId as WeaponId;
        const previousSecondary = run.secondaryWeaponId;
        if (!run.secondaryWeaponId) {
          run.secondaryWeaponId = run.weaponId;
          run.weaponId = picked;
        } else {
          const dropped = run.weaponId;
          run.weaponId = picked;
          if (previousSecondary) {
            this.spawnPickup('weapon', p.sprite.x, p.sprite.y, 0, dropped);
          }
        }
        p.sprite.destroy();
        p.label?.destroy();
        this.pickups.splice(i, 1);
        this.weaponSprite.setTexture(getWeapon(run.weaponId).textureKey);
        sfx.playPickup();
        spawnFloatingText(this, this.player.x, this.player.y - 28, `${getWeapon(run.weaponId).nameMy} တပ်ဆင်ပြီး`, '#ffe066', 14);
        this.refreshHud();
        return;
      }
    }
  }

  private swapSecondaryWeapon(): void {
    const run = getRun();
    if (!run.secondaryWeaponId) return;
    const prev = run.weaponId;
    run.weaponId = run.secondaryWeaponId;
    run.secondaryWeaponId = prev;
    this.weaponSprite.setTexture(getWeapon(run.weaponId).textureKey);
    sfx.playPickup();
    this.refreshHud();
  }

  private checkRoomClear(): void {
    if (this.doorOpen || this.transitioning) return;
    if (this.wavePending) return;
    if (this.activeEnemyIds.size > 0) return;
    if (this.totems.some((t) => t.alive)) return;

    // Wave objective: schedule the next wave exactly once, never from a loose
    // timer that could fire after the scene changed.
    if (this.waveIndex + 1 < this.totalWaves) {
      spawnFloatingText(
        this,
        ROOM_W / 2,
        ROOM_H * 0.42,
        'ရန်သူအုပ်စု ကုန်ဆုံးပြီ — နောက်လှိုင်း လာနေသည်...',
        '#ffd54f',
        14,
        1600,
      );
      sfx.playRoomLock();
      this.scheduleWave(this.waveIndex + 1);
      return;
    }

    // Combat/objective is genuinely complete: settle music, heal, unlock.
    if (this.kind === 'combat' || this.kind === 'elite' || this.kind === 'boss') {
      sfx.setMusicMode('exploration');
    }
    const run = getRun();
    if (run.roomClearHeal > 0) {
      run.hp = Math.min(run.maxHp, run.hp + run.roomClearHeal);
    }
    this.unlockDoor(false);

    if ((this.kind === 'combat' || this.kind === 'elite') && !this.blessingOffered) {
      this.blessingOffered = true;
      this.time.delayedCall(550, () => {
        if (!this.scene.isActive('DungeonRoom') || this.transitioning || this.modalOpen) return;
        this.modalOpen = true;
        sfx.duckMusic(true);
        this.freezeMotion();
        this.activeModal = showBlessingModal(this, this.rng, () => {
          this.activeModal = null;
          this.modalOpen = false;
          sfx.duckMusic(false);
          this.refreshHud();
        });
      });
    }
  }

  private scheduleWave(nextWave: number): void {
    this.wavePending = true;
    this.time.delayedCall(TUNING.waves.intermissionMs, () => {
      if (!this.scene.isActive('DungeonRoom') || this.transitioning || this.doorOpen) {
        this.wavePending = false;
        return;
      }
      // Pause modal: keep the pending wave alive instead of dropping it.
      if (this.modalOpen) {
        this.scheduleWave(nextWave);
        return;
      }
      this.wavePending = false;
      this.spawnWave(nextWave);
      if (this.activeEnemyIds.size === 0) this.checkRoomClear();
    });
  }

  private unlockDoor(silent: boolean): void {
    this.roomLocked = false;
    this.doorOpen = true;
    this.door.setTexture('door-open');
    this.doorArrow.setVisible(true);
    this.tweens.add({
      targets: this.doorArrow,
      y: this.plan.doorPos.y - 42,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });
    if (!silent) {
      sfx.playRoomUnlock();
      spawnFloatingText(this, this.player.x, this.player.y - 40, 'တံခါးပွင့်ပြီ! ရှေ့ဆက်ပါ', '#ffe066', 16);
    }
  }

  private enterNextRoom(): void {
    if (this.transitioning) return;
    this.transitioning = true;

    const run = getRun();
    run.roomsClearedTotal += 1;

    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (this.kind === 'boss') {
        const defeatedBoss = bossForChapter(run.chapter);
        if (run.chapter >= TOTAL_CHAPTERS) {
          getFlow().go(this, 'Dialogue', {
            mode: 'post-boss',
            chapter: run.chapter,
            bossKind: defeatedBoss,
            nextState: 'Victory',
          } satisfies DialoguePayload);
          return;
        }

        const defeatedChapter = run.chapter;
        run.chapter += 1;
        run.roomInChapter = 0;
        const intro: DialoguePayload = {
          mode: 'chapter-intro',
          chapter: run.chapter,
          nextState: 'DungeonRoom',
        };
        getFlow().go(this, 'Dialogue', {
          mode: 'post-boss',
          chapter: defeatedChapter,
          bossKind: defeatedBoss,
          nextState: 'Dialogue',
          nextData: intro,
        } satisfies DialoguePayload);
        return;
      }

      run.roomInChapter += 1;
      if (run.roomInChapter >= ROOMS_PER_CHAPTER - 1) {
        const nextBoss = bossForChapter(run.chapter);
        const payload: DialoguePayload = {
          mode: 'pre-boss',
          chapter: run.chapter,
          bossKind: nextBoss,
          nextState: 'DungeonRoom',
        };
        getFlow().go(this, 'Dialogue', payload);
      } else {
        getFlow().go(this, 'DungeonRoom');
      }
    });
  }

  private destroyBullet(b: Phaser.Physics.Arcade.Sprite): void {
    if (b.active) b.destroy();
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.rectangle(x, y, 4, 4, color).setDepth(35);
      const ang = Math.random() * Math.PI * 2;
      const dist = 14 + Math.random() * 24;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        duration: 240 + Math.random() * 120,
        onComplete: () => p.destroy(),
      });
    }
  }

  private refreshHud(): void {
    const run = getRun();
    const hero = getHero(run.heroId);
    const wpn = getWeapon(run.weaponId);
    const rarity = RARITY_LABEL_MY[wpn.rarity];
    const aim = isAutoAimEnabled();
    const totemsLeft = this.totems.filter((t) => t.alive).length;

    this.hudGfx.clear();
    drawHudBar(this.hudGfx, 104, 14, 192, 11, run.hp / run.maxHp, PALETTE.hpRed);
    drawHudBar(this.hudGfx, 104, 48, 192, 11, run.armor / run.maxArmor, PALETTE.armorBlue);
    drawHudBar(this.hudGfx, 104, 82, 192, 11, run.energy / run.maxEnergy, PALETTE.energyCyan);

    this.hpLabel.setText(`အသက် ${run.hp}/${run.maxHp}`);
    fitTextToBox(this.hpLabel, 86, 30, 8);
    this.armorLabel.setText(`ဒိုင်း ${run.armor}/${run.maxArmor}`);
    fitTextToBox(this.armorLabel, 86, 30, 8);
    this.energyLabel.setText(`စွမ်း ${run.energy}/${run.maxEnergy}`);
    fitTextToBox(this.energyLabel, 86, 30, 8);

    const objectiveBits = [
      `ရွှေ +${run.goldEarnedThisRun}`,
      `ရန်သူ ${this.activeEnemyIds.size}`,
    ];
    if (totemsLeft > 0) objectiveBits.push(`ကျိန်စာတိုင် ${totemsLeft}`);
    if (this.totalWaves > 1) {
      objectiveBits.push(`လှိုင်း ${Math.min(this.waveIndex + 1, this.totalWaves)}/${this.totalWaves}`);
    }
    this.goldLabel.setText(objectiveBits.join(' • '));
    fitTextToBox(this.goldLabel, this.touchUI ? 316 : 276, 28, 8);

    this.autoAimLabel.setText(`[Q] ချိန်: ${aim ? 'ဖွင့်' : 'ပိတ်'}`);
    this.autoAimLabel.setColor(aim ? '#7ef2c2' : '#ff9ca8');

    const secText = run.secondaryWeaponId
      ? this.touchUI
        ? ` • ${getWeapon(run.secondaryWeaponId).nameMy}`
        : ` | [F] ${getWeapon(run.secondaryWeaponId).nameMy}`
      : '';
    this.weaponLabel.setText(`${wpn.nameMy} [${rarity.label}]${secText}`).setColor(rarity.colorHex);
    fitTextToBox(this.weaponLabel, this.touchUI ? 310 : 356, this.touchUI ? 26 : 32, 8);

    const effectiveCd = hero.skillCooldownMs * (1 - run.cooldownReductionPct / 100);
    const cdLeft = Math.max(0, effectiveCd - (this.time.now - this.lastSkillAt));
    const blessTag = run.blessings.length > 0 ? ` • ဆုလာဘ် ${run.blessings.length}` : '';
    if (!this.touchUI) {
      this.skillLabel.setText(
        (cdLeft <= 0
          ? `[Space] ${hero.skillNameMy}: အဆင်သင့်`
          : `[Space] ${hero.skillNameMy}: ${(cdLeft / 1000).toFixed(1)}s`) + blessTag,
      );
      this.skillLabel.setColor(cdLeft <= 0 ? '#7ef2d4' : '#9c8fb0');
      fitTextToBox(this.skillLabel, 342, 34, 8);
    }

    // Mobile labels live on the round buttons instead of desktop key bars.
    this.mobileSkillBtn?.setLabel(cdLeft <= 0 ? 'စွမ်း' : `${(cdLeft / 1000).toFixed(1)}s`);
    this.mobileSwapBtn?.container.setVisible(Boolean(run.secondaryWeaponId));
    this.mobileAimBtn?.setLabel(aim ? 'ချိန်' : 'ချိန်×');

    this.bossHudGfx.clear();
    if (this.boss && this.boss.sprite.active) {
      const W = this.scale.width;
      const bw = this.touchUI ? 260 : 340;
      drawHudBar(this.bossHudGfx, W / 2 - bw / 2, 42, bw, 13, this.boss.hp / this.boss.maxHp, 0xff5a5f);
      // Three phase pips under the boss bar for readable escalation.
      const pipW = 9;
      const pipH = 4;
      const pipGap = 5;
      const pipStart = W / 2 - (pipW * 3 + pipGap * 2) / 2;
      for (let i = 0; i < 3; i++) {
        this.bossHudGfx.fillStyle(i < this.boss.phase ? 0xffd54f : 0x4a3558, 1);
        this.bossHudGfx.fillRect(pipStart + i * (pipW + pipGap), 58, pipW, pipH);
      }
    }
  }
}
