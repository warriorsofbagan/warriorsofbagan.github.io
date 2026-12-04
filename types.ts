export type GameState =
  | 'Title'
  | 'Story'
  | 'Hub'
  | 'Dialogue'
  | 'DungeonRoom'
  | 'Victory'
  | 'GameOver';

export type HeroId =
  | 'shwe-nandar'
  | 'thone-pan-hla'
  | 'min-mahagiri'
  | 'shin-kwa'
  | 'shwe-phyin'
  | 'kyansittha'
  | 'nga-htwe-yu'
  | 'nga-lon-letpe'
  | 'nyaung-u-hpi'
  | 'shin-arahan'
  | 'popa-medaw'
  | 'koe-myo-shin';

export type WeaponRarity = 'common' | 'rare' | 'mythic';

export type WeaponId =
  | 'shwe-dah'
  | 'pan-si-lay'
  | 'than-tu-ma'
  | 'mandaing-staff'
  | 'myan-hnun-hlan'
  | 'arindama-spear'
  | 'toddy-daggers'
  | 'plough-mace'
  | 'wave-bow'
  | 'dhamma-staff'
  | 'champak-chakram'
  | 'white-steed-sabre'
  | 'bagan-chakram'
  | 'popa-ember-rod'
  | 'irrawaddy-trident'
  | 'kyauk-sa-blade'
  | 'bagan-halberd'
  | 'ruby-kris'
  | 'popa-basalt-maul'
  | 'anawrahta-royal-dha'
  | 'naga-fang-spear'
  | 'sun-bronze-axe'
  | 'bamboo-crossbow'
  | 'thanakha-darts'
  | 'peacock-bow'
  | 'tamarind-repeater'
  | 'moonlight-bow'
  | 'lotus-boomerang'
  | 'starfall-sling'
  | 'monk-bead-charm'
  | 'incense-censer'
  | 'nat-spirit-fan'
  | 'bagan-bell-chime'
  | 'nine-gems-scepter'
  | 'golden-rain-relic';

export type EnemyKind = 'bilu' | 'tathe' | 'thaye' | 'pritta' | 'wizzar';

export type BossKind = 'mana' | 'lawba' | 'dawtha';

export type BackdropId =
  | 'city-walls'
  | 'mount-popa'
  | 'ayeyarwady'
  | 'pagoda-plains'
  | 'dark-forest'
  | 'dark-sanctuary';

export type RoomKind = 'combat' | 'elite' | 'shrine' | 'boss';

export type BlessingId =
  | 'golden-might'
  | 'nat-aegis'
  | 'lotus-vitality'
  | 'wind-stride'
  | 'spirit-fountain'
  | 'bagan-precision'
  | 'twin-echo'
  | 'dhamma-mender';

export interface BlessingDef {
  id: BlessingId;
  nameMy: string;
  descMy: string;
  accentHex: string;
  accentColor: number;
}

export interface HeroUpgradeLevels {
  hp: number;
  armor: number;
  energy: number;
  power: number;
}

export interface SaveProfile {
  gold: number;
  unlockedHeroes: HeroId[];
  upgrades: Record<HeroId, HeroUpgradeLevels>;
  storySeen: boolean;
}

export interface HeroDef {
  id: HeroId;
  nameMy: string;
  titleMy: string;
  bioMy: string;
  skillNameMy: string;
  skillDescMy: string;
  weaponId: WeaponId;
  maxHp: number;
  maxArmor: number;
  maxEnergy: number;
  speed: number;
  skillCooldownMs: number;
  unlockCost: number;
  starterUnlocked: boolean;
  accentColor: number;
  accentHex: string;
}

export type AttackStyle =
  | 'slash-arc'
  | 'bow-arrow'
  | 'staff-orb'
  | 'hammer-wave'
  | 'twin-spear'
  | 'chakram'
  | 'ember-burst'
  | 'trident-wave';

export interface WeaponDef {
  id: WeaponId;
  nameMy: string;
  descMy: string;
  rarity: WeaponRarity;
  style: AttackStyle;
  damage: number;
  energyCost: number;
  cooldownMs: number;
  projectileSpeed: number;
  rangeMs: number;
  spreadDeg: number;
  count: number;
  pierce: number;
  clearsBullets: boolean;
  critChance: number;
  textureKey: string;
  projectileKey: string;
  tint: number;
}

export interface EnemyDef {
  kind: EnemyKind;
  nameMy: string;
  titleMy: string;
  hp: number;
  speed: number;
  contactDamage: number;
  bulletDamage: number;
  preferredRange: number;
  attackCooldownMs: number;
  telegraphMs: number;
  goldDrop: number;
  accentColor: number;
}

export interface BossDef {
  kind: BossKind;
  chapter: number;
  flawMy: string;
  nameMy: string;
  reflectionMy: string;
  tauntMy: string;
  defeatMy: string;
  hp: number;
  speed: number;
  contactDamage: number;
  accentColor: number;
  accentHex: string;
}

export interface BackdropDef {
  id: BackdropId;
  nameMy: string;
  subtitleMy: string;
  floorBase: string;
  floorMid: string;
  floorDark: string;
  floorHi: string;
  wallBase: string;
  wallDark: string;
  wallHi: string;
  wallTrim: string;
  accentHex: string;
  accentColor: number;
  ambientDark: boolean;
  propKinds: ('stupa' | 'pillar' | 'tree' | 'brazier' | 'obelisk')[];
}

export interface DialoguePayload {
  mode: 'chapter-intro' | 'pre-boss' | 'post-boss';
  chapter: number;
  nextState: GameState;
  bossKind?: BossKind;
  /** Optional follow-up dialogue payload when nextState is 'Dialogue'. */
  nextData?: DialoguePayload;
}

export interface RunState {
  seed: number;
  heroId: HeroId;
  weaponId: WeaponId;
  secondaryWeaponId: WeaponId | null;
  chapter: number;
  roomInChapter: number;
  roomsClearedTotal: number;
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  energy: number;
  maxEnergy: number;
  powerBonusPct: number;
  speedBonusPct: number;
  cooldownReductionPct: number;
  critBonus: number;
  extraProjectiles: number;
  energyRegenPerSec: number;
  roomClearHeal: number;
  blessings: BlessingId[];
  goldEarnedThisRun: number;
  enemiesDefeated: number;
  visitedBackdrops: BackdropId[];
}

export interface GameSettings {
  autoAim: boolean;
  muted: boolean;
}
