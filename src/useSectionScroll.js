import { useLayoutEffect } from "react";

export const desktopScrollQuery = "(hover: hover) and (pointer: fine)";
const sectionIds = ["cover", "about", "works", "exhibition"];
const gesturePause = 180;
const wheelThreshold = 18;

export function useSectionScroll(enabled) {
  useLayoutEffect(() => {
    if (!enabled) return undefined;

    const root = document.documentElement;
    const desktop = window.matchMedia(desktopScrollQuery);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastWheel = -Infinity;
    let distance = 0;
    let handled = false;

    const syncMode = () => {
      root.classList.toggle("section-paging", desktop.matches);
      lastWheel = -Infinity;
    };

    const onWheel = (event) => {
      if (!desktop.matches || event.defaultPrevented || event.ctrlKey || event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      const now = performance.now();
      if (now - lastWheel > gesturePause) {
        distance = 0;
        handled = false;
      }
      lastWheel = now;

      if (handled) {
        event.preventDefault();
        return;
      }

      const sections = sectionIds.map((id) => document.getElementById(id));
      const rects = sections.map((section) => section.getBoundingClientRect());
      const current = Math.max(0, rects.findLastIndex(({ top }) => top <= 2));
      const currentRect = rects[current];
      const forward = event.deltaY > 0;

      // Let visitors read the rest of a section if it exceeds a short window.
      if (currentRect.height > window.innerHeight + 2 && (forward
        ? currentRect.bottom > window.innerHeight + 2
        : currentRect.top < -2)) return;

      const next = sections[current + (forward ? 1 : currentRect.top < -2 ? 0 : -1)];
      if (!next) return;

      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      distance += event.deltaY * unit;
      if (Math.abs(distance) < wheelThreshold) return;

      handled = true;
      next.scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "instant" : "smooth" });
    };

    syncMode();
    desktop.addEventListener("change", syncMode);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      root.classList.remove("section-paging");
      desktop.removeEventListener("change", syncMode);
      window.removeEventListener("wheel", onWheel);
    };
  }, [enabled]);
}
