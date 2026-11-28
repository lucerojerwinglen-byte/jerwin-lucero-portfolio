import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import type { Metadata } from "next";
import { formatPostDate, getAllPosts, getPostBySlug } from "@/lib/blog";
import { PageShell } from "@/components/shell/Pages";

// A blog post, inside the shared shell like every other page (cleanup: Jerwin picked "inside the
// site frame" over the old paper sheet). Back goes to the blog list, not home.

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  return (
    <PageShell
      title={post.title}
      meta={[formatPostDate(post.date), ...post.tags].join(" · ")}
      back={{ href: "/blog", label: "Blog" }}
    >
      <article className="post-prose">
        <MDXRemote source={post.content} />
      </article>
    </PageShell>
  );
}
