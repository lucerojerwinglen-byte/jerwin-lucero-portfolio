"use client";

import { useEffect, useRef, useState } from "react";
import { inkAt, PIXEL_SIZES } from "@/lib/shell/dither-studio";

/**
 * Dither studio (ADR 0026): drop in a picture, get it back dithered like this site. Runs entirely
 * in the browser; nothing is uploaded. Same ordered 4x4 Bayer step as the rest of the shell
 * (`BAYER`, `inkAt`), minus the stray dots near-white areas used to get.
 */
const INK = "#1a1a1c";
const PAPER = "#e9e9e5";
const WIDTH = 320;

type View = "dithered" | "original";

export function DitherStudio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [block, setBlock] = useState(3);
  const [view, setView] = useState<View>("dithered");
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const out = canvas.current;
    if (!image || !out) return;
    const w = Math.min(image.width, WIDTH);
    const h = Math.round((image.height * w) / image.width);
    const g = out.getContext("2d")!;
    if (view === "original") {
      out.width = w;
      out.height = h;
      g.drawImage(image, 0, 0, w, h);
      return;
    }
    const small = document.createElement("canvas");
    small.width = Math.ceil(w / block);
    small.height = Math.ceil(h / block);
    const sg = small.getContext("2d")!;
    // White under the picture first: see-through pixels would otherwise read as black and invert the art.
    sg.fillStyle = "#fff";
    sg.fillRect(0, 0, small.width, small.height);
    sg.drawImage(image, 0, 0, small.width, small.height);
    const px = sg.getImageData(0, 0, small.width, small.height).data;
    out.width = small.width * block;
    out.height = small.height * block;
    g.fillStyle = PAPER;
    g.fillRect(0, 0, out.width, out.height);
    g.fillStyle = INK;
    for (let y = 0; y < small.height; y++)
      for (let x = 0; x < small.width; x++) {
        const i = (y * small.width + x) * 4;
        const dark = 1 - (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
        if (inkAt(dark, x, y)) g.fillRect(x * block, y * block, block, block);
      }
  }, [image, block, view]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("That file isn’t a picture. Try a PNG or JPG.");
    setError("");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImage(img);
      setView("dithered");
      URL.revokeObjectURL(url);
    };
    img.onerror = () => setError("I couldn’t read that picture. Try another one.");
    img.src = url;
  };

  const save = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = view === "original" ? "original.png" : "dithered.png";
      a.click();
      URL.revokeObjectURL(a.href);
    });
  };

  return (
    <div className="studio">
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {image ? (
        <div className="studio-frame">
          <canvas ref={canvas} className="studio-canvas" data-view={view} aria-label={view === "original" ? "Your picture" : "Your picture, dithered"} />
        </div>
      ) : (
        <button
          type="button"
          className={over ? "studio-drop is-over" : "studio-drop"}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            pick(e.dataTransfer.files[0]);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-5-5L5 21" />
          </svg>
          <span>
            <strong>Drop a picture</strong> or click to choose
          </span>
          <small>It never leaves your browser.</small>
        </button>
      )}
      {error && (
        <p className="studio-note" role="alert">
          {error}
        </p>
      )}
      {image && (
        <>
          <div className="studio-seg" role="group" aria-label="Show">
            {(["original", "dithered"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                {v === "original" ? "Original" : "Dithered"}
              </button>
            ))}
          </div>
          <div className="studio-row">
            <span id="studio-px">Pixel size</span>
            <div className="studio-seg" role="group" aria-labelledby="studio-px">
              {PIXEL_SIZES.map((b) => (
                <button key={b} type="button" aria-pressed={block === b} disabled={view === "original"} onClick={() => setBlock(b)}>
                  {b}
                </button>
              ))}
            </div>
          </div>
          <div className="studio-actions">
            <button type="button" className="studio-btn" onClick={() => input.current?.click()}>
              Change
            </button>
            <button type="button" className="studio-btn is-primary" onClick={save}>
              Save PNG
            </button>
          </div>
        </>
      )}
    </div>
  );
}
