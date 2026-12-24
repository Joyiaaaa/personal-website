import { useEffect } from "react";

export function Lightbox({ works, activeIndex, onClose, onStep, locale }) {
  const work = activeIndex === null ? null : works[activeIndex];
  const isEnglish = locale === "en";

  useEffect(() => {
    if (!work) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onStep(1);
      if (event.key === "ArrowLeft") onStep(-1);
    };
    document.body.classList.add("lightbox-open");
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("lightbox-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [work, onClose, onStep]);

  if (!work) return null;

  const place = isEnglish ? work.place : (work.placeZh ?? work.place);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={isEnglish ? "Expanded photograph" : "作品大图"} onClick={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <button className="lightbox-close" type="button" onClick={onClose} autoFocus>{isEnglish ? "CLOSE" : "关闭"}</button>
      <figure>
        <img src={work.src} alt={isEnglish ? work.altEn : work.alt} />
        <figcaption>
          <span>{String(activeIndex + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}</span>
          <small>{isEnglish ? work.chapterEn : work.chapter}</small>
          <p lang={isEnglish ? "en" : "zh-CN"}>{isEnglish ? work.captionEn : work.caption}</p>
          <small>{place}</small>
        </figcaption>
      </figure>
      <div className="lightbox-actions">
        <button type="button" onClick={() => onStep(-1)}>{isEnglish ? "PREVIOUS" : "上一张"}</button>
        <button type="button" onClick={() => onStep(1)}>{isEnglish ? "NEXT" : "下一张"}</button>
      </div>
    </div>
  );
}
