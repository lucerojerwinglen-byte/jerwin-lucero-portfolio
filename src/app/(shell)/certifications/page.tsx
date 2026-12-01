import type { Metadata } from "next";
import { PageShell } from "@/components/shell/Pages";
import { CertificationGroups } from "@/components/shell/CertificationGroups";
import { credentials } from "@/content/data/credentials";
import { anthropicCerts } from "@/content/home/home";

export const metadata: Metadata = { title: "Certifications", description: "Certifications, seminars and workshops." };

const certs = anthropicCerts.length + credentials.filter((c) => c.kind === "certification").length;
const seminars = credentials.length - credentials.filter((c) => c.kind === "certification").length;

// 2026-12-01 (ADR 0019): his pick "Issuer groups", the homepage section at full length.
export default function CertificationsPage() {
  return (
    <PageShell title="Certifications" lede={`${certs} certifications and ${seminars} seminars and workshops.`}>
      <CertificationGroups />
    </PageShell>
  );
}
