# 0031 — Round 4: socials, rolodex, More work poster, projects grid, stack plates, resources, footer

Status: active (amends 0008, 0016, 0017, 0019, 0023, 0024, 0026, 0030)

## Decision

From Jerwin's picks on 2026-12-02 (three clickable previews). The hero, the channels' layout and the
Two-rows footer idea were kept as shown.

1. **Socials under the photo**: one slim glass capsule with 16px icons and a single highlight that
   glides to the icon you point at or tab to; a line under it names the account
   (`SocialCapsule.tsx`). The labelled row at the bottom of home is unchanged.
2. **What I can build**: a rolodex (click, buttons, arrow keys or the wheel; nothing drifts). The
   wheel hands the page back at the first and last face, so it never traps a scroll. Seven new
   general dithered pictures (`scripts/make-service-art.mjs`); /services shows the same pictures.
3. **More work (home)**: a short list and one project at a time on a dark poster
   (`WorkPoster.tsx`), picture dissolving in through the Bayer grain.
4. **/projects**: a dense two-column grid, no filter; each card says its category under the title
   (App, Internal, Open source, Research, School). A filter stays an option if he asks.
5. **About**: profile, photos, Ask. Prove. Ship., path, facts.
6. **/stack**: "Tech STACK" (STACK highlighted) and six isometric plates (`StackLayers.tsx`):
   Interface, Server & data, AI, Quality, Tools, Languages. Plates drop in, lift on hover with the
   ones above stepping aside, tiles pop up; a readout beside the stack names the tool. Claude,
   ChatGPT and Gemini are in AI; one count (43) everywhere (`stack-layers.ts`).
7. **/resources**: Tools I use first, two slow rows of logo chips; two clean guide cards with small
   looping pictures; channels show their own profile photos (`public/images/channels/`).
8. **Sidebar foot**: Sound, Theme, Display and Studio as labelled tools in two rows, then the name
   with the Contact and GitHub icons. The **Dither studio** moved from /resources into a Studio
   pop-up there (`StudioPanel.tsx`, shared `useDismiss`).

## Why

He found the socials plain, the drifting carousel and the long More work and Projects pages tiring,
the Stack and Resources pages plain, and wanted the Dither studio on every page.

## Cost

`ServicesRail`, `PixelArt`, `StackChips`, `ProjectRow`, `FeatureSky` and `Buddy` are gone with their CSS.
The channel photos are third-party profile pictures, shown only to link to those channels.
