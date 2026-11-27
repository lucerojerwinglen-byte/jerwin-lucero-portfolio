import type { Metadata } from "next";
import { courses, reviews } from "@/content/home/pages";
import { PageShell } from "@/components/shell/Pages";
import { Courses, Reviews } from "@/components/shell/Pages2";
import { Buddy } from "@/components/shell/Buddy";

export const metadata: Metadata = { title: "Courses", robots: { index: courses.length > 0 } };

export default function CoursesPage() {
  return (
    <PageShell title="Courses">
      {/* Jerwin's face sits beside the heading, where the reference has its mascot. */}
      <div className="courses-head">
        <h2 className="label">Courses</h2>
        <span className="feature-host">
          <Buddy />
        </span>
      </div>
      <Courses items={courses} />
      <section className="stack-v gap-16">
        <h2 className="label">Reviews</h2>
        <Reviews items={reviews} />
      </section>
    </PageShell>
  );
}
