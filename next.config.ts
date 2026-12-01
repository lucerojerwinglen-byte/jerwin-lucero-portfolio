import type { NextConfig } from "next";

import { site } from "./src/content/data/site";

const nextConfig: NextConfig = {
  // The /resume page is retired (ADR 0011). Old links, e.g. on a sent CV, open the frozen PDF.
  // Temporary (307), not permanent: browsers cache a 308 forever, so the page could never return.
  redirects: async () => [
    {
      source: "/resume",
      destination: site.resumePdfPath,
      permanent: false,
    },
    // Consulting was renamed Services in round 1 (ADR 0010): a permanent (308) move, so old links
    // and search results land on the new page. /shop was deleted outright and stays a 404.
    {
      source: "/consulting",
      destination: "/services",
      permanent: true,
    },
    // Gear (six empty slots) and Collabs were removed in ADR 0021. Gear's old links go home,
    // temporarily, so the page can return with real gear; Collabs merged into Services for good.
    {
      source: "/gear",
      destination: "/",
      permanent: false,
    },
    {
      source: "/collabs",
      destination: "/services",
      permanent: true,
    },
    // The blog is off the site (ADR 0020). Old links land on the homepage; temporary (307), like
    // /resume, so /blog can come back one day without browsers remembering the move forever.
    {
      source: "/blog",
      destination: "/",
      permanent: false,
    },
    {
      source: "/blog/:slug*",
      destination: "/",
      permanent: false,
    },
  ],
};

export default nextConfig;
