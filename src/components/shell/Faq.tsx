"use client";

import { useEffect } from "react";
import { faq } from "@/content/home/home";

/**
 * FAQ (ADR 0007): a native exclusive accordion (`<details name>` — one open at a
 * time, and the browser announces the state). Arriving at `#faq-…`, for instance
 * from the Ask palette, opens that answer.
 */
export function Faq() {
  useEffect(() => {
    const openFromHash = () => {
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el instanceof HTMLDetailsElement) el.open = true;
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  return (
    <section className="stack-v gap-16" role="region" aria-label="Frequently asked questions">
      <h2 className="label">Quick answers</h2>
      <div className="stack-v gap-8">
        {faq.map((f) => (
          <details className="expander" key={f.id} id={f.id} name="faq">
            <summary>{f.q}</summary>
            <p className="faq-answer">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
