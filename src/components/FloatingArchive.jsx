import { useEffect, useRef, useState } from "react";
import { buildPlaybackOrder } from "../photoOrder.js";

const SWITCH_INTERVAL = 100;

export function FloatingArchive({ works, onOpen, locale }) {
  const [initialPlaybackOrder] = useState(() => buildPlaybackOrder(works));
  const playbackOrder = useRef(initialPlaybackOrder);
  const playbackPosition = useRef(0);
  const [activeIndex, setActiveIndex] = useState(() => playbackOrder.current[0] ?? 0);
  const [loadedIndices, setLoadedIndices] = useState(() => new Set());
  const isReady = loadedIndices.size === works.length;
  const activeWork = works[activeIndex];
  const isEnglish = locale === "en";
  const archiveHint = isReady
    ? (isEnglish ? "CLICK THE IMAGE TO OPEN" : "点击照片查看大图")
    : (isEnglish ? "LOADING PHOTOGRAPHS" : "正在加载照片");

  useEffect(() => {
    if (!isReady || works.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      playbackPosition.current += 1;

      if (playbackPosition.current >= playbackOrder.current.length) {
        const previousIndex = playbackOrder.current.at(-1);
        playbackOrder.current = buildPlaybackOrder(works, previousIndex);
        playbackPosition.current = 0;
      }

      setActiveIndex(playbackOrder.current[playbackPosition.current]);
    }, SWITCH_INTERVAL);

    return () => window.clearInterval(interval);
  }, [isReady, works]);

  if (!activeWork) return null;

  const markLoaded = (index) => {
    setLoadedIndices((current) => {
      if (current.has(index)) return current;
      const next = new Set(current);
      next.add(index);
      return next;
    });
  };

  return (
    <section className="archive" id="works" aria-labelledby="archive-title">
      <div className="archive-label">
        <span>{isEnglish ? "SELECTED PHOTOGRAPHS" : "摄影精选"}</span>
      </div>
      <h2 className="sr-only" id="archive-title">{isEnglish ? "Photography" : "摄影作品"}</h2>
      <div className={`random-stage${isReady ? " is-ready" : ""}`}>
        <button
          className="random-work"
          type="button"
          disabled={!isReady}
          onClick={() => onOpen(activeIndex)}
          aria-label={isEnglish ? `Open work: ${activeWork.captionEn}` : `打开作品：${activeWork.caption}`}
        >
          {works.map((work, index) => (
            <span
              className={`random-image${index === activeIndex ? " is-active" : ""}`}
              aria-hidden={index !== activeIndex}
              key={work.src}
            >
              <img
                src={work.previewSrc ?? work.src}
                alt={index === activeIndex ? (isEnglish ? work.altEn : work.alt) : ""}
                loading="eager"
                decoding="sync"
                draggable="false"
                onLoad={() => markLoaded(index)}
              />
            </span>
          ))}
        </button>
        <p className="archive-hint" aria-hidden="true">
          {archiveHint}
        </p>
      </div>
    </section>
  );
}
