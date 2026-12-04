import type { BackdropId } from './types.ts';

/**
 * Environmental challenge attached to each Bagan backdrop. These are the
 * room-shaping rules that make positioning matter beyond simply shooting:
 * trap lanes, geysers, river currents, sweeping light, brambles and curse
 * totems.
 */
export type ChallengeKind =
  | 'arrow-volley'
  | 'geyser'
  | 'current'
  | 'sunbeam'
  | 'bramble'
  | 'curse-totem';

export type ObjectiveKind = 'clear' | 'totems' | 'waves';

export interface ChallengeHazardConfig {
  /** Collision radius for circular hazards, or half-width for lane traps. */
  radius: number;
  /** Length of lane-shaped hazards (arrow volley traps). */
  length: number;
  telegraphMs: number;
  activeMs: number;
  cooldownMs: number;
  damage: number;
  /** Persistent hazards (brambles) never enter a cooldown cycle. */
  persistent: boolean;
  /** Optional slow multiplier applied while the player stands inside. */
  slowPct: number;
}

export interface RoomChallengeDef {
  backdropId: BackdropId;
  kind: ChallengeKind;
  nameMy: string;
  descMy: string;
  objectiveMy: string;
  accentHex: string;
  accentColor: number;
  objective: ObjectiveKind;
  hazard: ChallengeHazardConfig;
  /** Number of enemy waves for 'waves' objectives. */
  waves: number;
  /** Number of curse totems for 'totems' objectives. */
  totems: number;
}

export const CHALLENGES: Record<BackdropId, RoomChallengeDef> = {
  'city-walls': {
    backdropId: 'city-walls',
    kind: 'arrow-volley',
    nameMy: 'မြားစု ထောင်ချောက်',
    descMy: 'နံရံရှိ အပေါက်များမှ မြားစုများ ပျံသန်းမည် — မျဉ်းနီများကို ရှောင်ပါ',
    objectiveMy: 'ထောင်ချောက်များကို ရှောင်၍ ရန်သူအားလုံးကို နှိမ်နင်းပါ',
    accentHex: '#f0b85b',
    accentColor: 0xf0b85b,
    objective: 'clear',
    hazard: {
      radius: 22,
      length: 150,
      telegraphMs: 680,
      activeMs: 260,
      cooldownMs: 2500,
      damage: 1,
      persistent: false,
      slowPct: 0,
    },
    waves: 1,
    totems: 0,
  },
  'mount-popa': {
    backdropId: 'mount-popa',
    kind: 'geyser',
    nameMy: 'မီးခိုးရေပူ ပန်းထွက်',
    descMy: 'မြေအောက်မှ ရေပူများ ပန်းထွက်မည် — ဆူပွက်သံကို ကြားလျှင် ဖယ်ခွာပါ',
    objectiveMy: 'ရေပူပန်းများကို ရှောင်၍ ရန်သူအားလုံးကို နှိမ်နင်းပါ',
    accentHex: '#84e072',
    accentColor: 0x84e072,
    objective: 'clear',
    hazard: {
      radius: 34,
      length: 68,
      telegraphMs: 900,
      activeMs: 420,
      cooldownMs: 2900,
      damage: 2,
      persistent: false,
      slowPct: 0,
    },
    waves: 1,
    totems: 0,
  },
  ayeyarwady: {
    backdropId: 'ayeyarwady',
    kind: 'current',
    nameMy: 'မြစ်ရေစီး',
    descMy: 'မြစ်ရေစီးကြောင်းများက သင့်ကို တွန်းလှန်မည် — လမ်းကြောင်းကို ဂရုတစိုက် ရွေးပါ',
    objectiveMy: 'ရေစီးကြောင်းကို ဖြတ်၍ ရန်သူအားလုံးကို နှိမ်နင်းပါ',
    accentHex: '#7be0f2',
    accentColor: 0x7be0f2,
    objective: 'clear',
    hazard: {
      radius: 46,
      length: 110,
      telegraphMs: 520,
      activeMs: 1500,
      cooldownMs: 2300,
      damage: 0,
      persistent: false,
      slowPct: 0.55,
    },
    waves: 1,
    totems: 0,
  },
  'pagoda-plains': {
    backdropId: 'pagoda-plains',
    kind: 'sunbeam',
    nameMy: 'နေရောင်ခြည် လှည့်ပတ်မှု',
    descMy: 'ရွှေရောင်ခြည်တန်းသည် စေတီကို လှည့်ပတ်နေသည် — အလင်းတန်းကို မကြာခဏ ဖြတ်ပါ',
    objectiveMy: 'အလင်းတန်းကို ရှောင်၍ ရန်သူအားလုံးကို နှိမ်နင်းပါ',
    accentHex: '#ffd466',
    accentColor: 0xffd466,
    objective: 'clear',
    hazard: {
      radius: 24,
      length: 48,
      telegraphMs: 780,
      activeMs: 320,
      cooldownMs: 3000,
      damage: 1,
      persistent: false,
      slowPct: 0,
    },
    waves: 1,
    totems: 0,
  },
  'dark-forest': {
    backdropId: 'dark-forest',
    kind: 'bramble',
    nameMy: 'ဆူးချုံတော',
    descMy: 'ဆူးချုံများက လမ်းကို ပိတ်ဆို့ထားသည် — ထိလျှင် နှေးကွေးပြီး နာကျင်မည်',
    objectiveMy: 'ဆူးချုံကို ရှောင်၍ လှိုင်း ၂ ခုကို ခံစစ်ပါ',
    accentHex: '#7cc79b',
    accentColor: 0x7cc79b,
    objective: 'waves',
    hazard: {
      radius: 30,
      length: 60,
      telegraphMs: 0,
      activeMs: 0,
      cooldownMs: 0,
      damage: 1,
      persistent: true,
      slowPct: 0.58,
    },
    waves: 2,
    totems: 0,
  },
  'dark-sanctuary': {
    backdropId: 'dark-sanctuary',
    kind: 'curse-totem',
    nameMy: 'ကျိန်စာတိုင်များ',
    descMy: 'ကျိန်စာတိုင်များက မှောင်မြားများ ပစ်လွှတ်နေသည် — တိုင်များကို ဖျက်ဆီးပါ',
    objectiveMy: 'ကျိန်စာတိုင်အားလုံးကို ဖျက်ဆီး၍ ရန်သူများကို ရှင်းလင်းပါ',
    accentHex: '#e36da7',
    accentColor: 0xe36da7,
    objective: 'totems',
    hazard: {
      radius: 24,
      length: 48,
      telegraphMs: 760,
      activeMs: 320,
      cooldownMs: 2700,
      damage: 1,
      persistent: false,
      slowPct: 0,
    },
    waves: 1,
    totems: 2,
  },
};

export function getChallenge(backdropId: BackdropId): RoomChallengeDef {
  return CHALLENGES[backdropId];
}
