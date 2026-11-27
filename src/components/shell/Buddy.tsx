/**
 * Jerwin's face as a round sticker: it floats in the sky banner, flies into the
 * highlighted project row, and sits on the Courses page. It took the place of a
 * drawn cartoon mascot on 2026-11-27, at Jerwin's request (ADR 0008). The motion
 * lives in shell.css (`.buddy …`).
 */
export function Buddy() {
  return (
    <span className="buddy" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 52px sticker */}
      <img src="/images/jerwin-face.webp" alt="" draggable={false} />
    </span>
  );
}
