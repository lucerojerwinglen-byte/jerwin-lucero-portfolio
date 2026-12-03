// Interface sounds (ADR 0028). No library: a few tiny MP3s and ~40 lines.
//
// Silent until the visitor's first click or key press (browsers refuse audio before that, and a
// page that makes noise unasked is rude), then on. The visitor's mute choice is remembered. Anyone
// with "reduce motion" on, in the system or in this site's own Display panel, hears nothing.

import { reducedMotion } from "./dither";
import { safeLocalStorage } from "@/lib/home/storage";

/** The minimal pack: the interface. The arcade pack: the Spider-Man poke. */
export type SoundSet = "ui" | "poke";
export type UiCue = "hover" | "press" | "toggle-on" | "toggle-off" | "open" | "close" | "success" | "error";
export type PokeCue = "hover" | "thwip" | "drop";

export const soundUrl = (set: SoundSet, cue: string) => `/sounds/${set}/${cue}.mp3`;

const KEY = "sound";
const MASTER = 0.5;

let armed = false;
let muted = false;
let ready = false;
const listeners = new Set<() => void>();
const bank = new Map<string, HTMLAudioElement>();
let lastHover = 0;

const emit = () => listeners.forEach((l) => l());

const quiet = () => reducedMotion() || document.documentElement.getAttribute("data-motion") === "reduce";

/** Reads the saved choice and waits for the first click. Safe to call many times. */
function init() {
  if (ready || typeof window === "undefined") return;
  ready = true;
  muted = safeLocalStorage()?.getItem(KEY) === "off";
  const arm = () => {
    armed = true;
    window.removeEventListener("pointerdown", arm, true);
    window.removeEventListener("keydown", arm, true);
    emit();
  };
  window.addEventListener("pointerdown", arm, true);
  window.addEventListener("keydown", arm, true);
  emit();
}

/** `rate` shifts pitch (1 = as recorded): one file can give a rising and a falling tick. */
export function play(set: SoundSet, cue: UiCue | PokeCue, volume = 0.4, rate = 1) {
  init();
  if (!armed || muted || quiet()) return;
  if (cue === "hover") {
    const now = performance.now();
    if (now - lastHover < 70) return; // sweeping across a list must not buzz
    lastHover = now;
  }
  const url = soundUrl(set, cue);
  let base = bank.get(url);
  if (!base) {
    base = new Audio(url);
    base.preload = "auto";
    bank.set(url, base);
  }
  // A clone, so a fast second click overlaps the first instead of cutting it off.
  const a = base.cloneNode() as HTMLAudioElement;
  a.volume = Math.min(1, volume * MASTER * 2);
  if (rate !== 1) {
    a.preservesPitch = false;
    a.playbackRate = rate;
  }
  a.play().catch(() => {});
}

/** A step through a set of things (roll, swipe, next photo): higher going forward, lower going back. */
export function playStep(dir: 1 | -1 = 1, volume = 0.35) {
  play("ui", "press", volume, dir > 0 ? 1.3 : 0.8);
}

/** Which cue a click on something should make, from its state *before* the click changes it. */
export function pressCue(a: { expanded?: string | null; pressed?: string | null; popover?: string | null }): UiCue {
  if (a.popover) return "open";
  if (a.expanded === "false") return "open";
  if (a.expanded === "true") return "close";
  if (a.pressed === "false") return "toggle-on";
  if (a.pressed === "true") return "toggle-off";
  return "press";
}

export const isMuted = () => {
  init();
  return muted;
};

export function setMuted(next: boolean) {
  init();
  if (next) play("ui", "toggle-off", 0.4); // heard once, then silence
  muted = next;
  try {
    safeLocalStorage()?.setItem(KEY, next ? "off" : "on");
  } catch {
    /* storage full or blocked: the choice lasts until the page closes */
  }
  if (!next) play("ui", "toggle-on", 0.4);
  emit();
}

export function subscribeSound(l: () => void) {
  init();
  listeners.add(l);
  return () => listeners.delete(l);
}
