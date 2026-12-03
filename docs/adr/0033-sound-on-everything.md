# 0033 — Sound on every link, button and roll

Status: active (amends 0028)

## Decision

`SoundEvents.tsx` no longer lists classes. Hover (mouse only) and press now apply to every
`a[href]`, enabled `button`, `summary` and `[role=button]`; non-button parts opt in to hover with
`data-hover-sound`. `pressCue()` (sound.ts) picks the cue from the state before the click: open/close
for `aria-expanded`, on/off for `aria-pressed`, else press. Dialogs say "close" when they close.

Parts that change without a plain click play their own step through `playStep(dir)`: the services
rolodex (wheel, click, keys, arrows), the project carousel (swipe, dots, keys) and the screenshot
gallery (swipe, buttons). `playStep` is the "press" file pitched up going forward and down going back
(`play(..., rate)`), so no new audio files. Elements that make their own sound carry `data-sound`
so the global listener does not double it; `data-sound="none"` silences hover and press.

## Why

Round 4 parts (rolodex, carousel, plates, photo fan) were silent because the old class list predated
them. Jerwin wants all of it to sound, like the About photos. A rule ("everything interactive") means
new parts are never silent again.

## Cost

More hover ticks, at the same low volume and the same 70 ms cap. Mute, reduced motion and
"after the first click" rules from 0028 are unchanged.
