# ပုဂံ့စစ်သည် — Warriors of Bagan

A **2D top-down roguelike action game** inspired by *Soul Knight*, set in Ancient Bagan, Myanmar.
Built with **Phaser 3.90 + Vite 6 + TypeScript**. **Zero paid assets** — every sprite, tile, icon,
weapon, pagoda, Buddha statue, and backdrop is generated procedurally as crisp pixel art via
Canvas/`Graphics` textures.

All visible menus, HUD labels, hero biographies, enemy/boss names, dialogue, tutorial text, and the
ending are in **Myanmar (Burmese) Unicode**, using **"Noto Sans Myanmar"** (Google Fonts) with
generous `lineSpacing`/`padding` so stacked vowels and medials never clip.

## Disclaimer (အသိပေးချက်)

- The **dark sorcerer storyline is fictional**.
- Heroes draw from **mythical figures, Nats (နတ်), and traditions connected to Bagan**.
- **Bagan (ပုဂံ) is a real ancient city in Myanmar.**

The same notice appears on the Title screen in Burmese and English.

## Gameplay

- **3 chapters per run.** Each chapter has 6 stages: combat → combat → shrine → elite → combat → boss.
- Rooms randomly pick from **6 Bagan-inspired procedural backdrops** (never twice in a row):
  1. ပုဂံမြို့ရိုး (Bagan City Walls)
  2. ပုပ္ပားတောင်ခြေ (Mount Popa Foothills)
  3. ဧရာဝတီမြစ်ကမ်း (Ayeyarwady Riverbank)
  4. ပုဂံစေတီကွင်း (Bagan Plains & Pagodas)
  5. မှောင်မိုက်တော (Dark Forest)
  6. မှော်နက်နန်းတော်ပျက် (Ruined Dark Sanctuary)

### Controls

| Input | Action |
| --- | --- |
| WASD / Arrow keys | Move |
| Left click / `J` | Attack (hold to auto-fire) |
| Mouse | Aim (auto-aim is on by default) |
| Right click / `Space` | Hero skill |
| `Q` | Toggle auto-aim |
| `E` | Open chest / use shrine / pick up weapon |
| `F` | Swap primary and secondary weapon |
| `P` / `Esc` | Pause + help |
| `M` | Mute / unmute SFX |

### Soul Knight mechanics

- **သွေး** HP, regenerating **ချပ်ဝတ်** Armor, and **စွမ်းအင်** Energy with passive regen.
- **Telegraphed** enemy attacks (line/circle warnings before damage).
- **Room door locks** on entry and unlocks only after every enemy is dead (explicit enemy lifecycle,
  never a loose timer), so rooms cannot soft-lock.
- **Destructible urns**, **floor hazards**, **chests**, **shrine rooms**, and **elite enemies**.
- **Weapon pickups + two-slot inventory** (`F` to swap), with common/rare/mythic rarities.
- **Bagan Blessings:** after each combat/elite room, choose 1 of 3 run-long upgrades
  (power, max HP/armor/energy, speed, crit, extra projectiles, room-clear healing).
- **Pause/help overlay** showing current weapon, blessings, and all controls.

### Enemies

ဘီလူး, တစ္ဆေ, သရဲ, ပြိတ္တာ, ဝိဇ္ဇာ — each with distinct movement (chase, strafe, orbit, ranged)
and telegraphed attacks. Later chapters add elite variants.

### "Find Yourself" bosses

Manifestations of dark inner flaws, each with telegraphed patterns and **3 escalating phases**:

| Chapter | Boss | Flaw |
| --- | --- | --- |
| 1 | မာန | pride / ego |
| 2 | လောဘ | greed |
| 3 | ဒေါသ | wrath |

Defeating each boss shows a short **post-boss reflection dialogue** before the next chapter.

### Ending — Golden Rain (ရွှေမိုး)

After the final boss, **စေတီပုထိုးများ** and **ဗုဒ္ဓရုပ်ပွားတော်များ** rise around Bagan while
golden rain falls, protecting the realm from any dark sorcerer.

### Heroes (12)

Three heroes are unlocked at the start; the rest are bought with gold earned in runs.

