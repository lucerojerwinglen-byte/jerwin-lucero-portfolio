import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Cleanup and fixing (after round 2): leftovers the review rounds found.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const exists = (p: string) => existsSync(join(root, p));

/* ------------------------------------------------------------ dead code */

test("used-in.ts is gone: nothing imports it since the homepage Stack lost its 'used in' links", () => {
  assert.ok(!exists("src/lib/home/used-in.ts"), "src/lib/home/used-in.ts still exists");
  assert.doesNotMatch(read("src/content/data/skills.ts"), /powers the homepage Stack/, "skills.ts comment still claims the homepage uses usedIn");
});

test("packages only the removed blog and résumé used are uninstalled (follow-up)", () => {
  const pkg = JSON.parse(read("package.json"));
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of ["gray-matter", "next-mdx-remote", "@tailwindcss/typography"]) assert.ok(!(name in all), `${name} is still installed`);
});

/* ------------------------------------------------------------ old links */

test("/consulting (renamed in round 1) redirects to /services; /shop stays deleted", async () => {
  const { default: config } = await import("../../../next.config");
  const rules = (await config.redirects?.()) ?? [];
  const consulting = rules.find((r) => r.source === "/consulting");
  assert.ok(consulting, "no redirect for /consulting");
  assert.equal(consulting.destination, "/services");
  assert.equal(consulting.permanent, true, "a renamed page is a permanent (308) move");
  assert.ok(!rules.some((r) => r.source === "/shop"), "/shop was deleted, not moved: it must not redirect");
});

/* ------------------------------------------------------------ Poke limit (ADR 0013) */

test("the visitor id is a 64-character hash of IP + Manila hour, never the IP itself", async () => {
  const { visitorId, clientIp } = await import("@/lib/shell/poke-visitor");
  const at = new Date("2026-11-28T03:15:00Z"); // 11:15 in Manila
  const id = visitorId("203.0.113.7", at);
  assert.match(id, /^[0-9a-f]{64}$/);
  assert.ok(!id.includes("203"), "the id leaks the IP");
  assert.equal(visitorId("203.0.113.7", new Date("2026-11-28T03:59:00Z")), id, "same visitor, same hour → same id");
  assert.notEqual(visitorId("203.0.113.7", new Date("2026-11-28T04:00:00Z")), id, "a new hour gets a new id");
  assert.notEqual(visitorId("203.0.113.8", at), id, "another visitor gets another id");

  assert.equal(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })), "203.0.113.7");
  assert.equal(clientIp(new Headers({ "x-real-ip": "198.51.100.2" })), "198.51.100.2");
  assert.equal(clientIp(new Headers()), "unknown", "no IP header: everyone unknown shares one bucket");
});

test("after a batch, the button shows the truth: the server's total, or its own count minus a lost batch", async () => {
  const { shownAfterBatch } = await import("@/lib/shell/poke");
  // On screen 110: 100 from the server, 10 just sent; 2 more clicked while the batch was in flight.
  assert.equal(shownAfterBatch({ shown: 112, sent: 10, pending: 2, result: { kind: "ok", count: 110 } }), 112);
  assert.equal(shownAfterBatch({ shown: 112, sent: 10, pending: 2, result: { kind: "limited", count: 103 } }), 105, "limited: only the server's total counts");
  assert.equal(shownAfterBatch({ shown: 112, sent: 10, pending: 2, result: { kind: "failed" } }), 102, "failed: the lost batch comes off the screen");
});

test("Poke writes go through the server's secret key, and failures are reported, not swallowed", () => {
  const route = read("src/app/api/poke/route.ts");
  assert.match(route, /supabaseServer/, "POST must use the server-only (secret key) client");
  assert.match(route, /add_pokes", \{ n, visitor/);
  assert.match(route, /status: 429/);
  const server = read("src/lib/supabase-server.ts");
  assert.match(server, /process\.env\.SUPABASE_SECRET_KEY/);
  assert.doesNotMatch(server, /NEXT_PUBLIC_SUPABASE_SECRET/, "the secret key must never be NEXT_PUBLIC_");
  assert.match(read(".env.example"), /^SUPABASE_SECRET_KEY=/m);
  const button = read("src/components/shell/Poke.tsx");
  assert.doesNotMatch(button, /\.catch\(\(\) => \{\}\)/, "a failed save is still swallowed");
  assert.match(button, /shownAfterBatch\(/);
});

/* ------------------------------------------------------------ link-preview image */

test("the link preview is Mayon at night (Jerwin's pick A): a fixed 1200x630 PNG, not the résumé sheet", async () => {
  const png = readFileSync(join(root, "src/app/opengraph-image.png"));
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], "link previews are 1200x630");
  assert.ok(png.length < 1_000_000, `keep it light for chat apps (${png.length} bytes)`);
  const { site } = await import("@/content/data/site");
  const alt = read("src/app/opengraph-image.alt.txt");
  assert.ok(alt.includes(site.name), "alt text should name him");
  assert.doesNotMatch(alt, /résumé/i);
  assert.ok(!exists("src/app/opengraph-image.tsx"), "the résumé-sheet image code is still there");
  assert.ok(!exists("src/components/og"), "RoleLine only served the old image");
  // Wording comes from site.ts, so a new role means: edit site.ts, rerun the script.
  assert.match(read("scripts/og-image.ts"), /import \{ site \} from/);
});

