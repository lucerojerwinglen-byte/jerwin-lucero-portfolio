# 0028 — Interface sounds

Status: active (amends 0008)

## Decision

Short sounds on hover and click, from the open-source **UI SFX** library
(github.com/romainsimon/uisfx; MIT code, CC0 audio). Jerwin chose two packs from a preview:

- **minimal** for the interface (`public/sounds/ui/`): hover, press, toggle-on/off, open, close,
  success, error. About 50 KB in all with the poke's three cues.
- **arcade** for the poke (`public/sounds/poke/`): hover (spider-sense) and drop (impact). The shot is `thwip.mp3`,
  a web-shooter sound synthesised for the site (filtered noise sweeping up plus a short chirp), so it has no
  licence and no Marvel sample. Its recipe: a script in the session that made it; regenerate or swap the file freely.

Rules:
- **No dependency.** `src/lib/shell/sound.ts` is a small helper around `new Audio()`.
- **On after the first click.** Browsers refuse audio before a click or key press; until then nothing
  plays. After it, sound is on.
- **A visible mute button** in the sidebar foot (speaker icon, `aria-pressed`). The choice is
  remembered in localStorage through `safeLocalStorage`.
- **Silent for reduced motion**, whether set in the system or in the site's Display panel.
- Hover ticks only on chosen things (nav links, buttons, rows, cards); at most one per 70 ms.
  `SoundEvents.tsx` listens on the document once, so pages need no sound code. The theme switch,
  contact opener/popover and form results have their own cues.

## Why

He wanted sounds with "better" quality than the first set (Kenney) and asked for a mute he can see.

## Cost

About 50 KB of audio, fetched on first use. The licence is recorded in `public/sounds/LICENSE.txt`.
