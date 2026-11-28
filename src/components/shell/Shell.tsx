import { Overlays } from "@/components/home/Overlays";
import { ClickBurst } from "./ClickBurst";
import { MayonSky } from "./MayonSky";
import { ContactPopover } from "./ContactPopover";
import { PageDither } from "./PageDither";
import { Sidebar } from "./Sidebar";

/**
 * Every page of the site, blog posts included: the background art, the floating
 * sidebar, and one centred reading column. Rendered once by `src/app/(shell)/layout.tsx`,
 * so it survives page changes; the dissolve plays on the first load only (ADR 0012).
 */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell-page">
      <PageDither />
      <MayonSky />
      <ClickBurst />
      <div className="shell">
        <Sidebar />
        <main className="main" id="top">
          <div className="column">{children}</div>
        </main>
      </div>
      <ContactPopover />
      <Overlays />
    </div>
  );
}
