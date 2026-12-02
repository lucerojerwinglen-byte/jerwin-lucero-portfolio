// Draws the seven "What I can build" pictures (ADR 0031): general dithered drawings (a phone, a
// browser, gears, bars, a spark, a play button, a team), same technique as the rest of the site's
// art: draw shapes with soft alpha, keep the pixels that beat a 4x4 Bayer threshold. Black on
// clear; the `.art` class inverts them in dark mode.
//
// Run:  node scripts/make-service-art.mjs      (needs Microsoft Edge; playwright-core is installed)
// Writes public/images/art/svc-*.png. Committed outputs; re-run only to redraw.
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("public/images/art", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
await page.setContent("<canvas></canvas>");

const made = await page.evaluate(() => {
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const S = 84;
  const SCALE = 3;
  const draw = (kind) => {
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d");
    g.fillStyle = g.strokeStyle = "#000";
    g.lineJoin = g.lineCap = "round";
    g.lineWidth = 2;
    const rr = (x, y, w, h, r, fill) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      if (fill) g.fill();
      else g.stroke();
    };
    const A = (a) => (g.globalAlpha = a);
    const sh = (y0, h, a0, a1) => {
      const gr = g.createLinearGradient(0, y0, 0, y0 + h);
      gr.addColorStop(0, `rgba(0,0,0,${a0})`);
      gr.addColorStop(1, `rgba(0,0,0,${a1})`);
      return gr;
    };
    if (kind === "app") {
      g.lineWidth = 2.4;
      rr(24, 6, 36, 72, 8);
      A(0.12);
      rr(27, 9, 30, 66, 6, 1);
      A(1);
      rr(37, 11, 10, 2.4, 1.2, 1);
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 3; j++) {
          A(j === 2 ? 0.5 : 1);
          rr(31 + i * 13, 21 + j * 14, 10, 10, 3, 1);
        }
      A(1);
      rr(34, 66, 16, 3, 1.5, 1);
    }
    if (kind === "web") {
      rr(8, 12, 68, 56, 6);
      g.beginPath();
      g.moveTo(8, 24);
      g.lineTo(76, 24);
      g.stroke();
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(15 + i * 7, 18, 1.6, 0, 7);
        g.fill();
      }
      A(0.5);
      rr(14, 29, 34, 22, 3, 1);
      A(1);
      for (let i = 0; i < 3; i++) rr(14, 56 + i * 4, [34, 26, 30][i], 2, 1, 1);
      rr(54, 29, 16, 22, 3, 1);
    }
    if (kind === "tool") {
      const gear = (cx, cy, r, t) => {
        g.beginPath();
        for (let i = 0; i < t * 2; i++) {
          const a = (i / (t * 2)) * 6.283;
          const rad = i % 2 ? r * 0.82 : r;
          g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        }
        g.closePath();
        g.fill();
        g.save();
        g.globalCompositeOperation = "destination-out";
        g.beginPath();
        g.arc(cx, cy, r * 0.38, 0, 7);
        g.fill();
        g.restore();
      };
      A(0.85);
      gear(32, 36, 22, 9);
      A(1);
      gear(62, 58, 14, 7);
      for (let i = 0; i < 3; i++) {
        A(0.5);
        rr(10, 66 + i * 5, 36, 2.5, 1, 1);
      }
      A(1);
    }
    if (kind === "data") {
      [18, 28, 22, 38, 48, 60].forEach((v, i) => {
        g.fillStyle = sh(70 - v, v, 0.95, 0.25);
        rr(10 + i * 12, 70 - v, 9, v, 2, 1);
      });
      g.fillStyle = "#000";
      g.beginPath();
      [[14, 46], [26, 36], [38, 40], [50, 24], [62, 16], [74, 8]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.lineWidth = 2.4;
      g.stroke();
      g.beginPath();
      g.arc(74, 8, 3.4, 0, 7);
      g.fill();
      g.beginPath();
      g.moveTo(8, 74);
      g.lineTo(80, 74);
      g.lineWidth = 1.6;
      g.stroke();
    }
    if (kind === "ai") {
      const star = (cx, cy, r) => {
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 - Math.PI / 2;
          const rad = i % 2 ? r * 0.28 : r;
          g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        }
        g.closePath();
        g.fill();
      };
      g.fillStyle = sh(6, 60, 1, 0.35);
      star(40, 42, 34);
      g.fillStyle = "#000";
      star(66, 16, 11);
      star(16, 68, 9);
      A(0.35);
      g.beginPath();
      g.arc(40, 42, 38, 0, 7);
      g.lineWidth = 1.4;
      g.stroke();
      A(1);
    }
    if (kind === "video") {
      rr(8, 16, 68, 46, 7);
      g.fillStyle = sh(18, 42, 0.55, 0.12);
      rr(11, 19, 62, 40, 5, 1);
      g.fillStyle = "#000";
      g.beginPath();
      g.moveTo(34, 28);
      g.lineTo(54, 40);
      g.lineTo(34, 52);
      g.closePath();
      g.fill();
      for (let i = 0; i < 7; i++) rr(10 + i * 10, 67, 6, 5, 1, 1);
    }
    if (kind === "team") {
      const p = (cx, s) => {
        g.fillStyle = sh(20, 50, 0.95, 0.4);
        g.beginPath();
        g.arc(cx, 30, 9 * s, 0, 7);
        g.fill();
        g.beginPath();
        g.ellipse(cx, 56, 15 * s, 13 * s, 0, Math.PI, 0);
        g.fill();
      };
      p(22, 0.9);
      p(62, 0.9);
      g.fillStyle = "#000";
      p(42, 1.1);
      A(0.7);
      g.beginPath();
      g.moveTo(8, 70);
      g.lineTo(76, 70);
      g.lineWidth = 2;
      g.stroke();
      A(1);
    }
    const d = g.getImageData(0, 0, S, S).data;
    const o = document.createElement("canvas");
    o.width = o.height = S * SCALE;
    const og = o.getContext("2d");
    og.fillStyle = "#000";
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] / 255 > (B[(y % 4) * 4 + (x % 4)] + 0.5) / 16) og.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
    return o.toDataURL("image/png");
  };
  return ["app", "web", "tool", "data", "ai", "video", "team"].map((k) => ({ name: `svc-${k}`, dataUrl: draw(k) }));
});

for (const { name, dataUrl } of made) {
  const file = `public/images/art/${name}.png`;
  writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log("wrote", file);
}
await browser.close();
