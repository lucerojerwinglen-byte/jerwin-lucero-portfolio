import { Shell } from "@/components/shell/Shell";

/**
 * Every page, blog posts included, shares one shell (ADR 0012; posts joined in the cleanup). Because it lives in a layout,
 * a page change swaps only the column's content: the sidebar, the Mayon sky and the first-load
 * dissolve stay put, the way the Mar Wie Ang reference behaves.
 */
export default function ShellLayout({ children }: LayoutProps<"/">) {
  return <Shell>{children}</Shell>;
}
