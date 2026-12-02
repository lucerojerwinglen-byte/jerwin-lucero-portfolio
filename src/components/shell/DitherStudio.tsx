"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Dither studio (ADR 0026): drop in a picture, get it back dithered like this site. Runs entirely
 * in the browser; nothing is uploaded. Same ordered 4x4 Bayer step as the rest of the shell.
 */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const INK = "#1a1a1c";
const PAPER = "#e9e9e5";

export function DitherStudio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [block, setBlock] = useState(3);
  const [error, setError] = useState("");

  useEffect(() => {
    const out = canvas.current;
    if (!image || !out) return;
    const w = Math.min(image.width, 320);
    const h = Math.round((image.height * w) / image.width);
    const small = document.createElement("canvas");
    small.width = Math.ceil(w / block);
    small.height = Math.ceil(h / block);
    const sg = small.getContext("2d")!;
    sg.drawImage(image, 0, 0, small.width, small.height);
    const px = sg.getImageData(0, 0, small.width, small.height).data;
    out.width = small.width * block;
    out.height = small.height * block;
    const g = out.getContext("2d")!;
    g.fillStyle = PAPER;
    g.fillRect(0, 0, out.width, out.height);
    g.fillStyle = INK;
    for (let y = 0; y < small.height; y++)
      for (let x = 0; x < small.width; x++) {
        const i = (y * small.width + x) * 4;
        const dark = 1 - (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
        if (dark > (BAYER[y % 4][x % 4] + 0.5) / 16) g.fillRect(x * block, y * block, block, block);
      }
  }, [image, block]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("That file isn’t a picture. Try a PNG or JPG.");
    setError("");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImage(img);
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
      a.download = "dithered.png";
      a.click();
      URL.revokeObjectURL(a.href);
    });
  };

  return (
    <div className="studio">
      <div className="studio-bar">
        <label className="studio-file">
          <span>Choose a picture</span>
          <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
        <label className="studio-range">
          Block size
          <input type="range" min={2} max={8} value={block} onChange={(e) => setBlock(+e.target.value)} />
        </label>
        {image && (
          <button type="button" className="collapse-btn" onClick={save}>
            Save PNG
          </button>
        )}
      </div>
      {error && (
        <p className="studio-note" role="alert">
          {error}
        </p>
      )}
      <canvas ref={canvas} className="studio-canvas" hidden={!image} aria-label="Your picture, dithered" />
      <p className="studio-note">{image ? "Dithered with the same 4×4 Bayer pattern as this site." : "Try it: pick any picture. It never leaves your browser."}</p>
    </div>
  );
}
