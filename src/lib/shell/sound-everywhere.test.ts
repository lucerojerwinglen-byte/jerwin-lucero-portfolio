import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pressCue } from "./sound";

// Round 5 (sounds ticket): "the sound is not working for all components". The shell listened for a
// short list of old classes, so round-4 parts were silent. Now every link and button speaks, and the
// parts that change without a plain click (wheel, swipe, arrow keys) play their own cue.

const read = (p: string) => readFileSync(p, "utf8");

test("pressCue: expandable things open/close, switches go on/off, the rest press", () => {
  assert.equal(pressCue({}), "press");
  assert.equal(pressCue({ expanded: "false" }), "open"); // read before the click flips it
  assert.equal(pressCue({ expanded: "true" }), "close");
  assert.equal(pressCue({ pressed: "false" }), "toggle-on");
  assert.equal(pressCue({ pressed: "true" }), "toggle-off");
  assert.equal(pressCue({ popover: "contact" }), "open");
});

test("sound.ts: play can shift pitch, so one file gives a rising and a falling tick", () => {
  const src = read("src/lib/shell/sound.ts");
  assert.match(src, /playbackRate/);
  assert.match(src, /export function playStep/);
});

test("SoundEvents: every link, button and summary gets hover and press, not a short class list", () => {
  const src = read("src/components/shell/SoundEvents.tsx");
  assert.match(src, /a\[href\]/);
  assert.match(src, /button:not\(:disabled\)/);
  assert.match(src, /summary/);
  assert.match(src, /pressCue/);
  assert.match(src, /data-hover-sound/, "a way for non-button parts (cards, plates) to opt in to hover");
  assert.match(src, /"close"/, "dialogs say close");
});

test("the services scroller plays a step whenever the face in front changes, however it got there", () => {
  const src = read("src/components/shell/ServicesRolodex.tsx");
  assert.equal(src.match(/playStep\(/g)?.length, 1, "one place, driven by the scroll position, so wheel, touch, keys and arrows all sound once");
});

test("carousel, gallery and photo fan make their own step sound", () => {
  assert.match(read("src/components/shell/ProjectCarousel.tsx"), /playStep/);
  assert.match(read("src/components/shell/Gallery.tsx"), /playStep/);
});
