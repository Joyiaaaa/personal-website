import { useEffect, useState } from "react";
import { Mail, Phone } from "iconoir-react";

const links = [
  ["cover", { zh: "首页", en: "HOME" }],
  ["about", { zh: "关于我", en: "ABOUT ME" }],
  ["works", { zh: "作品", en: "WORKS" }],
];

const contacts = {
  email: {
    label: "EMAIL",
    value: "yanjiayueyjy@126.com",
    href: "mailto:yanjiayueyjy@126.com",
  },
  phone: {
    label: "PHONE",
    value: "15250474876",
    href: "tel:15250474876",
  },
};

export function SiteHeader({ locale, onToggleLocale, translucentAtTop }) {
  const [compact, setCompact] = useState(false);
  const [openContact, setOpenContact] = useState(null);

  useEffect(() => {
    const update = () => setCompact(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`site-header${compact ? " is-compact" : ""}${!compact && translucentAtTop ? " is-over-cover" : ""}`}>
      <a className="brand" href="#cover" aria-label="Yan Jiayue · 返回封面">
        <img src="/assets/yan-jiayue-wordmark.png" alt="" width="224" height="110" draggable={false} />
      </a>
      <nav aria-label={locale === "en" ? "Main navigation" : "主导航"}>
        {links.map(([id, labels]) => (
          <a key={id} href={`#${id}`}>{labels[locale]}</a>
        ))}
      </nav>
      <div className="contact-actions" aria-label="联系方式">
        <button
          type="button"
          aria-label="显示邮箱"
          aria-expanded={openContact === "email"}
          onClick={() => setOpenContact((current) => current === "email" ? null : "email")}
        >
          <Mail aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="显示电话"
          aria-expanded={openContact === "phone"}
          onClick={() => setOpenContact((current) => current === "phone" ? null : "phone")}
        >
          <Phone aria-hidden="true" />
        </button>
        <button
          className="language-toggle"
          type="button"
          aria-label={locale === "zh" ? "Switch to English" : "切换为中文"}
          title={locale === "zh" ? "English" : "中文"}
          onClick={onToggleLocale}
        >
          <span className={locale === "zh" ? "is-active" : ""}>中文</span>
          <span className="language-divider" aria-hidden="true">｜</span>
          <span className={locale === "en" ? "is-active" : ""}>En</span>
        </button>
        {openContact && (
          <div className="contact-popover" role="status">
            <span>{contacts[openContact].label}</span>
            <a href={contacts[openContact].href}>{contacts[openContact].value}</a>
          </div>
        )}
      </div>
    </header>
  );
}
