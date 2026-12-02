import type { OfferingKind } from "./home";

/** Which dithered picture (`public/images/art/svc-*.png`, drawn by scripts/make-service-art.mjs) a service shows. */
export const svcArt = (kind: OfferingKind) => (kind === "auto" ? "data" : kind);
