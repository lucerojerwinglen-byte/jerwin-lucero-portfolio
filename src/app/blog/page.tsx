import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";
import { PageShell } from "@/components/shell/Pages";
import { PostRow } from "@/components/shell/Sections";

export const metadata: Metadata = { title: "Writing", description: "Notes on what I build and what it taught me." };

export default function BlogIndexPage() {
  const posts = getAllPosts();
  return (
    <PageShell title="Writing" lede="Notes on what I build and what it taught me.">
      <section className="stack-v gap-16">
        <div className="section-head">
          <h2 className="label">Posts</h2>
          <span className="count">{String(posts.length).padStart(2, "0")}</span>
        </div>
        <div className="stack-v">
          {posts.map((post) => (
            <PostRow p={post} key={post.slug} />
          ))}
        </div>
      </section>
    </PageShell>
  );
}
