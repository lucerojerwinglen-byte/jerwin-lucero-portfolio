import { personJsonLd } from "@/lib/home/profile";
import { Shell } from "@/components/shell/Shell";
import { Faq } from "@/components/shell/Faq";
import {
  Certifications,
  Experience,
  Featured,
  Footer,
  GitHubGraph,
  Identity,
  Method,
  Metrics,
  SayHello,
  Stack,
  Work,
  Writing,
} from "@/components/shell/Sections";

// The homepage is a short front page (ADR 0008): who, proof, the one thing to look
// at, then teasers. The full lists live on /projects, /experience, /certifications
// and /blog.
export const revalidate = 86400; // the GitHub graph refreshes daily

export default function Home() {
  return (
    <Shell>
      <script
        type="application/ld+json"
        // Person data (ADR 0007). `<` is escaped so no string can close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()).replace(/</g, "\\u003c") }}
      />
      {/* One block, so its children stagger in together. */}
      <section className="stack-v gap-40">
        <Identity />
        <Metrics />
        <Featured />
      </section>
      <Experience />
      <Work />
      <Method />
      <Stack />
      <Certifications />
      <Writing />
      <GitHubGraph />
      <Faq />
      <SayHello />
      <Footer />
    </Shell>
  );
}
