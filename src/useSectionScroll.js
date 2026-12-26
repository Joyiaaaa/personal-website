import { useLayoutEffect } from "react";

export const desktopScrollQuery = "(hover: hover) and (pointer: fine)";
const sectionIds = ["cover", "about", "works", "exhibition"];
const gesturePause = 135;
const wheelThreshold = 6;
const repeatDelay = 240;
const momentumPause = 400;

export function useSectionScroll(enabled) {
  useLayoutEffect(() => {
    if (!enabled) return undefined;

    const root = document.documentElement;
    const desktop = window.matchMedia(desktopScrollQuery);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastWheel = -Infinity;
    let lastTurn = -Infinity;
    let lastMagnitude = 0;
    let direction = 0;
    let distance = 0;
    let handled = false;

    const syncMode = () => {
      root.classList.toggle("section-paging", desktop.matches);
      lastWheel = -Infinity;
    };

    const onWheel = (event) => {
      if (!desktop.matches || event.defaultPrevented || event.ctrlKey || event.shiftKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest(".lightbox")) return;
      const vertical = Math.abs(event.deltaY);
      const horizontal = Math.abs(event.deltaX);
      const onExhibitionStrip = target?.closest(".exhibition-track");
      if (!vertical || vertical <= horizontal * (onExhibitionStrip ? 1 : 0.85)) return;

      const now = performance.now();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const magnitude = vertical * unit;
      const nextDirection = Math.sign(event.deltaY);
      const directionChanged = nextDirection !== direction;
      const gap = now - lastWheel;
      // A new swipe can interrupt the previous swipe's decaying momentum.
      const newImpulse = now - lastTurn >= repeatDelay
        && magnitude >= wheelThreshold && (directionChanged || lastMagnitude <= wheelThreshold / 2);
      const freshGesture = handled
        ? newImpulse || gap > momentumPause || (gap > gesturePause && (directionChanged || magnitude > lastMagnitude))
        : gap > gesturePause || directionChanged;
      if (freshGesture) {
        distance = 0;
        handled = false;
        direction = nextDirection;
      }
      lastWheel = now;
      lastMagnitude = magnitude;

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
      distance += magnitude;
      if (distance < wheelThreshold) return;

      handled = true;
      lastTurn = now;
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