/* ------------------------------------------------------------ unused CSS */

/** Matches `c` as a whole class-like word: no letter, digit, _ or - on either side. */
const wordRe = (c: string) => new RegExp(String.raw`(^|[^\w-])${c}($|[^\w-])`);

test("wordRe needs a whole word: 'card' is not in 'postcards' (review finding)", () => {
  assert.ok(!wordRe("card").test("postcards"));
  assert.ok(!wordRe("card").test("card-x"));
  assert.ok(wordRe("card").test('className="card big"'));
});

/** Every class a stylesheet's selectors name (values, url()s and comments are skipped). */
function selectorClasses(css: string): string[] {
  // Strings before url(): a quoted url() can hold another url(), and cutting at its ")" left a stray quote.
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"[^"]*"|'[^']*'/g, '""').replace(/url\([^)]*\)/g, "");
  const names = new Set<string>();
  for (const m of bare.matchAll(/(?<=^|[{};])\s*([^{};@\s][^{};]*)\{/g))
    for (const c of m[1].matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)) names.add(c[1]);
  return [...names];
}

test("selectorClasses reads selectors only", () => {
  assert.deepEqual(
    selectorClasses(`/* .old */ .a, .b:hover > .c { margin: 0.5em; background: url(/x.webp) }
      @media (max-width: 900px) { .d { font: 1.2em "Geist.Mono" } }`).sort(),
    ["a", "b", "c", "d"],
  );
});

test("selectorClasses survives a url() inside a quoted url(), like the grain image (follow-up bug)", () => {
  const css = `:root { --g: url("data:image/svg+xml,<rect filter='url(%23n)' opacity='.05'/>"); }
    .after { color: red } .last:hover { content: "" }`;
  assert.deepEqual(selectorClasses(css).sort(), ["after", "last"]);
});

test("the scanner sees the whole of shell.css, not just its top", () => {
  const css = read("src/styles/shell.css");
  const found = new Set(selectorClasses(css));
  const all = new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/^\s*\.([a-zA-Z_][\w-]*)[^{;]*\{/gm)].map((m) => m[1]));
  const missed = [...all].filter((c) => !found.has(c));
  assert.deepEqual(missed, [], "classes that start a rule but the scanner never saw");
});

/** Classes the code builds from a variable, so no source line spells them out. */
const BUILT = [
  "cc-front", "cc-left", "cc-right", "cc-back", // ProjectCarousel: `cc-${pos}`
  "cc-live", "cc-building", "cc-coming-soon", // ProjectCarousel: `cc-${status}` from projectStatus()
];

test("every class in the stylesheets is used somewhere in the code (no dead CSS)", () => {
  const code = (function walk(dir: string): string[] {
    return readdirSync(join(root, dir)).flatMap((n) => {
      const p = `${dir}/${n}`;
      if (statSync(join(root, p)).isDirectory()) return walk(p);
      return /\.(tsx?|mdx?)$/.test(n) && !n.endsWith(".test.ts") ? [read(p)] : [];
    });
  })("src").join("\n");
  for (const file of ["src/styles/shell.css", "src/styles/document.css"]) {
    if (!exists(file)) continue;
    const dead = selectorClasses(read(file)).filter((c) => !BUILT.includes(c) && !wordRe(c).test(code));
    assert.deepEqual(dead, [], `${file} styles classes nothing uses`);
  }
});

test("Poke without a working server (503) drops to counting locally and keeps the batch (review finding, ADR 0013)", async () => {
  const { shownAfterBatch } = await import("@/lib/shell/poke");
  // 7 pokes saved in this browser before; 10 sent, 2 clicked meanwhile → the visitor's own 19.
  assert.equal(shownAfterBatch({ shown: 112, sent: 10, pending: 2, result: { kind: "unavailable", local: 7 } }), 19);
  assert.match(read("src/components/shell/Poke.tsx"), /r\.status === 503/, "a 503 must switch the button to local mode");
});
