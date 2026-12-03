// What Thwip! does when clicked (ADR 0042, replacing the web of ADR 0040): eight red ticks burst out
// of the red icon and ONE thing floats up from the button and fades: Jerwin's face, a Claude or
// Claude Code icon, one of his two apps, the web icon, or the word "THWIP!". Same idea as the poke
// on marwieang.com/services (one float per click, random drift and tilt); the code is ours.
// `pickFloat` and `tickAngles` are pure (tested); `burst` touches the page.

export const TICKS = 8;
/** How long a float lives; the CSS animation is the same length. */
export const FLOAT_MS = 900;

export interface Float {
  id: string;
  /** A picture under /public, or none for the web icon and the word. */
  src?: string;
}
export const FLOATS: readonly Float[] = [
  { id: "face", src: "/images/jerwin-face.webp" },
  { id: "claude", src: "/images/poke/claude.svg" },
  { id: "claude-code", src: "/images/poke/claude-code.svg" },
  { id: "tambi", src: "/images/poke/tambi.webp" },
  { id: "lovewin", src: "/images/poke/lovewin.webp" },
  { id: "web" },
  { id: "word" },
];

/** A random float, never the one shown last (so two clicks in a row never repeat). */
export function pickFloat(rand: () => number, last: string | null): Float {
  const pool = FLOATS.filter((f) => f.id !== last);
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}

/** Directions, in degrees, of the ticks: evenly spaced, turned a little so none points straight up. */
export function tickAngles(): number[] {
  return Array.from({ length: TICKS }, (_, i) => (i * 360) / TICKS + 22.5);
}

const WEB_SVG =
  '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M12 6.5l4.8 2.7v5.6L12 17.5l-4.8-2.7V9.2z"/></svg>';

let last: string | null = null;

function place(el: HTMLElement, x: number, y: number, ms: number) {
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.append(el);
  setTimeout(() => el.remove(), ms);
}

/** One click: ticks from the icon, one float from the top of the button. */
export function burst(button: HTMLElement) {
  const dot = button.querySelector<HTMLElement>(".poke-dot") ?? button;
  const d = dot.getBoundingClientRect();
  for (const a of tickAngles()) {
    const t = document.createElement("span");
    t.className = "poke-fx poke-tick";
    t.style.setProperty("--a", `${a}deg`);
    place(t, d.left + d.width / 2, d.top + d.height / 2, 520);
  }
  const f = pickFloat(Math.random, last);
  last = f.id;
  const b = button.getBoundingClientRect();
  const el = document.createElement("span");
  el.className = `poke-fx poke-float${f.id === "face" ? " poke-float-face" : ""}`;
  el.style.setProperty("--dx", `${Math.random() * 60 - 30}px`);
  el.style.setProperty("--r", `${Math.random() * 40 - 20}deg`);
  if (f.src) {
    const img = document.createElement("img");
    img.src = f.src;
    img.alt = "";
    img.width = 28;
    img.height = 28;
    el.append(img);
  } else if (f.id === "word") el.textContent = "THWIP!";
  else el.innerHTML = WEB_SVG;
  place(el, b.left + b.width / 2, b.top, FLOAT_MS + 50);
}
