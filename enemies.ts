import type { Rng } from './rng.ts';
import type { EnemyDef, EnemyKind } from './types.ts';

export const ENEMY_ORDER: EnemyKind[] = [
  'bilu',
  'tathe',
  'thaye',
  'pritta',
  'wizzar',
];

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  bilu: {
    kind: 'bilu',
    nameMy: 'ဘီလူး',
    titleMy: 'ကြမ်းတမ်းသော တောဘီလူး',
    hp: 84,
    speed: 112,
    contactDamage: 3,
    bulletDamage: 2,
    preferredRange: 92,
    attackCooldownMs: 1460,
    telegraphMs: 690,
    goldDrop: 9,
    accentColor: 0x62b852,
  },
  tathe: {
    kind: 'tathe',
    nameMy: 'တစ္ဆေ',
    titleMy: 'မကျွတ်မလွတ် တစ္ဆေ',
    hp: 54,
    speed: 132,
    contactDamage: 2,
    bulletDamage: 2,
    preferredRange: 172,
    attackCooldownMs: 1560,
    telegraphMs: 630,
    goldDrop: 7,
    accentColor: 0x76e0a4,
  },
  thaye: {
    kind: 'thaye',
    nameMy: 'သရဲ',
    titleMy: 'အမှောင်လွင့် သရဲ',
    hp: 48,
    speed: 154,
    contactDamage: 2,
    bulletDamage: 2,
    preferredRange: 148,
    attackCooldownMs: 1400,
    telegraphMs: 590,
    goldDrop: 7,
    accentColor: 0x72d6ff,
  },
  pritta: {
    kind: 'pritta',
    nameMy: 'ပြိတ္တာ',
    titleMy: 'ငတ်မွတ်ပူလောင် ပြိတ္တာ',
    hp: 68,
    speed: 118,
    contactDamage: 3,
    bulletDamage: 2,
    preferredRange: 196,
    attackCooldownMs: 1600,
    telegraphMs: 660,
    goldDrop: 8,
    accentColor: 0xb975f5,
  },
  wizzar: {
    kind: 'wizzar',
    nameMy: 'ဝိဇ္ဇာ',
    titleMy: 'မှော်နက် ဝိဇ္ဇာဆရာ',
    hp: 76,
    speed: 102,
    contactDamage: 2,
    bulletDamage: 2,
    preferredRange: 210,
    attackCooldownMs: 1740,
    telegraphMs: 750,
    goldDrop: 11,
    accentColor: 0xe65c7a,
  },
};

export function enemiesForChapter(chapter: number): EnemyKind[] {
  if (chapter === 1) return ['tathe', 'thaye', 'bilu', 'pritta'];
  if (chapter === 2) return ['tathe', 'thaye', 'bilu', 'pritta', 'wizzar'];
  return ['bilu', 'tathe', 'thaye', 'pritta', 'wizzar'];
}

/**
 * Threat formations for successive waves. Each pattern leads with a different
 * role so a room reads as a coordinated pack instead of random spawn soup:
 * flankers first, then bruiser + artillery, then casters and a final mixed push.
 */
const WAVE_PATTERNS: EnemyKind[][] = [
  ['thaye', 'tathe', 'bilu', 'pritta', 'wizzar'],
  ['bilu', 'pritta', 'tathe', 'wizzar', 'thaye'],
  ['wizzar', 'pritta', 'bilu', 'thaye', 'tathe'],
];

export function buildWaveComposition(
  rng: Rng,
  pool: EnemyKind[],
  waveIndex: number,
  count: number,
  isEliteRoom: boolean,
): EnemyKind[] {
  const available = new Set(pool);
  const pattern = WAVE_PATTERNS[waveIndex % WAVE_PATTERNS.length];
  const preferred = pattern.filter((kind) => available.has(kind));
  const safePool = preferred.length > 0 ? preferred : pool;
  const composition: EnemyKind[] = [];

  for (let i = 0; i < count; i++) {
    composition.push(safePool[i % safePool.length]);
  }

  // Ensure at least two threat kinds appear so no wave is a single-note blob.
  if (composition.length > 1 && new Set(composition).size === 1) {
    const alternate = pool.find((kind) => kind !== composition[0]);
    if (alternate) composition[composition.length - 1] = alternate;
  }

  // Elite rooms open each wave with a champion bruiser or artillery piece.
  if (isEliteRoom && composition.length > 0) {
    composition[0] = safePool.find((kind) => kind === 'bilu' || kind === 'pritta') ?? safePool[0];
  }

  return rng.shuffle(composition);
}

/** Burmese threat summary used by the wave banner: "ဘီလူး • တစ္ဆေ". */
export function describeWaveThreat(composition: EnemyKind[]): string {
  const unique = [...new Set(composition)];
  return unique.map((kind) => ENEMIES[kind].nameMy).join(' • ');
}

export function getEnemyDef(kind: EnemyKind): EnemyDef {
  return ENEMIES[kind];
}
