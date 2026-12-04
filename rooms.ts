import { BACKDROP_ORDER, getBackdrop } from './backdrops.ts';
import { getChallenge, type RoomChallengeDef } from './challenges.ts';
import { Rng } from './rng.ts';
import type { BackdropId, RoomKind } from './types.ts';

export const TILE_SIZE = 32;
// Tighter 21x13 arena (672x416) than the old 24x15 room. Cover, trap lanes and
// positioning now matter much more because there is far less open floor.
export const ROOM_COLS = 21;
export const ROOM_ROWS = 13;
export const ROOM_W = ROOM_COLS * TILE_SIZE;
export const ROOM_H = ROOM_ROWS * TILE_SIZE;

export interface PropPlacement {
  x: number;
  y: number;
  textureKey: string;
  blocksMovement: boolean;
}

export interface HazardPlacement {
  x: number;
  y: number;
  /** Collision half-width for lanes, radius for circular hazards. */
  radius: number;
  /** Lane length (arrow volley traps); equals radius*2 for circles. */
  length?: number;
  /** Lane orientation in radians (0 = horizontal). */
  angle?: number;
}

export interface RoomPlan {
  backdropId: BackdropId;
  kind: RoomKind;
  w: number;
  h: number;
  playerSpawn: { x: number; y: number };
  doorPos: { x: number; y: number };
  props: PropPlacement[];
  hazards: HazardPlacement[];
  totems: { x: number; y: number }[];
  urns: { x: number; y: number }[];
  enemySpawns: { x: number; y: number }[];
  bossSpawn: { x: number; y: number };
  challenge: RoomChallengeDef;
  waveCount: number;
  enemiesPerWave: number;
}

export function pickRandomBackdrop(rng: Rng, lastVisited?: BackdropId): BackdropId {
  const pool = lastVisited
    ? BACKDROP_ORDER.filter((b) => b !== lastVisited)
    : BACKDROP_ORDER;
  return rng.pick(pool);
}

