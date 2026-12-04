import { getHero } from './heroes.ts';
import { addSaveGold, getHeroUpgradeLevels } from './saveData.ts';
import type { BackdropId, GameSettings, HeroId, RoomKind, RunState } from './types.ts';

export const TOTAL_CHAPTERS = 3;
export const CHAPTER_FLOW: RoomKind[] = [
  'combat',
  'combat',
  'shrine',
  'elite',
  'combat',
  'boss',
];
export const ROOMS_PER_CHAPTER = CHAPTER_FLOW.length; // 6 stages per chapter

let currentRun: RunState | null = null;
let selectedHero: HeroId = 'shwe-nandar';

const SETTINGS_KEY = 'bagan_warriors_settings_v1';

interface PersistedSettings {
  autoAim?: boolean;
  muted?: boolean;
}

function loadPersistedSettings(): PersistedSettings {
  try {
    if (typeof window === 'undefined') return {};
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PersistedSettings;
    return {
      autoAim: typeof parsed.autoAim === 'boolean' ? parsed.autoAim : undefined,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : undefined,
    };
  } catch {
    // Private browsing or blocked storage: keep clean defaults.
    return {};
  }
}

const persistedSettings = loadPersistedSettings();
const settings: GameSettings = {
  autoAim: persistedSettings.autoAim ?? true,
  muted: persistedSettings.muted ?? false,
};

function persistSettings(): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ autoAim: settings.autoAim, muted: settings.muted }),
    );
  } catch {
    // Ignore storage quota / privacy errors cleanly.
  }
}

export function getSelectedHeroId(): HeroId {
  return selectedHero;
}

export function setSelectedHeroId(id: HeroId): void {
  selectedHero = id;
}

export function isAutoAimEnabled(): boolean {
  return settings.autoAim;
}

export function toggleAutoAim(): boolean {
  settings.autoAim = !settings.autoAim;
  persistSettings();
  return settings.autoAim;
}

export function isMuted(): boolean {
  return settings.muted;
}

export function toggleMuted(): boolean {
  settings.muted = !settings.muted;
  persistSettings();
  return settings.muted;
}

export function startNewRun(heroId: HeroId = selectedHero, seed = Date.now()): RunState {
  selectedHero = heroId;
  const hero = getHero(heroId);
  const upg = getHeroUpgradeLevels(heroId);

  const maxHp = hero.maxHp + upg.hp;
  const maxArmor = hero.maxArmor + upg.armor;
  const maxEnergy = hero.maxEnergy + upg.energy * 25;
  const powerBonusPct = upg.power * 12;

  currentRun = {
    seed: (seed >>> 0) || 1337,
    heroId,
    weaponId: hero.weaponId,
    secondaryWeaponId: null,
    chapter: 1,
    roomInChapter: 0,
    roomsClearedTotal: 0,
    hp: maxHp,
    maxHp,
    armor: maxArmor,
    maxArmor,
    energy: maxEnergy,
    maxEnergy,
    powerBonusPct,
    speedBonusPct: 0,
    cooldownReductionPct: 0,
    critBonus: 0,
    extraProjectiles: 0,
    energyRegenPerSec: 10,
    roomClearHeal: 0,
    blessings: [],
    goldEarnedThisRun: 0,
    enemiesDefeated: 0,
    visitedBackdrops: [],
  };
  return currentRun;
}

export function getRun(): RunState {
  if (!currentRun) {
    return startNewRun(selectedHero);
  }
  return currentRun;
}

export function awardRunGold(amount: number): void {
  const run = getRun();
  run.goldEarnedThisRun += amount;
  addSaveGold(amount);
}

export function recordBackdropVisit(id: BackdropId): void {
  const run = getRun();
  run.visitedBackdrops.push(id);
}

export function clearRun(): void {
  currentRun = null;
}
