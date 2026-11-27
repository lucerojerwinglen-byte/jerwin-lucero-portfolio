import type { Metadata } from "next";
import { products } from "@/content/home/pages";
import { PageShell } from "@/components/shell/Pages";
import { Products } from "@/components/shell/Pages2";

export const metadata: Metadata = { title: "Shop", robots: { index: products.length > 0 } };

export default function ShopPage() {
  return (
    <PageShell title="Shop">
      <Products items={products} />
    </PageShell>
  );
}
