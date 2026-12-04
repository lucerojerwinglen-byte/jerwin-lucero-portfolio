// Draws the site's dithered pictures (ADR 0024, 0025, 0026): Barato's cover, the About icons,
// the Links tiles and the Resources channel letters. Same technique as the rest of the site:
// draw a shape with soft alpha, then keep the pixels whose alpha beats a 4x4 Bayer threshold.
//
// Run:  node scripts/make-art.mjs      (needs Microsoft Edge; uses playwright-core, already installed)
// Writes into public/images/art/ and public/images/covers/. Committed outputs; re-run only to redraw.
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { siGithub, siFacebook, siInstagram, siX } from "simple-icons";

const BRANDS = { github: siGithub.path, facebook: siFacebook.path, instagram: siInstagram.path, x: siX.path };

mkdirSync("public/images/art", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
await page.setContent("<canvas></canvas>");

/** @returns {Promise<{name: string, dataUrl: string}[]>} */
const made = await page.evaluate((BRANDS) => {
  const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const shade = (g, y0, y1, a0 = 1, a1 = 0.5) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, `rgba(0,0,0,${a0})`);
    gr.addColorStop(1, `rgba(0,0,0,${a1})`);
    return gr;
  };
  const cut = (g, f) => {
    g.globalCompositeOperation = "destination-out";
    f();
    g.globalCompositeOperation = "source-over";
  };
  /** draw(g) paints in a W x H logical grid; output is scale x bigger. `bg`/`ink` null = transparent / black. */
  const dither = (draw, W, H, scale, ink, bg) => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    draw(g);
    const d = g.getImageData(0, 0, W, H).data;
    const o = document.createElement("canvas");
    o.width = W * scale;
    o.height = H * scale;
    const og = o.getContext("2d");
    if (bg) {
      og.fillStyle = bg;
      og.fillRect(0, 0, o.width, o.height);
    }
    og.fillStyle = ink;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] / 255 > (BY[y % 4][x % 4] + 0.5) / 16) og.fillRect(x * scale, y * scale, scale, scale);
    return o.toDataURL("image/png");
  };
  const out = [];
  const add = (name, url) => out.push({ name, dataUrl: url });

  // Barato's cover: a burger and a peso coin, light on dark like the other covers (600x360).
  add(
    "covers/barato",
    dither(
      (g) => {
        g.translate(4, 0);
        g.scale(3, 3);
        g.fillStyle = shade(g, 6, 22, 0.9, 0.5);
        g.beginPath();
        g.ellipse(26, 16, 15, 9, 0, Math.PI, 0);
        g.fill();
        g.fillStyle = "rgba(0,0,0,.95)";
        g.fillRect(10, 19, 32, 5);
        g.fillStyle = "rgba(0,0,0,.55)";
        for (let x = 10; x < 42; x += 4) {
          g.beginPath();
          g.arc(x + 2, 26, 2.6, 0, 3.2);
          g.fill();
        }
        g.fillStyle = shade(g, 28, 36, 0.8, 0.5);
        g.beginPath();
        g.roundRect(11, 29, 30, 7, 3);
        g.fill();
        g.fillStyle = shade(g, 10, 34, 0.9, 0.5);
        g.beginPath();
        g.arc(52, 22, 9, 0, 7);
        g.fill();
        cut(g, () => {
          g.font = "bold 11px sans-serif";
          g.textAlign = "center";
          g.fillText("₱", 52, 26);
        });
      },
      200,
      120,
      3,
      "#ececee",
      "#19191c",
    ),
  );

  // Lovewin and Tambi covers: used only as Links tiles (/projects shows their real app icons).
  const cover = (draw) => dither((g) => { g.translate(4, 0); g.scale(3, 3); draw(g); }, 200, 120, 3, "#ececee", "#19191c");
  add("covers/lovewin", cover((g) => {
    g.fillStyle = shade(g, 0, 26, 0.95, 0.5);
    for (const [x, y, r] of [[32, 15, 11], [26, 14, 6], [38, 14, 6], [32, 9, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    cut(g, () => { g.lineWidth = 1.4; g.strokeStyle = "#000"; g.beginPath(); g.arc(32, 15, 7, 0.5, 4.6); g.stroke(); g.beginPath(); g.arc(32, 15, 3.5, 3, 7.2); g.stroke(); });
    g.fillStyle = shade(g, 25, 40, 0.9, 0.7);
    g.fillRect(31, 26, 2, 12);
    g.beginPath(); g.ellipse(38, 32, 5, 2.5, -0.5, 0, 7); g.fill();
    g.beginPath(); g.ellipse(26, 30, 5, 2.5, 0.5, 0, 7); g.fill();
  }));
  add("covers/tambi", cover((g) => {
    g.fillStyle = shade(g, 8, 36, 0.9, 0.45);
    g.beginPath(); g.ellipse(26, 28, 14, 9, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(36, 14, 7, 0, 7); g.fill();
    g.fillStyle = "rgba(0,0,0,.95)";
    g.beginPath(); g.moveTo(42, 13); g.lineTo(49, 15); g.lineTo(42, 18); g.fill();
    cut(g, () => { g.beginPath(); g.arc(37, 12.5, 1.3, 0, 7); g.fill(); });
    g.fillStyle = shade(g, 20, 38, 0.95, 0.6);
    g.fillRect(44, 22, 13, 15);
    g.strokeStyle = "rgba(0,0,0,.95)"; g.lineWidth = 1.5; g.beginPath(); g.arc(50.5, 22, 3.5, Math.PI, 0); g.stroke();
  }));
  // Roundel: its icon's ring of eight slices, the top-right one popped out and solid (the aimed slice).
  add("covers/roundel", cover((g) => {
    const cx = 32, cy = 20, R = 15, r = 6, gap = 0.09;
    for (let k = 0; k < 8; k++) {
      const mid = -Math.PI / 2 + (k * Math.PI) / 4;
      const a0 = mid - Math.PI / 8 + gap, a1 = mid + Math.PI / 8 - gap;
      const pop = k === 1 ? 2.5 : 0;
      const x = cx + Math.cos(mid) * pop, y = cy + Math.sin(mid) * pop;
      g.fillStyle = k === 1 ? "rgba(0,0,0,1)" : shade(g, 4, 36, 0.8, 0.45);
      g.beginPath(); g.arc(x, y, R, a0, a1); g.arc(x, y, r, a1, a0, true); g.closePath(); g.fill();
    }
  }));

  // 24x24 pictures, black on transparent, 96px. Dark mode inverts them with CSS.
  const small = (name, draw) => add(`art/${name}`, dither((g) => draw(g), 24, 24, 4, "#111113", null));
  const brand = (p) => (g) => {
    g.fillStyle = shade(g, 0, 24, 1, 0.6);
    g.fill(new Path2D(p));
  };
  small("email", (g) => {
    g.fillStyle = shade(g, 4, 20, 1, 0.6);
    g.fillRect(2, 5, 20, 14);
    cut(g, () => {
      g.strokeStyle = "#000";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(2, 5.5);
      g.lineTo(12, 13);
      g.lineTo(22, 5.5);
      g.stroke();
    });
  });
  small("resume", (g) => {
    g.fillStyle = shade(g, 2, 22, 1, 0.6);
    g.beginPath();
    g.moveTo(5, 2);
    g.lineTo(15, 2);
    g.lineTo(19, 6);
    g.lineTo(19, 22);
    g.lineTo(5, 22);
    g.fill();
    cut(g, () => {
      g.fillRect(8, 10, 8, 1.6);
      g.fillRect(8, 14, 8, 1.6);
      g.fillRect(8, 18, 5, 1.6);
    });
  });
  for (const [k, p] of Object.entries(BRANDS)) small(k, brand(p));

  // About: Ask. Prove. Ship.
  small("ask", (g) => {
    g.fillStyle = shade(g, 0, 24, 1, 0.55);
    g.beginPath();
    g.arc(12, 10, 7, 0, 7);
    g.fill();
    cut(g, () => {
      g.font = "bold 13px sans-serif";
      g.textAlign = "center";
      g.fillText("?", 12, 15);
    });
    g.fillRect(10, 19, 4, 3);
  });
  small("prove", (g) => {
    g.fillStyle = shade(g, 0, 24, 1, 0.55);
    g.fillRect(3, 12, 4, 9);
    g.fillRect(10, 7, 4, 14);
    g.fillRect(17, 3, 4, 18);
  });
  small("ship", (g) => {
    g.fillStyle = shade(g, 0, 24, 1, 0.55);
    g.beginPath();
    g.moveTo(12, 2);
    g.lineTo(21, 8);
    g.lineTo(18, 21);
    g.lineTo(6, 21);
    g.lineTo(3, 8);
    g.fill();
    cut(g, () => {
      g.fillRect(11, 7, 2, 8);
      g.fillRect(11, 17, 2, 2);
    });
  });

  return out;
}, BRANDS);

for (const { name, dataUrl } of made) {
  const file = name.startsWith("covers/") ? `public/images/${name}.png` : `public/images/${name}.png`;
  writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log("wrote", file);
}
await browser.close();
