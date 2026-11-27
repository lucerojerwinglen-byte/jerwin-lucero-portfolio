import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { soonPages } from "@/content/home/home";
import { Shell } from "@/components/shell/Shell";
import { Footer } from "@/components/shell/Sections";

// Sidebar pages that don't have content yet (ADR 0005). Only these slugs exist; anything
// else is a real 404, so this route can't swallow typos.
export const dynamicParams = false;
export const generateStaticParams = () => soonPages.map((p) => ({ soon: p.slug }));

type Props = { params: Promise<{ soon: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { soon } = await params;
  const page = soonPages.find((p) => p.slug === soon);
  return { title: page ? `${page.title} · coming soon` : "Not found", robots: { index: false } };
}

export default async function SoonPage({ params }: Props) {
  const { soon } = await params;
  const page = soonPages.find((p) => p.slug === soon);
  if (!page) notFound();
  return (
    <Shell>
      <div className="stack-v gap-16">
        <p className="label">Coming soon</p>
        <h1 className="page-title">{page.title}</h1>
        <p className="lead">Nothing here yet. It’s on the list.</p>
        <p>
          <Link className="back" href="/">
            <ArrowLeft size={14} aria-hidden="true" />
            Home
          </Link>
        </p>
      </div>
      <Footer />
    </Shell>
  );
}
