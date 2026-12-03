import type { OfferingKind } from "@/content/home/home";
import { svcArt } from "@/content/home/svc-art";

/*
 * The Services page's list (ADR 0031): the homepage's seven services as cards, two per row, all at
 * once, each with its dithered picture. The picture loops when pointed at; no prices (he quotes per project).
 */

export function ServiceCards({ items }: { items: { kind: OfferingKind; title: string; body: string }[] }) {
  return (
    <div className="svc-grid">
      {items.map((s) => (
        <article className="svc-card" key={s.title}>
          <span className="svc-cover">
            {/* eslint-disable-next-line @next/next/no-img-element -- dithered art: must not be resampled */}
            <img className="svc-art art" data-kind={svcArt(s.kind)} src={`/images/art/svc-${svcArt(s.kind)}.png`} alt="" width={84} height={84} loading="lazy" />
          </span>
          <span className="svc-text">
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </span>
        </article>
      ))}
    </div>
  );
}
