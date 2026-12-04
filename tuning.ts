/**
 * Central combat pacing knobs.
 *
 * Keep every "feel" number that is shared across systems in this file so the
 * game can be retuned without hunting through scene code. All speeds are
 * expressed as multipliers on the authored hero / enemy / weapon data.
 */
export const TUNING = {
  player: {
    /** Base movement is deliberately calmer than the old frantic pace. */
    moveSpeedScale: 0.87,
    /** Exponential approach rates (per second) for smooth acceleration/braking. */
    accelerateRate: 13,
    brakeRate: 18,
    /** Slightly slower walk animation so motion reads as deliberate. */
    animFrameMs: 190,
    /** Dash / skill bursts are toned down but stay punchy. */
    dashSpeedScale: 0.86,
  },
  enemy: {
    /** Enemies glide instead of snapping between velocity targets. */
    moveSpeedScale: 0.92,
    steerRate: 9,
    eliteSpeedScale: 1.12,
    /** Enemies materialise with a readable warning before acting. */
    spawnGraceMs: 520,
  },
  projectiles: {
    /** Slower player bullets read as travelling shots rather than lasers. */
    playerSpeedScale: 0.84,
    /** Enemy bullets are slowed the most so bullet-hell stays dodgeable. */
    enemySpeedScale: 0.8,
    /** Less trail spam keeps the screen calm while still showing motion. */
    playerTrailChance: 0.28,
    /** Single-shot jitter is reduced so aim feels intentional. */
    aimJitterScale: 0.22,
  },
  boss: {
    moveSteerRate: 8,
    chargeSpeed: 360,
    chargeDurationMs: 430,
    telegraphMs: { 1: 940, 2: 860, 3: 780 } as Record<number, number>,
    patternCooldownMs: { 1: 1950, 2: 1520, 3: 1180 } as Record<number, number>,
    bulletDamage: { 1: 2, 2: 2, 3: 3 } as Record<number, number>,
    slamDamage: { 1: 3, 2: 4, 3: 5 } as Record<number, number>,
  },
  waves: {
    /** Intermission before the next wave manifests. */
    intermissionMs: 1250,
    /** Staggered aggression keeps packs from firing in the same frame. */
    attackStaggerMs: 260,
  },
} as const;
