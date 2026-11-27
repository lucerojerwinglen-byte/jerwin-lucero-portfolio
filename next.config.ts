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
  ],
};

export default nextConfig;
