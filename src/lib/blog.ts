import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "src/content/blog");

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  /** Minutes to read at 200 words a minute, never less than 1. */
  minutes: number;
  /** A stub (`draft: true` in its frontmatter): listed on /blog, never headlined on the homepage. */
  draft?: boolean;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11-04" → "4 Nov 2026". Parsed by hand: `new Date()` would shift it by timezone. */
export function formatPostDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Reading time at 200 words a minute, rounded up, at least 1. */
export const readingMinutes = (text: string) => Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200));

export interface Post extends PostMeta {
  content: string;
}

export function getAllPosts(): PostMeta[] {
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));
  const posts = files.map((file) => {
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf-8");
    const { data, content } = matter(raw);
    return {
      minutes: readingMinutes(content),
      slug: file.replace(/\.mdx$/, ""),
      title: data.title as string,
      date: data.date as string,
      excerpt: data.excerpt as string,
      tags: (data.tags as string[]) ?? [],
      draft: data.draft === true,
    };
  });
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** The homepage's one featured post (round 3, ADR 0015): the newest that is not a draft. */
export const featuredPost = (posts: PostMeta[]) => posts.filter((p) => !p.draft).sort((a, b) => (a.date < b.date ? 1 : -1))[0];

export function getPostBySlug(slug: string): Post | null {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  return {
    slug,
    title: data.title as string,
    date: data.date as string,
    excerpt: data.excerpt as string,
    tags: (data.tags as string[]) ?? [],
    minutes: readingMinutes(content),
    content,
  };
}
