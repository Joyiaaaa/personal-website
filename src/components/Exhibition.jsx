import { useEffect, useLayoutEffect, useRef } from "react";
import { exhibitionWorks } from "../data.js";
import { previewSource } from "../photoLoading.js";
import { desktopScrollQuery } from "../useSectionScroll.js";
import { PhotoViewer } from "./PhotoViewer.jsx";
import "./exhibition.css";

function PhotoLink({ work, isEnglish, selected, eager, duplicate, photoRef }) {
  return (
    <a ref={photoRef} className="exhibition-thumb" href={`#exhibition/${work.id}`} tabIndex={duplicate ? -1 : undefined} aria-current={selected ? "true" : undefined} style={{ "--photo-ratio": (work.width || 4) / (work.height || 3) }}>
      <img
        src={previewSource(work)}
        srcSet={`${previewSource(work)} 1x, ${previewSource(work, "playback-hd")} 2x`}
        width={work.width}
        height={work.height}
        alt={isEnglish ? work.altEn : work.alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "low" : undefined}
        decoding="async"
      />
    </a>
  );
}

function ExhibitionModes({ isEnglish, isIndex, selected }) {
  return (
    <nav className="exhibition-modes" aria-label={isEnglish ? "Exhibition view" : "展览浏览方式"}>
      <a href={`#exhibition${selected ? `/${selected}` : ""}`} aria-current={!isIndex ? "true" : undefined}>{isEnglish ? "Gallery" : "展厅"}</a>
      <a href={`#exhibition/index${selected ? `/${selected}` : ""}`} aria-current={isIndex ? "true" : undefined}>{isEnglish ? "Index" : "图录"}</a>
    </nav>
  );
}

const railCopies = [-1, 0, 1];
const openingIndex = exhibitionWorks.findIndex(({ id }) => id === "december-05");
const indexCover = exhibitionWorks.find(({ id }) => id === "21-algarve-rocks");
const indexWorks = indexCover
  ? [indexCover, ...exhibitionWorks.filter((work) => work !== indexCover)]
  : exhibitionWorks;
const wrap = (value, length) => ((value % length) + length) % length;

function attachEdgeScroll(track, desktop) {
  const viewport = document.documentElement;
  const exhibition = track.closest(".exhibition--rail");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let speed = 0;
  let request = 0;
  let previousTime = 0;
  let remainder = 0;

  const stop = () => {
    cancelAnimationFrame(request);
    request = 0;
    remainder = 0;
  };

  const move = (now) => {
    const elapsed = Math.max(0, Math.min(now - previousTime, 32)) / 1000;
    previousTime = now;
    remainder += speed * elapsed;
    const pixels = Math.trunc(remainder);
    if (pixels) {
      track.scrollLeft += pixels;
      remainder -= pixels;
    }
    request = requestAnimationFrame(move);
  };

  const aim = (event) => {
    if (event.pointerType !== "mouse" || event.buttons || !desktop.matches || reducedMotion.matches) {
      stop();
      return;
    }
    const bounds = exhibition.getBoundingClientRect();
    if (bounds.top > 2 || bounds.bottom < viewport.clientHeight - 2) {
      stop();
      return;
    }
    const width = viewport.clientWidth;
    const x = event.clientX;
    const edgeDistance = Math.min(x, width - x);
    const strength = 1 - edgeDistance / (width / 3);
    if (strength <= 0) {
      stop();
      return;
    }

    speed = Math.sign(x - width / 2) * 580 * Math.min(strength, 1) ** 1.5;
    if (request) return;
    previousTime = performance.now();
    request = requestAnimationFrame(move);
  };

  const stopEvents = ["pointerdown", "pointercancel", "wheel", "blur", "scroll", "resize"];
  window.addEventListener("pointermove", aim, { passive: true });
  for (const event of stopEvents) window.addEventListener(event, stop, { passive: true });
  viewport.addEventListener("pointerleave", stop);
  desktop.addEventListener("change", stop);
  reducedMotion.addEventListener("change", stop);

  return () => {
    stop();
    window.removeEventListener("pointermove", aim);
    for (const event of stopEvents) window.removeEventListener(event, stop);
    viewport.removeEventListener("pointerleave", stop);
    desktop.removeEventListener("change", stop);
    reducedMotion.removeEventListener("change", stop);
  };
}