| Hero | Signature weapon | Unlock |
| --- | --- | --- |
| ရွှေနံ့သာ | ရွှေဓားမောက် — bullet-clearing blade | starter |
| သုံးပန်လှ | ပန်းစည်းလေး — fast spirit bow | starter |
| မင်းမဟာဂီရိ | သံတူမကြီး — shockwave hammer | starter |
| ရှင်ကွ | မဏ္ဍိုင်တောင်ဝှေး — sanctuary staff | 30 ရွှေ |
| ရွှေဖျင်းညီနောင် | မြန်နှုန်းလှံ — piercing spear | 40 ရွှေ |
| ကျန်စစ်သား | အရိန္ဒမာလှံ — royal spear | 50 ရွှေ |
| ငထွေးရူး | ထန်းတက်ဓားမြှောင် — twin daggers | 45 ရွှေ |
| ငလုံးလက်ဖယ် | ထွန်တုံးတင်းပုတ် — plough mace | 50 ရွှေ |
| ညောင်ဦးဖီး | ရေလှိုင်းလေး — wave bow | 55 ရွှေ |
| ရှင်အရဟံ | ဓမ္မတောင်ဝှေး — dhamma staff | 60 ရွှေ |
| ပုပ္ပားမယ်တော် | စကားဝါစက်ဝန်း — champak chakram | 65 ရွှေ |
| ကိုးမြို့ရှင် | မြင်းဖြူဓား — white-steed sabre | 75 ရွှေ |

Each hero has a Burmese biography, a unique skill, and upgradeable HP/armor/energy/power
(5 levels each, purchased with gold in the Hub).

### Progression & saves

The Hub stores a **localStorage profile** (`bagan_warriors_save_v1`): gold, unlocked heroes,
per-hero upgrade levels, and whether the story intro has been seen. Gold earned in a run is added
when picked up, so progress survives reloads.

### Story intro

A 3-page Burmese story prologue explains the fictional dark sorcerer, the five enemy types, the
three inner flaws, and the Golden Rain promise. It plays on first launch and can be replayed from
the Title or Hub.

## Architecture

A strict **finite state machine** (`src/game/fsm.ts`) governs
`Title → Story → Hub → Dialogue → DungeonRoom → Victory / GameOver`.
Transitions not in the allowed table are rejected, and the controller stops any other active scene
so only one gameplay/overlay loop ever runs. Scene `shutdown` handlers reset keys/listeners and
movement/attack flags; room integrity is tracked through explicit enemy lifecycle hooks.

```
src/
  main.ts                 Phaser boot, font await, scene registration
  style.css               full-viewport letterboxed canvas
  game/
    types.ts              shared types (heroes, weapons, rooms, saves…)
    fsm.ts                strict scene FSM + single-active-scene enforcement
    rng.ts                seeded RNG
    runState.ts           run state, settings, gold, blessings, run resets
    saveData.ts           localStorage profile, unlocks, upgrades
    heroes.ts             12 heroes + bios + skills + stats
    weapons.ts            36 weapons, rarities, chest pool
    enemies.ts            5 enemies + chapter pools
    bosses.ts             3 inner-flaw bosses + dialogue
    backdrops.ts          6 Bagan backdrops
    rooms.ts              procedural room layouts
    blessings.ts          8 run-long blessings
    roomModals.ts         blessing + pause/help overlays
    combatEntities.ts     enemy/boss/pickup construction, HP bars
    pixelArt.ts           canvas pixel-art helpers
    spriteArt.ts          hero/enemy/boss/pickup sprites
    tileArt.ts            floors, walls, props, pagodas, Buddhas
    weaponArt.ts          weapon icons + projectile sprites
    textures.ts           texture generation entry point
    audio.ts              procedural WebAudio SFX
    ui.ts                 Burmese text, buttons, HUD bars
  scenes/
    TitleScene.ts  StoryScene.ts  HubScene.ts  DialogueScene.ts
    DungeonRoomScene.ts  VictoryScene.ts  GameOverScene.ts
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc --noEmit + production build → dist/
npm run preview    # preview the production build
```

## Deploy free (GitHub + Vercel)

1. Push this repo to a **free GitHub** repository.
2. On **Vercel** (free Hobby plan): **Add New… → Project**, import the GitHub repo.
3. Framework preset: **Vite**. Build command `npm run build`. Output directory `dist`.
   (`vercel.json` already sets these plus SPA rewrites.)
4. **Deploy.** Vercel serves the static build; the Noto Sans Myanmar font loads from Google Fonts
   at runtime. No secrets, no backend, no paid services.

### Or Vercel CLI (free)

```bash
npm i -g vercel
vercel login
vercel          # preview deploy
vercel --prod   # production
```

## Assets & audio

**No paid assets.** All pixel art, tiles, UI icons, weapons, pagodas, Buddha statues, and effects
are generated at runtime with Canvas/Phaser `Graphics`. Sound effects are synthesized with the
Web Audio API. The only external resource is the free **Noto Sans Myanmar** Google Font.
# warriorsofbagan.github.io
# warriorsofbagan.github.io
# warriorsofbagan.github.io
# warriorsofbagan.github.io
# warriorsofbagan.github.io
