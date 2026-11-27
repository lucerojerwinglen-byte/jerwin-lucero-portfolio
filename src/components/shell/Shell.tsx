import { Overlays } from "@/components/home/Overlays";
import { ClickBurst } from "./ClickBurst";
import { MayonSky } from "./MayonSky";
import { ContactPopover } from "./ContactPopover";
import { Sidebar } from "./Sidebar";

/**
 * Every page of the site except blog posts: the background art, the floating
 * sidebar, and one centred reading column.
 */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell-page">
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