function ExhibitionRail({ isEnglish, visible }) {
  const trackRef = useRef(null);
  const stripRef = useRef(null);
  const openingPhotoRef = useRef(null);

  useLayoutEffect(() => {
    if (!visible) return undefined;
    const track = trackRef.current;
    const strip = stripRef.current;
    const desktop = window.matchMedia(desktopScrollQuery);
    const detachEdgeScroll = attachEdgeScroll(track, desktop);
    let length = 0;
    let width = 0;
    const centerOpeningPhoto = () => {
      const photo = openingPhotoRef.current?.getBoundingClientRect();
      const viewport = track.getBoundingClientRect();
      track.scrollLeft = photo
        ? track.scrollLeft + (photo.left - viewport.left) + (photo.width - width) / 2
        : length;
    };
    const measure = () => {
      const nextLength = strip.getBoundingClientRect().width;
      const nextWidth = track.clientWidth;
      if (!nextLength || !nextWidth || (nextLength === length && nextWidth === width)) return;
      length = nextLength;
      width = nextWidth;
      centerOpeningPhoto();
    };
    const keepInRange = () => {
      if (!length || !track.clientWidth) return;
      const position = track.scrollLeft;
      const offset = wrap(position, length);
      if (position < length * 0.5 || position > length * 2.5 - track.clientWidth) {
        track.scrollLeft = length + offset;
      }
    };
    const steerWheel = (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      if (desktop.matches && !event.shiftKey) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1;
      event.preventDefault();
      track.scrollLeft += event.deltaY * unit;
    };
    const resize = new ResizeObserver(measure);
    resize.observe(strip);
    resize.observe(track);
    // Recenter when the visitor scrolls back into the exhibition from another section.
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.9 && width) centerOpeningPhoto();
    }, { threshold: 0.9 });
    visibility.observe(track);
    track.addEventListener("scroll", keepInRange, { passive: true });
    track.addEventListener("wheel", steerWheel, { passive: false });
    measure();
    return () => {
      detachEdgeScroll();
      resize.disconnect();
      visibility.disconnect();
      track.removeEventListener("scroll", keepInRange);
      track.removeEventListener("wheel", steerWheel);
    };
  }, [visible]);

  return (
    <div className="exhibition-rail" hidden={!visible}>
      <div className="exhibition-track" ref={trackRef} tabIndex={0} aria-label={isEnglish ? "Exhibition photographs" : "展览照片"}>
        {railCopies.map((copy) => (
          <div key={copy} className="exhibition-strip" ref={copy === 0 ? stripRef : undefined} aria-hidden={copy !== 0 || undefined}>
            {exhibitionWorks.map((work, index) => (
              <PhotoLink key={work.id} work={work} isEnglish={isEnglish} duplicate={copy !== 0}
                photoRef={copy === 0 && index === openingIndex ? openingPhotoRef : undefined}
                eager={visible && copy === 0 && Math.abs(index - openingIndex) <= 1}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Exhibition({ page, returnId, locale }) {
  const isEnglish = locale === "en";
  const activeIndex = exhibitionWorks.findIndex(({ id }) => id === page);
  const isIndex = page === "index";
  const mode = isIndex ? "index" : activeIndex >= 0 ? "detail" : "rail";
  const selected = mode === "detail" ? page : returnId;
  const backRef = useRef(null);
  const indexRef = useRef(null);
  const modes = <ExhibitionModes isEnglish={isEnglish} isIndex={isIndex} selected={selected} />;
  const backLink = <a className="exhibition-back" href="#exhibition" ref={backRef}>{isEnglish ? "Back" : "返回"}</a>;

  useLayoutEffect(() => {
    if (mode === "rail") return;
    window.scrollTo({ top: 0, behavior: "instant" });
    backRef.current?.focus({ preventScroll: true });
  }, [mode]);

  useEffect(() => {
    if (!isIndex || !returnId) return;
    indexRef.current?.querySelector("[aria-current='true']")?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [isIndex, returnId]);

  return (
    <section className={`exhibition exhibition--${mode}`} id="exhibition" aria-label={isEnglish ? "Photo exhibition" : "摄影展览"}>
      {mode === "index" && backLink}
      <ExhibitionRail isEnglish={isEnglish} visible={mode === "rail"} />
      {mode === "index" && (
        <div className="exhibition-viewer exhibition-viewer--index">
          <aside className="exhibition-note">{modes}</aside>
          <div className="exhibition-index" ref={indexRef}>
            {indexWorks.map((work) => <PhotoLink key={work.id} work={work} isEnglish={isEnglish} selected={work.id === returnId} />)}
          </div>
        </div>
      )}
      {mode === "detail" && <PhotoViewer works={exhibitionWorks} activeIndex={activeIndex} locale={locale} modes={modes} backLink={backLink} />}
    </section>
  );
}
