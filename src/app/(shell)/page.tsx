import { personJsonLd } from "@/lib/home/profile";
import {
  Blog,
  Certifications,
  Experience,
  Footer,
  GitHubGraph,
  Identity,
  LetsBuild,
  ProjectCarousel,
  Services,
  Stack,
  Work,
} from "@/components/shell/Sections";

// The homepage (round 3, ADR 0015; round 5, ADR 0017): who, what I build, the headline projects, then
// the proof (experience, more work, stack, certificates, writing, GitHub) and a way to start.
// Nothing here needs hand-updating to stay true: durations and counts are computed.
export const revalidate = 86400; // the GitHub graph refreshes daily

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // Person data (ADR 0007). `<` is escaped so no string can close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()).replace(/</g, "\\u003c") }}
      />
      {/* One block, so its children stagger in together. */}
      <section className="stack-v gap-56">
        <Identity />
        <Services />
      </section>
      <ProjectCarousel />
      <Experience />
      <Work />
      <Stack />
      <Certifications />
      <Blog />
      <GitHubGraph />
      <LetsBuild />
      <Footer />
    </>
  );
}
