# AGENTS.md — ပုဂံ့စစ်သည် (Warriors of Bagan)

## Project Overview
- **Title:** ပုဂံ့စစ်သည် (*Warriors of Bagan*)
- **Genre:** 2D top-down roguelike action game inspired by *Soul Knight*
- **Stack:** Phaser 3 + Vite + TypeScript, deployed for free via GitHub + Vercel
- **Assets Policy:** Zero paid assets. Generate all sprites, tiles, icons, and portraits procedurally via HTML5 Canvas / Phaser `Graphics` textures.

## Core Narrative & World Rules
- **Disclaimer (Required on Title/Info):** Clearly state in Burmese and English that the dark sorcerer storyline is fictional, the heroes/Nats draw from Burmese folklore and traditions connected to Bagan, and **Bagan is a real ancient city in Myanmar**.
- **Structure:** 3 Chapters per run. Rooms randomly pick from **6 Bagan-inspired backdrops**:
  1. ပုဂံမြို့ရိုး (Bagan City Walls)
  2. ပုပ္ပားတောင်ခြေ (Mount Popa Foothills)
  3. ဧရာဝတီမြစ်ကမ်း (Ayeyarwady Riverbank)
  4. ပုဂံစေတီကွင်း (Bagan Plains & Pagodas)
  5. မှောင်မိုက်တော (Dark Forest)
  6. မှော်နက်နန်းတော်ပျက် (Ruined Dark Sanctuary)
- **Enemies:** ဘီလူး, တစ္ဆေ, သရဲ, ပြိတ္တာ, and ဝိဇ္ဇာ — each with distinct movement and telegraphed attacks.
- **Bosses ("Find Yourself"):** Manifestations of dark inner flaws / bad traits (e.g., pride, greed, wrath) with clear attack telegraphs and multi-phase transitions.
- **Ending:** Golden Rain (ရွှေမိုး) falls over Bagan as pagodas (စေတီပုထိုးများ) and Buddha statues (ဗုဒ္ဓရုပ်ပွားတော်များ) rise around the realm to protect it from any dark sorcerer.

## Language & Burmese Typography Rules
- All visible in-game menus, HUD labels, hero biographies, enemy/boss names, dialogues, and ending text must be written in **Myanmar (Burmese) Unicode**.
- Load `"Noto Sans Myanmar"` in `index.html`.
- Always set generous `lineHeight` and `padding` on Phaser `Text` objects so Burmese stacked characters, vowels, and medials never clip.

## Stability & Anti-Soft-Lock Rules
- **Finite State Machine:** Manage transitions strictly across `Title`, `Hub`, `DungeonRoom`, `Dialogue`, `Victory`, and `GameOver`. Never leave two active gameplay/overlay loops running at once.
- **Room & Wave Integrity:** When a room locks on entry, track enemy count via explicit group/ID lifecycle hooks—never rely on loose timers alone—so doors always unlock once all enemies in the room are defeated.
- **Input Safety:** Clean up event listeners and reset movement/dash/fire flags on scene or state transitions so keys or mouse buttons never get stuck.
- **Verification:** Always run `npm run build` after major changes and fix all TypeScript or bundler errors before finishing a task.

## Code Organization Guidelines
- Keep gameplay mechanics modular (`src/game/types.ts`, `src/game/heroes.ts`, `src/game/weapons.ts`, `src/game/enemies.ts`, `src/game/bosses.ts`, `src/game/backdrops.ts`, `src/game/scenes/`).
- Avoid giant single-file dumps; keep new mechanics isolated and well-typed.