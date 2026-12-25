import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadDetail, previewFor } from "../photoLoading.js";

export function Lightbox({ works, activeIndex, onClose, onStep, locale }) {
  const dialogRef = useRef(null);
  const [frame, setFrame] = useState(null);
  const [unavailableIndex, setUnavailableIndex] = useState(null);
  const isEnglish = locale === "en";

  useEffect(() => {
    const opener = document.activeElement;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        onStep(event.key === "ArrowRight" ? 1 : -1);
      }
    };
    document.body.classList.add("lightbox-open");
    dialogRef.current.focus({ preventScroll: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("lightbox-open");
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus({ preventScroll: true });
    };
  }, [onClose, onStep]);

  useLayoutEffect(() => {
    let cancelled = false;
    let detailShown = false;
    const work = works[activeIndex];
    const preview = previewFor(work, "high");
    const detail = loadDetail(work.src, "high");
    const previewWasReady = preview.decoded;
    const show = (image) => setFrame({ index: activeIndex, image });
    const showDetail = (image) => {
      if (cancelled || detailShown) return;
      detailShown = true;
      show(image);
    };

    if (detail.decoded) showDetail(detail.image);
    else if (previewWasReady) show(preview.image);

    const previewReady = preview.ready.then((image) => {
      if (!cancelled && !detailShown && !previewWasReady) show(image);
    });
    const detailReady = detail.ready.then(showDetail);
    Promise.allSettled([previewReady, detailReady]).then((results) => {
      if (!cancelled && results.every(({ status }) => status === "rejected")) setUnavailableIndex(activeIndex);
    });

    const neighbors = [-1, 1].map((step) => works[(activeIndex + step + works.length) % works.length]);
    for (const neighbor of neighbors) void previewFor(neighbor, "low").ready.catch(() => {});
    void detailReady.catch(() => {}).then(() => {
      if (cancelled) return;
      for (const neighbor of neighbors) void loadDetail(neighbor.src, "low").ready.catch(() => {});
    });

    return () => { cancelled = true; };
  }, [activeIndex, works]);

  const work = frame && works[frame.index];
  const photoRatio = frame ? frame.image.naturalWidth / frame.image.naturalHeight : 1;
  const orientation = photoRatio < 1 ? "portrait" : "landscape";
  const place = isEnglish ? work?.place : (work?.placeZh ?? work?.place);
  const unavailable = frame?.index !== activeIndex && unavailableIndex === activeIndex;

  return (
    <div ref={dialogRef} className="lightbox" role="dialog" aria-modal="true" aria-label={isEnglish ? "Expanded photograph" : "作品大图"} tabIndex={-1} onClick={(event) => {
      if (!event.target.closest("button")) onClose();
    }}>
      <div className="lightbox-content">
        {work && (
          <figure key={frame.index} className={photoRatio === 1 ? undefined : `lightbox-${orientation}`} style={{ "--photo-ratio": photoRatio }}>
            <img
              src={frame.image.src}
              alt={isEnglish ? work.altEn : work.alt}
              width={frame.image.naturalWidth}
              height={frame.image.naturalHeight}
            />
            <figcaption>
              <span>{String(frame.index + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}</span>
              <small>{isEnglish ? work.chapterEn : work.chapter}</small>
              <p lang={isEnglish ? "en" : "zh-CN"}>{isEnglish ? work.captionEn : work.caption}</p>
              <small>{place}</small>
            </figcaption>
          </figure>
        )}
        {(unavailable || !frame) && (
          <p className="lightbox-status" role="status">
            {unavailable
              ? (isEnglish ? "This photograph could not be loaded." : "这张照片暂时无法加载。")
              : (isEnglish ? "Loading photograph…" : "正在加载照片…")}
          </p>
        )}
      </div>
      <div className="lightbox-actions">
        <button type="button" onClick={() => onStep(-1)}>{isEnglish ? "PREVIOUS" : "上一张"}</button>
        <button type="button" onClick={() => onStep(1)}>{isEnglish ? "NEXT" : "下一张"}</button>
      </div>
    </div>
  );
}
