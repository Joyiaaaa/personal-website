import { useCallback, useEffect, useState } from "react";
import { CursorTrail } from "./components/CursorTrail";
import { CoverDecorations } from "./components/CoverDecorations";
import { FloatingArchive } from "./components/FloatingArchive";
import { Lightbox } from "./components/Lightbox";
import { SiteHeader } from "./components/SiteHeader";
import { allWorks } from "./data";

export function App() {
  const [activeWork, setActiveWork] = useState(null);
  const [locale, setLocale] = useState("zh");
  const [showArchiveMessage, setShowArchiveMessage] = useState(false);
  const isEnglish = locale === "en";

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "zh-CN";
  }, [locale]);

  useEffect(() => {
    const items = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      }),
      { threshold: 0.12 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    const scrollToHash = () => {
      const target = document.getElementById(id);
      if (target) window.scrollTo({ top: target.offsetTop, behavior: "instant" });
    };
    const firstTimer = window.setTimeout(scrollToHash, 80);
    const layoutTimer = window.setTimeout(scrollToHash, 650);
    window.addEventListener("load", scrollToHash, { once: true });
    return () => {
      window.clearTimeout(firstTimer);
      window.clearTimeout(layoutTimer);
      window.removeEventListener("load", scrollToHash);
    };
  }, []);

  const closeLightbox = useCallback(() => setActiveWork(null), []);
  const stepLightbox = useCallback((step) => {
    setActiveWork((current) => (current + step + allWorks.length) % allWorks.length);
  }, []);

  return (
    <>
      <svg className="handwriting-filter" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="black-handwriting" colorInterpolationFilters="sRGB">
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.53 0 0 0 1.5" />
          </filter>
        </defs>
      </svg>
      <CursorTrail />
      <SiteHeader locale={locale} onToggleLocale={() => setLocale((current) => current === "zh" ? "en" : "zh")} />
      <main>
        <section className="cover" id="cover" aria-labelledby="cover-title">
          <div className="cover-visual" aria-hidden="true">
            <img className="cover-background" src="/photos/21-algarve-rocks.jpg" alt="" />
          </div>
          <CoverDecorations />
          <button
            className={`cover-copy${showArchiveMessage ? " is-message" : ""}`}
            type="button"
            aria-pressed={showArchiveMessage}
            aria-label={showArchiveMessage ? "Show name" : "Show welcome message"}
            onClick={() => setShowArchiveMessage((current) => !current)}
          >
            <span className="cover-identity">
              <h1 id="cover-title">YAN JIAYUE</h1>
              <span>PHOTOGRAPHY · VISUAL NOTES · 2026</span>
            </span>
            <span className="cover-message" aria-hidden={!showArchiveMessage}>
              <span>This is Jiayue&apos;s visual archive.</span>
              <span>Welcome, and enjoy.</span>
            </span>
          </button>
          <a className="cover-enter" href="#about">{isEnglish ? "SCROLL TO BEGIN" : "向下滑动"}</a>
        </section>

        <section className="about section-pad" id="about" aria-labelledby="about-title">
          <div className="about-layout">
            <figure className="about-photo reveal">
              <img src="/photos/yan-jiayue-portrait-v3.png" alt="严佳悦在湖边的生活照" />
            </figure>
            <div className="about-copy reveal">
              <h2 id="about-title" className="about-heading">
                <span className="sr-only">About Me</span>
                <span className="handwriting handwriting-about">
                  <img src="/assets/jiayue-handwriting.png" alt="" />
                </span>
              </h2>
              <p>{isEnglish
                ? "Hello, I'm Jiayue Yan. I graduated from Zhejiang Sci-Tech University with a degree in Visual Communication Design and am currently studying Multimedia Arts for Film and Video at the Accademia di Belle Arti di Brera in Milan. My work often begins with photography, graphic design, and moving image. I record small moments that are easy to miss in everyday life and gradually search for the form that suits them best."
                : "我叫严佳悦，本科毕业于浙江理工大学视觉传达设计专业，目前在米兰布雷拉美术学院攻读电影与视频多媒体艺术。我常从摄影、平面设计和影像出发，记录日常里那些容易被忽略的瞬间，也慢慢寻找最适合它们的表达方式。"}</p>
              <p>{isEnglish
                ? "I enjoy moving between different media and often find inspiration in travel, reading, music, and small details of daily life. For me, photography and film are ways of both recording and looking again at the world around me. I hope my work can hold on to real emotions and offer viewers something familiar to connect with. Outside my practice, I like visiting exhibitions, taking photographs, and collecting images and sounds along the way—many new ideas begin with these fragments."
                : "我喜欢在不同媒介之间来回尝试，也常从旅行、阅读、音乐和生活里的小事中寻找灵感。对我来说，摄影和影像既是记录，也是重新理解身边事物的方式。我希望作品里保留真实的情绪，让观看的人能从中找到一点熟悉或共鸣。创作之外，我喜欢逛展、拍照，也会随手收集路上的画面和声音——很多新的想法，都是从这些小片段开始的。"}</p>
              <div className="education-note" aria-label={isEnglish ? "Education" : "教育背景"}>
                <div className="education-row">
                  <span>{isEnglish ? "Undergraduate" : "本科"}</span>
                  <div>
                    <strong>{isEnglish ? "Zhejiang Sci-Tech University" : "浙江理工大学"}</strong>
                    <span>{isEnglish ? "Visual Communication Design · 2020—2024" : "视觉传达设计 · 2020—2024"}</span>
                  </div>
                </div>
                <div className="education-row">
                  <span>{isEnglish ? "Postgraduate" : "研究生在读"}</span>
                  <div>
                    <strong>{isEnglish ? "Accademia di Belle Arti di Brera" : "米兰布雷拉美术学院"}</strong>
                    <span>{isEnglish ? "Multimedia Arts for Film and Video · 2024—present" : "电影与视频多媒体艺术 · 2024—至今"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <FloatingArchive works={allWorks} onOpen={setActiveWork} locale={locale} />

      </main>

      <Lightbox works={allWorks} activeIndex={activeWork} onClose={closeLightbox} onStep={stepLightbox} locale={locale} />
    </>
  );
}
