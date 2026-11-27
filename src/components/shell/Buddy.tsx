/**
 * Jerwin's face as a round sticker: it flies into the highlighted project row (the
 * banner and the Courses page that also had it are gone, ADR 0012). It took the place of a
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
