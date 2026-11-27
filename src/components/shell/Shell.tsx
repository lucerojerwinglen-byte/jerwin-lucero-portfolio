import { searchItems } from "@/lib/home/search-items";
import { Overlays } from "@/components/home/Overlays";
import { ClickBurst } from "./ClickBurst";
import { MayonSky } from "./MayonSky";
import { ContactPopover } from "./ContactPopover";
import { PageDither } from "./PageDither";
import { Sidebar } from "./Sidebar";

/**
 * Every page of the site outside `/resume`: the background art, the floating
 * sidebar, and one centred reading column.
 *
 * The résumé keeps its own paper frame (ADR 0004) so the printed PDF is untouched.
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
      <Overlays items={searchItems()} />
    </div>
  );
}
