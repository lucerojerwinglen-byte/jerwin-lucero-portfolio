import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { PageShell } from "@/components/shell/Pages";

// Collabs (#26): an open invitation rather than a list, in Jerwin's approved words.
export const metadata: Metadata = {
  title: "Collabs",
  description: "Want to build, partner or collab? Send Jerwin a message.",
};

export default function CollabsPage() {
  return (
    <PageShell
      title="Your idea + my keyboard = something fun."
      lede="Want to build, partner or collab? Slide into my inbox and let’s make it happen."
    >
      <p>
        <button type="button" popoverTarget="contact" className="btn btn-dark">
          <Mail size={16} aria-hidden="true" />
          Send me a message
        </button>
      </p>
    </PageShell>
  );
}
