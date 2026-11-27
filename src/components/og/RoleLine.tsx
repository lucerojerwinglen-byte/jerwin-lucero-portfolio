import { site } from "@/content/data/site";

/**
 * The role line under the name in the link-preview image (src/app/opengraph-image.tsx).
 * The paper has 816px for it. At 32px "QA · Data · AI — …" needed ~845px, so the bold part was squeezed
 * and "AI" ran into the "—" (ticket #24). "Full-stack · Data · AI" (round 2) is longer still: 891px at
 * 30px, so it is 26px now (about 770px). The bold part also never shrinks.
 */
export function RoleLine() {
  return (
    <div style={{ display: "flex", fontSize: 26, marginTop: 18, fontFamily: "sans-serif" }}>
      <b style={{ marginRight: 12, flexShrink: 0 }}>{site.focus}</b>
      <span>— {site.title}</span>
    </div>
  );
}
