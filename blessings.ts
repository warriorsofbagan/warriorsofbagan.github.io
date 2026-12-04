import { Rng } from './rng.ts';
import type { BlessingDef, BlessingId, RunState } from './types.ts';

export const BLESSINGS: Record<BlessingId, BlessingDef> = {
  'golden-might': {
    id: 'golden-might',
    nameMy: 'ရွှေဓားစွမ်းအား',
    descMy: 'လက်နက်တိုက်ခိုက်အား +22% တိုးမြှင့်ပေးသည်',
    accentHex: '#ffd54f',
    accentColor: 0xffd54f,
  },
  'nat-aegis': {
    id: 'nat-aegis',
    nameMy: 'နတ်မင်းဒိုင်းအကာ',
    descMy: 'အများဆုံးဒိုင်း +2 တိုးပြီး ဒိုင်းအပြည့် ပြန်ဖြည့်သည်',
    accentHex: '#75baff',
    accentColor: 0x75baff,
  },
  'lotus-vitality': {
    id: 'lotus-vitality',
    nameMy: 'ကြာပန်းအသက်ဆက်',
    descMy: 'အများဆုံးအသက် +2 တိုးပြီး အသက် +2 ပြန်လည်ဖြည့်တင်းသည်',
    accentHex: '#ff85a1',
    accentColor: 0xff85a1,
  },
  'wind-stride': {
    id: 'wind-stride',
    nameMy: 'လေပြည်ခြေလှမ်း',
    descMy: 'ရွေ့လျားမြန်နှုန်း +15% နှင့် စွမ်းရည်ပြန်ပြည့်ချိန် -18%',
    accentHex: '#7ef2c2',
    accentColor: 0x7ef2c2,
  },
  'spirit-fountain': {
    id: 'spirit-fountain',
    nameMy: 'စွမ်းအင်ရေစီး',
    descMy: 'စွမ်းအင် +50 နှင့် စွမ်းအင်ပြန်ဖြည့်နှုန်း +50%',
    accentHex: '#4dd0e1',
    accentColor: 0x4dd0e1,
  },
  'bagan-precision': {
    id: 'bagan-precision',
    nameMy: 'ပုဂံစူးစိုက်ချက်',
    descMy: 'အပြင်းထန်ဆုံးထိမှန်နှုန်း (Crit) +18% တိုးသည်',
    accentHex: '#ffab66',
    accentColor: 0xffab66,
  },
  'twin-echo': {
    id: 'twin-echo',
    nameMy: 'အမွှာပဲ့တင်ကျည်',
    descMy: 'တိုက်ခိုက်မှုတိုင်းတွင် ကျည်/လှိုင်း +1 ခု ထပ်တိုးပစ်လွှတ်သည်',
    accentHex: '#d19cff',
    accentColor: 0xd19cff,
  },
  'dhamma-mender': {
    id: 'dhamma-mender',
    nameMy: 'မေတ္တာရောင်ခြည်',
    descMy: 'အခန်းတစ်ခန်း ရှင်းလင်းတိုင်း အသက် +1 ပြန်လည်ရရှိသည်',
    accentHex: '#a5f5b4',
    accentColor: 0xa5f5b4,
  },
};

export const BLESSING_ORDER: BlessingId[] = Object.keys(BLESSINGS) as BlessingId[];

export function pickThreeBlessings(rng: Rng, owned: BlessingId[]): BlessingDef[] {
  const nonMaxed = BLESSING_ORDER.filter((id) => {
    if (id === 'twin-echo' && owned.includes('twin-echo')) return false;
    return true;
  });
  return rng.shuffle(nonMaxed).slice(0, 3).map((id) => BLESSINGS[id]);
}

export function applyBlessingToRun(run: RunState, id: BlessingId): void {
  run.blessings.push(id);
  switch (id) {
    case 'golden-might':
      run.powerBonusPct += 22;
      break;
    case 'nat-aegis':
      run.maxArmor += 2;
      run.armor = run.maxArmor;
      break;
    case 'lotus-vitality':
      run.maxHp += 2;
      run.hp = Math.min(run.maxHp, run.hp + 2);
      break;
    case 'wind-stride':
      run.speedBonusPct += 15;
      run.cooldownReductionPct = Math.min(45, run.cooldownReductionPct + 18);
      break;
    case 'spirit-fountain':
      run.maxEnergy += 50;
      run.energy = Math.min(run.maxEnergy, run.energy + 60);
      run.energyRegenPerSec += 5;
      break;
    case 'bagan-precision':
      run.critBonus += 0.18;
      break;
    case 'twin-echo':
      run.extraProjectiles += 1;
      break;
    case 'dhamma-mender':
      run.roomClearHeal += 1;
      run.hp = Math.min(run.maxHp, run.hp + 1);
      break;
  }
}
