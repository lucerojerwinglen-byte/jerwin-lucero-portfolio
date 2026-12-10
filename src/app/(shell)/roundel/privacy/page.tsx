import type { Metadata } from "next";
import { PageShell } from "@/components/shell/Pages";
import { roundelPrivacy as policy } from "@/content/data/roundel-privacy";

export const metadata: Metadata = {
  title: policy.title,
  description: "What Roundel reads, what it keeps, and what it never does.",
};

export default function RoundelPrivacyPage() {
  return (
    <PageShell title={policy.title} meta={`Last updated: ${policy.updated}`} lede={policy.intro} back={{ href: "/projects/roundel", label: "Roundel" }}>
      <div className="stack-v gap-16">
        {policy.sections.map((s) => (
          <section key={s.heading} className="stack-v gap-8">
            <h2 className="label">{s.heading}</h2>
            {s.text && <p className="lead">{s.text}</p>}
            {s.bullets && (
              <ul className="bullets">
                {s.bullets.map((b) => (
                  <li key={b.lead}>
                    <strong>{b.lead}</strong> {b.text}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </PageShell>
  );
}
