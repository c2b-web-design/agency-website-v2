"use client";

import { useEffect, useRef } from "react";
import HeroOpening, { showOpening2D } from "./hero-opening";

/**
 * ⛔ THE HERO ON THE HOME PAGE (19 December 2026, session 2; D-101; `live-work/structural-note-hero-on-the-site-19-december.md`;
 * Carl: *"app/page.tsx Authorised to use and create files. No need to consult the architect. Proceed and put it on the
 * page."*). The bench's stage (`hero-stage.ts`) and opening (`hero-opening.tsx`), ONE SOURCE with `/proto/hero`, with none
 * of the bench's tools.
 * - THE BOX (Decision 1): the page's FIRST WINDOW (`100 * var(--vh)`, absolute in the page's `relative` root from its top),
 *   the header drawn OVER it — the bench's own geometry (its 3D text was placed under an 81 px header), so HOME, the still
 *   and the 2D's registration are the bench's, unchanged. Carl, 19 December: *"there may be a problem with the gold logo if
 *   its over the arches. i would have to see it on the page. if it is, and theres a clash we can deal with it after."*
 * - THE HEAVY CODE LOADED SEPARATELY (Decision 7): this file and the opening are light (no three); the stage comes by a
 *   dynamic `import()` once mounted, so the page's own script (the header's menu, the corners) does not wait for it.
 * - SCROLLED AWAY it FREEZES, its clock stopped (Decision 3: the stage's `site`). NAVIGATED AWAY it is unmounted; every
 *   link to `/` is a full load, so a return starts from the opening (Decision 4). The BACK BUTTON's page cache would bring
 *   it back mid-story: a restored page RELOADS (`pageshow`, `persisted`).
 * - WHEN THE 3D CANNOT DRAW (Decision 5): the words come back in 2D (`showOpening2D`).
 * - Nothing on it takes the pointer, the wheel or the keys: the page scrolls over it as over any section.
 */
export default function HeroSite() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = box.current;
    if (!container) return;
    let gone = false;
    let dispose: (() => void) | null = null;
    // the back/forward cache: a page restored from it is the hero frozen mid-story — the story restarts from the opening
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onShow);
    import("./hero-stage")
      .then(({ createHeroStage }) => {
        if (gone) return;
        const stage = createHeroStage(container, {
          site: true,
          opening: "flow",
          startAway: false,
          stillOff: false,
          postMode: "on",
          trailsOff: false,
          resFixed: false,
          inspecting: false,
          devName: "__heroSite",
          label: "hero",
          hooks: { failed: showOpening2D },
        });
        dispose = () => stage.dispose();
      })
      .catch((e: unknown) => {
        container.dataset.heroError = String(e);
        console.error("[hero] the stage did not load", e);
        showOpening2D();
      });
    return () => {
      gone = true;
      window.removeEventListener("pageshow", onShow);
      dispose?.();
    };
  }, []);
  return (
    <>
      <div ref={box} data-hero-site="" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100*var(--vh))] overflow-hidden bg-[#050505]" />
      <HeroOpening variant="site" />
    </>
  );
}
