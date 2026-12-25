import { Fragment, useEffect, useLayoutEffect, useState } from "react";
import { loadDetail, previewFor } from "../photoLoading.js";

export function PhotoViewer({ works, activeIndex, locale, modes, backLink }) {
  const [frame, setFrame] = useState(null);
  const [failedIndex, setFailedIndex] = useState(null);
  const isEnglish = locale === "en";
  const previous = works[(activeIndex + works.length - 1) % works.length];
  const next = works[(activeIndex + 1) % works.length];

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
      if (event.key === "Escape") window.location.hash = "exhibition";
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const work = event.key === "ArrowRight" ? next : previous;
        window.location.hash = `exhibition/${work.id}`;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, previous]);

  useLayoutEffect(() => {
    let cancelled = false;
    let detailShown = false;
    const work = works[activeIndex];
    const preview = previewFor(work, "high");
    const detail = loadDetail(work.src, "high");
    const previewWasReady = preview.decoded;
    const show = (image) => setFrame({ work, image });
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
      if (!cancelled && results.every(({ status }) => status === "rejected")) setFailedIndex(activeIndex);
    });
    void detailReady.catch(() => {}).then(() => {
      if (cancelled) return;
      for (const neighbor of [previous, next]) void previewFor(neighbor, "low").ready.catch(() => {});
    });

    return () => { cancelled = true; };
  }, [activeIndex, works, next, previous]);

  const work = frame?.work;
  const failed = failedIndex === activeIndex && work !== works[activeIndex];
  const caption = work ? (isEnglish ? work.captionEn : work.caption).split(/(?<=[，,])\s*/) : [];

  return (
    <article className="exhibition-viewer" aria-busy={work !== works[activeIndex] && !failed}>
      <div className="exhibition-note">
        {backLink}
        {work && (
          <>
            <p className="exhibition-caption" lang={isEnglish ? "en" : "zh-CN"}>
              {caption.map((line, index) => <Fragment key={index}>{index > 0 && <br />}{line}</Fragment>)}
            </p>
            <p className="exhibition-place">
              {isEnglish ? work.place : (work.placeZh ?? work.place)}
              <time dateTime={String(work.year)}>{work.year}</time>
            </p>
          </>
        )}
        {modes}
        {failed && <p className="exhibition-status" role="status">{isEnglish ? "This photo could not be loaded." : "这张照片暂时无法加载。"}</p>}
      </div>
      <figure className="exhibition-full-photo">
        {frame && (
          <img
            key={frame.work.id}
            className={frame.image.naturalHeight > frame.image.naturalWidth ? "exhibition-portrait" : undefined}
            src={frame.image.src}
            alt={isEnglish ? work.altEn : work.alt}
            width={frame.image.naturalWidth}
            height={frame.image.naturalHeight}
          />
        )}
        {!frame && !failed && <p className="exhibition-status" role="status">{isEnglish ? "Loading photo…" : "正在加载照片…"}</p>}
      </figure>
    </article>
  );
}
