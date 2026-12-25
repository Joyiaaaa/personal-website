import { useEffect, useRef, useState } from "react";
import { loadDetail, previewFor } from "../photoLoading.js";
import { buildPlaybackOrder } from "../photoOrder.js";

const SWITCH_INTERVAL = 100;
const PRELOAD_CONCURRENCY = 3;

export function FloatingArchive({ works, onOpen, paused, locale }) {
  const sectionRef = useRef(null);
  const playback = useRef(null);
  const press = useRef(null);
  const [isNearby, setIsNearby] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [readyCount, setReadyCount] = useState(0);
  const [frame, setFrame] = useState(null);
  const canPlay = readyCount >= 2;
  const isEnglish = locale === "en";
  const activeWork = frame && works[frame.index];

  useEffect(() => {
    const section = sectionRef.current;
    const nearObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIsNearby(true);
      nearObserver.disconnect();
    }, { rootMargin: "480px 0px" });
    const visibleObserver = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, { threshold: 0.1 });
    nearObserver.observe(section);
    visibleObserver.observe(section);
    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isNearby) return undefined;
    const order = buildPlaybackOrder(works);
    const ready = new Map();
    playback.current = { order, ready, position: 0, lastIndex: null };
    let cursor = 0;
    let cancelled = false;

    async function preload() {
      while (!cancelled && cursor < order.length) {
        const index = order[cursor++];
        const image = await previewFor(works[index], cursor <= PRELOAD_CONCURRENCY ? "auto" : "low").ready.catch(() => null);
        if (cancelled || !image) continue;
        ready.set(index, image);
        if (playback.current.lastIndex === null) {
          playback.current.lastIndex = index;
          setFrame({ index, image });
        }
        if (ready.size <= 2) setReadyCount(ready.size);
      }
    }

    for (let worker = 0; worker < Math.min(PRELOAD_CONCURRENCY, order.length); worker += 1) void preload();
    return () => { cancelled = true; };
  }, [isNearby, works]);

  useEffect(() => {
    if (!canPlay || !isVisible || paused || focused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let timer;
    const advance = () => {
      timer = window.setTimeout(advance, SWITCH_INTERVAL);
      if (document.hidden) return;
      const sequence = playback.current;
      for (let attempt = 0; attempt < works.length; attempt += 1) {
        if (sequence.position === sequence.order.length) {
          sequence.order = buildPlaybackOrder(works, sequence.lastIndex);
          sequence.position = 0;
        }
        const index = sequence.order[sequence.position++];
        const image = sequence.ready.get(index);
        if (!image || index === sequence.lastIndex) continue;
        sequence.lastIndex = index;
        setFrame({ index, image });
        break;
      }
    };
    timer = window.setTimeout(advance, SWITCH_INTERVAL);

    return () => window.clearTimeout(timer);
  }, [canPlay, isVisible, paused, focused, works]);

  const prepareActiveDetail = () => {
    if (activeWork) void loadDetail(activeWork.src, "low").ready.catch(() => {});
  };

  return (
    <section className="archive" id="works" aria-labelledby="archive-title" ref={sectionRef}>
      <div className="archive-label">
        <span>{isEnglish ? "SELECTED PHOTOGRAPHS" : "摄影精选"}</span>
      </div>
      <h2 className="sr-only" id="archive-title">{isEnglish ? "Photography" : "摄影作品"}</h2>
      <div className="random-stage">
        <button
          className="random-work"
          type="button"
          disabled={!activeWork}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            press.current = { index: frame.index, x: event.clientX, y: event.clientY };
            // Keep the release on the button if the next photo is a different shape.
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={() => { press.current = null; }}
          onFocus={(event) => {
            setFocused(event.currentTarget.matches(":focus-visible"));
            prepareActiveDetail();
          }}
          onBlur={() => setFocused(false)}
          onClick={(event) => {
            const start = press.current;
            press.current = null;
            if (!event.detail || !start) {
              onOpen(frame.index);
            } else if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 12) {
              onOpen(start.index);
            }
          }}
          aria-label={activeWork && (isEnglish ? `Open work: ${activeWork.captionEn}` : `打开作品：${activeWork.caption}`)}
        >
          {activeWork && (
            <img
              key={frame.index}
              className="random-image"
              src={frame.image.src}
              width={frame.image.naturalWidth}
              height={frame.image.naturalHeight}
              alt={isEnglish ? activeWork.altEn : activeWork.alt}
              draggable="false"
            />
          )}
        </button>
        <p className="archive-hint" role="status">
          {activeWork
            ? (isEnglish ? "CLICK THE IMAGE TO OPEN" : "点击照片查看大图")
            : (isEnglish ? "LOADING PHOTOGRAPHS" : "正在加载照片")}
        </p>
      </div>
    </section>
  );
}
