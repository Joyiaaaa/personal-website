export function GalleryChapter({ chapter, offset, onOpen }) {
  return (
    <section className="chapter" id={chapter.id} aria-labelledby={`${chapter.id}-title`}>
      <header className="chapter-heading reveal">
        <div className="chapter-number">{chapter.number}</div>
        <div>
          <p>{chapter.english}</p>
          <h2 id={`${chapter.id}-title`}>{chapter.title}</h2>
        </div>
        <p className="chapter-note">{chapter.note}</p>
      </header>

      <div className="works-grid">
        {chapter.works.map((work, index) => (
          <figure className={`work work-${index + 1} reveal`} key={work.src}>
            <button type="button" onClick={() => onOpen(offset + index)} aria-label={`查看大图：${work.caption}`}>
              <img src={work.src} alt={work.alt} loading="lazy" />
            </button>
            <figcaption>
              <span>{String(offset + index + 1).padStart(2, "0")}</span>
              <p>{work.caption}</p>
              <small>{work.place}</small>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