export function generateRoomPlan(
  rng: Rng,
  kind: RoomKind,
  backdropId: BackdropId,
  chapter: number,
): RoomPlan {
  const bd = getBackdrop(backdropId);
  const challenge = getChallenge(backdropId);
  const props: PropPlacement[] = [];
  const hazards: HazardPlacement[] = [];
  const totems: { x: number; y: number }[] = [];
  const urns: { x: number; y: number }[] = [];

  const playerSpawn = { x: TILE_SIZE * 2.8, y: ROOM_H / 2 };
  const doorPos = { x: ROOM_W - TILE_SIZE * 1.4, y: ROOM_H / 2 };
  const bossSpawn = { x: ROOM_W * 0.72, y: ROOM_H / 2 };

  const propTexture = (p: 'stupa' | 'pillar' | 'tree' | 'brazier' | 'obelisk') => `prop-${p}`;
  const pA = propTexture(bd.propKinds[0]);
  const pB = propTexture(bd.propKinds[1]);
  const pC = propTexture(bd.propKinds[2]);

  if (kind === 'combat' || kind === 'elite') {
    const template = rng.int(0, 3);
    if (template === 0) {
      // Twin chokepoints + central stupa, with a final cover pillar near the gate
      props.push(
        { x: ROOM_W * 0.33, y: ROOM_H * 0.29, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.33, y: ROOM_H * 0.71, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.5, y: ROOM_H * 0.5, textureKey: pC, blocksMovement: true },
        { x: ROOM_W * 0.66, y: ROOM_H * 0.29, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.66, y: ROOM_H * 0.71, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.82, y: ROOM_H * 0.5, textureKey: pA, blocksMovement: true },
      );
      hazards.push(
        { x: ROOM_W * 0.5, y: ROOM_H * 0.2, radius: 22 },
        { x: ROOM_W * 0.5, y: ROOM_H * 0.8, radius: 22 },
      );
    } else if (template === 1) {
      // Narrow temple aisle with staggered walls and a gate-side pillar
      props.push(
        { x: ROOM_W * 0.29, y: ROOM_H * 0.5, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.45, y: ROOM_H * 0.27, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.45, y: ROOM_H * 0.73, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.62, y: ROOM_H * 0.4, textureKey: pC, blocksMovement: true },
        { x: ROOM_W * 0.62, y: ROOM_H * 0.6, textureKey: pC, blocksMovement: true },
        { x: ROOM_W * 0.8, y: ROOM_H * 0.5, textureKey: pB, blocksMovement: true },
      );
      hazards.push(
        { x: ROOM_W * 0.37, y: ROOM_H * 0.5, radius: 22 },
        { x: ROOM_W * 0.56, y: ROOM_H * 0.21, radius: 20 },
        { x: ROOM_W * 0.56, y: ROOM_H * 0.79, radius: 20 },
      );
    } else if (template === 2) {
      // Crossed Bagan pillars + center hazard ring and gate-side cover
      props.push(
        { x: ROOM_W * 0.33, y: ROOM_H * 0.27, textureKey: pC, blocksMovement: true },
        { x: ROOM_W * 0.33, y: ROOM_H * 0.73, textureKey: pC, blocksMovement: true },
        { x: ROOM_W * 0.5, y: ROOM_H * 0.36, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.5, y: ROOM_H * 0.64, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.67, y: ROOM_H * 0.27, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.67, y: ROOM_H * 0.73, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.83, y: ROOM_H * 0.5, textureKey: pB, blocksMovement: true },
      );
      hazards.push({ x: ROOM_W * 0.5, y: ROOM_H * 0.5, radius: 24 });
    } else {
      // Courtyard blockade with staggered mid-lane cover
      props.push(
        { x: ROOM_W * 0.37, y: ROOM_H * 0.33, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.37, y: ROOM_H * 0.67, textureKey: pA, blocksMovement: true },
        { x: ROOM_W * 0.56, y: ROOM_H * 0.23, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.56, y: ROOM_H * 0.5, textureKey: pC, blocksMovement: true },
        { x: ROOM_W * 0.56, y: ROOM_H * 0.77, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.76, y: ROOM_H * 0.33, textureKey: pB, blocksMovement: true },
        { x: ROOM_W * 0.76, y: ROOM_H * 0.67, textureKey: pB, blocksMovement: true },
      );
      hazards.push(
        { x: ROOM_W * 0.46, y: ROOM_H * 0.5, radius: 20 },
        { x: ROOM_W * 0.68, y: ROOM_H * 0.5, radius: 20 },
      );
    }

    urns.push(
      { x: TILE_SIZE * 2.2, y: TILE_SIZE * 2.2 },
      { x: TILE_SIZE * 2.2, y: ROOM_H - TILE_SIZE * 2.2 },
      { x: ROOM_W - TILE_SIZE * 2.8, y: TILE_SIZE * 2.2 },
      { x: ROOM_W - TILE_SIZE * 2.8, y: ROOM_H - TILE_SIZE * 2.2 },
    );
  } else if (kind === 'shrine') {
    props.push(
      { x: ROOM_W * 0.3, y: ROOM_H * 0.25, textureKey: 'prop-brazier', blocksMovement: true },
      { x: ROOM_W * 0.3, y: ROOM_H * 0.75, textureKey: 'prop-brazier', blocksMovement: true },
      { x: ROOM_W * 0.7, y: ROOM_H * 0.25, textureKey: 'prop-brazier', blocksMovement: true },
      { x: ROOM_W * 0.7, y: ROOM_H * 0.75, textureKey: 'prop-brazier', blocksMovement: true },
    );
    urns.push(
      { x: ROOM_W * 0.5, y: ROOM_H * 0.2 },
      { x: ROOM_W * 0.5, y: ROOM_H * 0.8 },
    );
  } else {
    // Tight Boss Arena with 4 tactical pillars + 2 edge rune hazards
    props.push(
      { x: ROOM_W * 0.28, y: ROOM_H * 0.26, textureKey: pA, blocksMovement: true },
      { x: ROOM_W * 0.28, y: ROOM_H * 0.74, textureKey: pA, blocksMovement: true },
      { x: ROOM_W * 0.72, y: ROOM_H * 0.26, textureKey: pB, blocksMovement: true },
      { x: ROOM_W * 0.72, y: ROOM_H * 0.74, textureKey: pB, blocksMovement: true },
    );
    hazards.push(
      { x: ROOM_W * 0.5, y: ROOM_H * 0.22, radius: 22 },
      { x: ROOM_W * 0.5, y: ROOM_H * 0.78, radius: 22 },
    );
  }

  // Keep cover well spaced so it creates tactical lanes instead of random clutter.
  const spacedProps = props.filter((p, idx) => {
    const tooCloseToSpawn = Math.hypot(p.x - playerSpawn.x, p.y - playerSpawn.y) < 72;
    const tooCloseToDoor = Math.hypot(p.x - doorPos.x, p.y - doorPos.y) < 58;
    const tooCloseToProp = props.some(
      (other, otherIdx) => otherIdx !== idx && Math.hypot(other.x - p.x, other.y - p.y) < 52,
    );
    return !tooCloseToSpawn && !tooCloseToDoor && !tooCloseToProp;
  });
  props.length = 0;
  props.push(...spacedProps);

  // Apply the backdrop challenge shape to every hazard. Arrow traps become
  // long lanes, currents/geysers become wide circles, thorn patches persist.
  const shapedHazards: HazardPlacement[] = hazards.map((h, idx) => {
    const lane = challenge.kind === 'arrow-volley';
    return {
      x: h.x,
      y: h.y,
      radius: challenge.hazard.radius,
      length: lane ? challenge.hazard.length : challenge.hazard.radius * 2,
      angle: lane
        ? idx % 2 === 0
          ? 0
          : Math.PI / 2
        : challenge.kind === 'current' && idx % 2 === 1
          ? Math.PI
          : 0,
    };
  });

  // Curse totems sit in reachable spots that do not block the entry/exit lane.
  if ((kind === 'combat' || kind === 'elite') && challenge.objective === 'totems') {
    const totemCandidates = [
      { x: ROOM_W * 0.48, y: ROOM_H * 0.3 },
      { x: ROOM_W * 0.48, y: ROOM_H * 0.7 },
      { x: ROOM_W * 0.62, y: ROOM_H * 0.28 },
      { x: ROOM_W * 0.62, y: ROOM_H * 0.72 },
    ];
    for (const pt of totemCandidates) {
      if (totems.length >= challenge.totems) break;
      const blocked =
        props.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 48) ||
        shapedHazards.some((h) => Math.hypot(h.x - pt.x, h.y - pt.y) < h.radius + 22) ||
        Math.hypot(pt.x - playerSpawn.x, pt.y - playerSpawn.y) < 120 ||
        Math.hypot(pt.x - doorPos.x, pt.y - doorPos.y) < 70;
      if (!blocked) totems.push(pt);
    }
  }

  // Multi-wave pressure is now the default for normal rooms, and elite rooms
  // run a full three-wave gauntlet. Each wave still has to be fully cleared
  // before the next one is scheduled, so the door lifecycle stays intact.
  const waveCount =
    kind === 'elite' ? 3 : kind === 'combat' ? Math.max(2, challenge.waves) : 1;
  const perWave =
    kind === 'elite'
      ? Math.min(3, 2 + Math.floor(chapter / 2))
      : kind === 'combat'
        ? Math.min(4, 2 + chapter + rng.int(0, 1))
        : 0;
  const enemyCount = perWave * waveCount;

  const enemySpawns: { x: number; y: number }[] = [];
  const candidates = [
    { x: ROOM_W * 0.54, y: ROOM_H * 0.22 },
    { x: ROOM_W * 0.54, y: ROOM_H * 0.78 },
    { x: ROOM_W * 0.63, y: ROOM_H * 0.5 },
    { x: ROOM_W * 0.74, y: ROOM_H * 0.2 },
    { x: ROOM_W * 0.74, y: ROOM_H * 0.8 },
    { x: ROOM_W * 0.86, y: ROOM_H * 0.34 },
    { x: ROOM_W * 0.86, y: ROOM_H * 0.66 },
    { x: ROOM_W * 0.42, y: ROOM_H * 0.2 },
    { x: ROOM_W * 0.42, y: ROOM_H * 0.8 },
    { x: ROOM_W * 0.42, y: ROOM_H * 0.4 },
    { x: ROOM_W * 0.42, y: ROOM_H * 0.6 },
  ];
  const spawnIsClear = (pt: { x: number; y: number }): boolean => {
    if (Math.hypot(pt.x - playerSpawn.x, pt.y - playerSpawn.y) < 160) return false;
    if (Math.hypot(pt.x - doorPos.x, pt.y - doorPos.y) < 66) return false;
    if (props.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 50)) return false;
    if (totems.some((t) => Math.hypot(t.x - pt.x, t.y - pt.y) < 44)) return false;
    if (
      shapedHazards.some((h) => {
        const halfLen = (h.length ?? h.radius * 2) / 2;
        const dx = Math.cos(h.angle ?? 0);
        const dy = Math.sin(h.angle ?? 0);
        const t = Math.max(
          -halfLen,
          Math.min(halfLen, (pt.x - h.x) * dx + (pt.y - h.y) * dy),
        );
        return Math.hypot(pt.x - (h.x + dx * t), pt.y - (h.y + dy * t)) < h.radius + 22;
      })
    ) {
      return false;
    }
    if (enemySpawns.some((s) => Math.hypot(s.x - pt.x, s.y - pt.y) < 44)) return false;
    return true;
  };
  const shuffled = rng.shuffle(candidates);
  for (const pt of shuffled) {
    if (enemySpawns.length >= enemyCount) break;
    if (spawnIsClear(pt)) enemySpawns.push(pt);
  }
  let guard = 0;
  while (enemySpawns.length < enemyCount && guard < 120) {
    guard += 1;
    const pt = {
      x: rng.range(ROOM_W * 0.44, ROOM_W * 0.9),
      y: rng.range(TILE_SIZE * 2, ROOM_H - TILE_SIZE * 2),
    };
    if (spawnIsClear(pt)) enemySpawns.push(pt);
  }

  return {
    backdropId,
    kind,
    w: ROOM_W,
    h: ROOM_H,
    playerSpawn,
    doorPos,
    props,
    hazards: shapedHazards,
    totems,
    urns,
    enemySpawns,
    bossSpawn,
    challenge,
    waveCount,
    enemiesPerWave: perWave,
  };
}
