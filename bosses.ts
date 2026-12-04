import type { BossDef, BossKind } from './types.ts';

export const BOSSES: Record<BossKind, BossDef> = {
  mana: {
    kind: 'mana',
    chapter: 1,
    flawMy: 'မာန (အတ္တမာန)',
    nameMy: 'မာန — မိမိကိုယ်ကို မြင့်မြတ်ထင်မှတ်မှု',
    reflectionMy:
      '«မာနဟူသည် မိမိသာလျှင် အမြတ်ဆုံးဟု ထင်မှတ်မှားခြင်းပင်... မိမိစိတ်တွင်းရှိ အတ္တမာနကို ဦးစွာ ရှာဖွေအောင်နိုင်မှသာ ရှေ့ဆက်နိုင်မည်။»',
    tauntMy: '«သင်တို့ကဲ့သို့ သာမန်သူများ ငါ၏ ရွှေသရဖူရှေ့ ဒူးထောက်ရမည်!»',
    defeatMy: '«မာနတံခွန် ကျိုးပဲ့သွားပြီ... မိမိကိုယ်ကို နှိမ့်ချမြင်တတ်လာပြီ။»',
    hp: 980,
    speed: 92,
    contactDamage: 3,
    accentColor: 0xf7c948,
    accentHex: '#f7c948',
  },
  lawba: {
    kind: 'lawba',
    chapter: 2,
    flawMy: 'လောဘ (တဏှာလောဘ)',
    nameMy: 'လောဘ — မရောင့်ရဲနိုင်သော တပ်မက်မှု',
    reflectionMy:
      '«လောဘဟူသည် ရရှိသမျှဖြင့် မရောင့်ရဲနိုင်ဘဲ အမှောင်တွင်းသို့ ဆွဲချတတ်သော အလိုရမ္မက်ပင်... မိမိစိတ်၏ အလိုကြီးမှုကို ရင်ဆိုင်အောင်နိုင်ပါ။»',
    tauntMy: '«ရွှေငွေအာဏာ အလုံးစုံသည် ငါ့အတွက်သာ ဖြစ်ရမည်!»',
    defeatMy: '«တပ်မက်မှု အမှောင်တိမ် လွင့်ပျောက်သွားပြီ... ရောင့်ရဲမှု အလင်း ရရှိပြီ။»',
    hp: 1420,
    speed: 90,
    contactDamage: 3,
    accentColor: 0x5be39b,
    accentHex: '#5be39b',
  },
  dawtha: {
    kind: 'dawtha',
    chapter: 3,
    flawMy: 'ဒေါသ (အမျက်ဒေါသ)',
    nameMy: 'ဒေါသ — အမှောင်ဆရာ၏ နောက်ဆုံးအမျက်မီး',
    reflectionMy:
      '«ဒေါသဟူသည် မိမိကိုယ်တိုင်နှင့် ပတ်ဝန်းကျင်ကိုပါ လောင်ကျွမ်းပြာချစေသော မီးလျှံပင်... ဤနောက်ဆုံး အတွင်းရန်သူကို အောင်နိုင်ပါက ပုဂံမြေပေါ် ရွှေမိုးရွာသွန်းမည်!»',
    tauntMy: '«ပုဂံမြေတစ်ခုလုံး ငါ၏ အမျက်မီးလျှံအောက် ပြာကျစေမည်!»',
    defeatMy: '«အမျက်ဒေါသ မီးလျှံ ငြိမ်းအေးသွားပြီ... မေတ္တာရွှေမိုး စတင်ရွာသွန်းတော့မည်!»',
    hp: 1980,
    speed: 110,
    contactDamage: 4,
    accentColor: 0xff5a5f,
    accentHex: '#ff5a5f',
  },
};

export function bossForChapter(chapter: number): BossKind {
  if (chapter <= 1) return 'mana';
  if (chapter === 2) return 'lawba';
  return 'dawtha';
}

export function getBossDef(kind: BossKind): BossDef {
  return BOSSES[kind];
}
