import { HERO_ORDER, getHero } from './heroes.ts';
import type { HeroId, HeroUpgradeLevels, SaveProfile } from './types.ts';

const SAVE_KEY = 'bagan_warriors_save_v1';
export const MAX_UPGRADE_LEVEL = 5;

function defaultUpgrades(): Record<HeroId, HeroUpgradeLevels> {
  const out = {} as Record<HeroId, HeroUpgradeLevels>;
  for (const id of HERO_ORDER) {
    out[id] = { hp: 0, armor: 0, energy: 0, power: 0 };
  }
  return out;
}

function createFreshProfile(): SaveProfile {
  return {
    gold: 25,
    unlockedHeroes: HERO_ORDER.filter((id) => getHero(id).starterUnlocked),
    upgrades: defaultUpgrades(),
    storySeen: false,
  };
}

let cachedProfile: SaveProfile | null = null;

export function loadSaveProfile(): SaveProfile {
  if (cachedProfile) return cachedProfile;
  const fresh = createFreshProfile();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      cachedProfile = fresh;
      return cachedProfile;
    }
    const parsed = JSON.parse(raw) as Partial<SaveProfile>;
    const unlockedSet = new Set<HeroId>(fresh.unlockedHeroes);
    if (Array.isArray(parsed.unlockedHeroes)) {
      for (const id of parsed.unlockedHeroes) {
        if (HERO_ORDER.includes(id)) unlockedSet.add(id);
      }
    }
    const upgrades = defaultUpgrades();
    if (parsed.upgrades && typeof parsed.upgrades === 'object') {
      for (const id of HERO_ORDER) {
        const u = parsed.upgrades[id];
        if (u) {
          upgrades[id] = {
            hp: Math.min(MAX_UPGRADE_LEVEL, Math.max(0, Number(u.hp) || 0)),
            armor: Math.min(MAX_UPGRADE_LEVEL, Math.max(0, Number(u.armor) || 0)),
            energy: Math.min(MAX_UPGRADE_LEVEL, Math.max(0, Number(u.energy) || 0)),
            power: Math.min(MAX_UPGRADE_LEVEL, Math.max(0, Number(u.power) || 0)),
          };
        }
      }
    }
    cachedProfile = {
      gold: Math.max(0, Number(parsed.gold) || 0),
      unlockedHeroes: Array.from(unlockedSet),
      upgrades,
      storySeen: Boolean(parsed.storySeen),
    };
  } catch {
    cachedProfile = fresh;
  }
  return cachedProfile;
}

export function persistSaveProfile(): void {
  if (!cachedProfile) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(cachedProfile));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function isHeroUnlocked(id: HeroId): boolean {
  return loadSaveProfile().unlockedHeroes.includes(id);
}

export function addSaveGold(amount: number): number {
  const profile = loadSaveProfile();
  profile.gold = Math.max(0, profile.gold + amount);
  persistSaveProfile();
  return profile.gold;
}

export function tryUnlockHero(id: HeroId): { ok: boolean; reason?: string } {
  const profile = loadSaveProfile();
  if (profile.unlockedHeroes.includes(id)) return { ok: true };
  const hero = getHero(id);
  if (profile.gold < hero.unlockCost) {
    return { ok: false, reason: 'ရွှေမလုံလောက်သေးပါ' };
  }
  profile.gold -= hero.unlockCost;
  profile.unlockedHeroes.push(id);
  persistSaveProfile();
  return { ok: true };
}

export function getHeroUpgradeLevels(id: HeroId): HeroUpgradeLevels {
  return loadSaveProfile().upgrades[id];
}

export function getUpgradeCost(currentLevel: number): number {
  return 18 + currentLevel * 16;
}

export function tryUpgradeHeroStat(
  id: HeroId,
  stat: keyof HeroUpgradeLevels,
): { ok: boolean; reason?: string } {
  const profile = loadSaveProfile();
  if (!profile.unlockedHeroes.includes(id)) {
    return { ok: false, reason: 'သူရဲကောင်းကို ဦးစွာ ဖွင့်လှစ်ပါ' };
  }
  const lv = profile.upgrades[id][stat];
  if (lv >= MAX_UPGRADE_LEVEL) {
    return { ok: false, reason: 'အမြင့်ဆုံးအဆင့် ရောက်ရှိပြီး' };
  }
  const cost = getUpgradeCost(lv);
  if (profile.gold < cost) {
    return { ok: false, reason: 'ရွှေမလုံလောက်သေးပါ' };
  }
  profile.gold -= cost;
  profile.upgrades[id][stat] = lv + 1;
  persistSaveProfile();
  return { ok: true };
}

export function markStorySeen(): void {
  const profile = loadSaveProfile();
  profile.storySeen = true;
  persistSaveProfile();
}
