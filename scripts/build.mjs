import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import sharp from "sharp";
import QRCode from "qrcode";
import { copy } from "../site/content.mjs";
import {
  appId,
  appStoreLive,
  appStoreUrl,
  developer,
  email,
  origin,
  parentName,
  parentUrl,
  paths,
} from "../site/config.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const lastmod = (() => {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", "site", "scripts"], { cwd: root, encoding: "utf8" }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {}
  return new Date().toISOString().slice(0, 10);
})();
const pub = join(root, "public");
const fontRoot = join(root, "node_modules", "@fontsource");

const RANGES = {
  latin:
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  cyrillic: "U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
};

const FACE = [
  ["sofia-sans", "Sofia Sans", 700],
  ["manrope", "Manrope", 400],
  ["manrope", "Manrope", 600],
];

const SHOTS = {
  "iphone-home": ["iphone-home.png", 800],
  "iphone-player": ["iphone-player.png", 800],
  "iphone-library": ["iphone-library.png", 800],
  "iphone-account": ["iphone-account.png", 800],
  "iphone-search": ["iphone-search.png", 800],
  "ipad-home": ["ipad-home.png", 1400],
  "ipad-player": ["ipad-player.png", 1400],
  "ipad-account": ["ipad-account.png", 1400],
};

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function write(file, contents) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
}

function renderParts(parts) {
  return parts.map((part) => {
    if (part.code) return `<code>${esc(part.code)}</code>`;
    if (part.a) return `<a href="${esc(part.a)}">${esc(part.t)}</a>`;
    if (part.mail) return `<a href="mailto:${esc(email)}">${esc(email)}</a>`;
    return esc(part.t);
  }).join("");
}

function waveform() {
  const n = 96;
  const played = 0.22;
  let seed = 17;
  let rects = "";
  for (let i = 0; i < n; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const roll = seed / 2147483648;
    const env = 0.32 + 0.68 * Math.sin((i / (n - 1)) * Math.PI);
    const h = Math.round((0.22 + roll * 0.78) * env * 58);
    const x = i * 10;
    const y = 66 - h;
    const cls = i / n < played ? "on" : "off";
    rects += `<rect class="${cls}" x="${x}" y="${y}" width="7" height="${h}"/>`;
  }
  return `<div class="scale"><svg class="scale-svg" viewBox="0 0 960 72" preserveAspectRatio="none" aria-hidden="true">${rects}</svg><div class="playhead"></div></div>`;
}

function picture(img, alt, eager, sizes) {
  const loading = eager
    ? ` fetchpriority="high" decoding="async"`
    : ` loading="lazy" decoding="async"`;
  const sizesAttr = sizes ? ` sizes="${sizes}"` : "";
  return `<picture><source type="image/avif" srcset="${img.avif}"${sizesAttr}><source type="image/webp" srcset="${img.webp}"${sizesAttr}><img src="${img.png}" width="${img.w}" height="${img.h}" alt="${esc(alt)}"${loading}></picture>`;
}

const SIZES = {
  hero: "(max-width: 520px) 70vw, 320px",
  heroBack: "(max-width: 520px) 48vw, 240px",
  iphone: "(max-width: 600px) 62vw, 246px",
  ipad: "(max-width: 600px) 82vw, 470px",
};

function figure(img, shot, eager) {
  const kind = img.kind === "ipad" ? "ipad" : "iphone";
  return `<figure class="shot shot-${kind}"><div class="device device-${kind}"><div class="screen">${picture(img, shot.alt, eager, SIZES[kind])}</div></div><figcaption>${esc(shot.caption)}</figcaption></figure>`;
}

const FEATURE_ICONS = [
  // Source folder
  `<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.2l2 2H18.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z"/><path d="M12 10.5v5m-2.2-2.2L12 15.5l2.2-2.2"/>`,
  // Import from Files
  `<path d="M12 3v11m-4-4 4 4 4-4"/><path d="M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V15"/>`,
  // Open in HDM
  `<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l4 4-4 4M14 12H4"/>`,
  // Player
  `<circle cx="12" cy="12" r="9"/><path d="M10 8.8v6.4l5.2-3.2z"/>`,
  // Library
  `<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="18.5" cy="18" r="1.5"/>`,
  // Cover art
  `<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="9" cy="9" r="1.6"/><path d="m20.5 15.5-4.8-4.8L6 20.3"/>`,
  // Tidy titles
  `<path d="M5 7V5h14v2M12 5v14M9.5 19h5"/><path d="m16.5 14.5 1.3 1.3 2.7-2.8"/>`,
  // Share
  `<path d="M12 15V4m-3.5 3.5L12 4l3.5 3.5"/><path d="M7 10H5.5A1.5 1.5 0 0 0 4 11.5v7A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 18.5 10H17"/>`,
];

function featureIcon(index) {
  const body = FEATURE_ICONS[index % FEATURE_ICONS.length];
  return `<span class="ficon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg></span>`;
}

function heroIcon() {
  return `<picture><source type="image/avif" srcset="/brand/hero-icon.avif"><source type="image/webp" srcset="/brand/hero-icon.webp"><img class="hero-icon" src="/brand/hero-icon.png" width="160" height="160" alt="" decoding="async"></picture>`;
}

function badge(lang, size, withRequires) {
  const t = copy[lang];
  const soon = appStoreLive ? "" : `<p class="soon">${esc(t.soon)}</p>`;
  const requires = withRequires ? `<p class="requires">${esc(t.requires)}</p>` : "";
  return `<div class="action"><a class="store" href="${esc(appStoreUrl)}"><img src="/brand/app-store-${lang}.svg" width="${size[lang].w}" height="${size[lang].h}" alt="${esc(t.storeAlt)}"></a>${soon}${requires}</div>`;
}

const iconLinks = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="/favicon-16.png" type="image/png" sizes="16x16">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

function brandMark() {
  return `<picture><source type="image/avif" srcset="/brand/mark.avif"><source type="image/webp" srcset="/brand/mark.webp"><img src="/brand/mark.png" width="72" height="72" alt=""></picture>`;
}

function header(lang, page) {
  const t = copy[lang];
  return `<a class="skip" href="#content">${esc(t.skip)}</a>
<header class="chassis"><div class="wrap bar">
<a class="brand" href="${paths.home[lang]}">${brandMark()}<span class="visually-hidden">HDM</span></a>
<div class="bar-end">
<nav aria-label="${esc(t.pagesLabel)}">
<a href="${paths.support[lang]}"${page === "support" ? ` aria-current="page"` : ""}>${esc(t.support)}</a>
<a class="btn-download" href="${esc(appStoreUrl)}">${esc(t.download)}</a>
</nav>
</div></div></header>`;
}

function footer(lang, page) {
  const t = copy[lang];
  const other = lang === "en" ? "ru" : "en";
  const langLink = (code, label) => `<li><a href="${paths[page][code]}" hreflang="${code}" lang="${code}" data-lang="${code}"${code === lang ? ` aria-current="true"` : ""}>${label}</a></li>`;
  return `<footer class="site-footer"><div class="wrap">
<div class="foot-panel">
<div class="foot-brand">
<a class="foot-logo" href="${paths.home[lang]}" aria-label="HDM">${brandMark()}</a>
<p class="foot-note">${esc(t.footerNote)}</p>
</div>
<nav class="foot-col" aria-labelledby="foot-app">
<p class="foot-head" id="foot-app">${esc(t.footApp)}</p>
<ul>
<li><a href="${esc(appStoreUrl)}">${esc(t.storeAlt)}</a></li>
<li><a href="${paths.support[lang]}"${page === "support" ? ` aria-current="page"` : ""}>${esc(t.support)}</a></li>
<li><a href="${paths.privacy[lang]}"${page === "privacy" ? ` aria-current="page"` : ""}>${esc(t.privacy)}</a></li>
</ul>
</nav>
<nav class="foot-col" aria-labelledby="foot-hd">
<p class="foot-head" id="foot-hd">${esc(parentName)}</p>
<ul>
<li><a href="${esc(parentUrl)}">however-digital.fyi</a></li>
<li><a href="mailto:${esc(email)}">${esc(email)}</a></li>
</ul>
</nav>
<nav class="foot-col foot-lang" aria-labelledby="foot-lang">
<p class="foot-head" id="foot-lang">${esc(t.langLabel)}</p>
<ul>
${langLink("en", "English")}
${langLink("ru", "Русский")}
</ul>
</nav>
</div>
<div class="foot-legal">
<p>${esc(t.developerLine)}: ${esc(developer)}</p>
<p>© 2026 ${esc(developer)}</p>
</div>
</div></footer>`;
}

function alts(lang, path) {
  const other = lang === "en" ? "ru" : "en";
  const en = origin + (lang === "en" ? path : pathsFor(path, "en"));
  const ru = origin + (lang === "ru" ? path : pathsFor(path, "ru"));
  return { en, ru, other, x: origin + pathsFor(path, "en") };
}

function pathsFor(path, lang) {
  if (path === "/" || path === "/ru/") return paths.home[lang];
  if (path.includes("privacy")) return paths.privacy[lang];
  return paths.support[lang];
}

function shell({ lang, page, path, meta, body, images, preloadImage, jsonld, noindex }) {
  const t = copy[lang];
  const other = lang === "en" ? "ru" : "en";
  const canonical = origin + path;
  const alt = alts(lang, path);
  const enHref = alt.en;
  const ruHref = alt.ru;
  const xHref = alt.x;
  const fontPreload = (lang === "ru"
    ? ["/fonts/sofia-sans-cyrillic-700.woff2", "/fonts/manrope-cyrillic-400.woff2"]
    : ["/fonts/sofia-sans-latin-700.woff2", "/fonts/manrope-latin-400.woff2"])
    .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`)
    .join("");
  const imagePreload = preloadImage
    ? `<link rel="preload" href="${preloadImage.src}" imagesrcset="${esc(preloadImage.srcset)}" imagesizes="${SIZES.hero}" as="image" type="image/avif" fetchpriority="high">`
    : "";
  const ogImage = `${origin}/og-${lang}.png`;
  const robots = noindex ? `<meta name="robots" content="noindex">` : "";
  const itunes = appStoreLive ? `<meta name="apple-itunes-app" content="app-id=${appId}">` : "";
  const ld = jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : "";
  return `<!DOCTYPE html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
${meta.keywords ? `<meta name="keywords" content="${esc(meta.keywords)}">` : ""}
<meta name="author" content="${esc(developer)}">
<meta name="theme-color" content="#f5f5f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#050507" media="(prefers-color-scheme: dark)">
${noindex ? robots : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`}
${itunes}
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${enHref}">
<link rel="alternate" hreflang="ru" href="${ruHref}">
<link rel="alternate" hreflang="x-default" href="${xHref}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="HDM">
<meta property="og:locale" content="${t.locale}">
<meta property="og:locale:alternate" content="${copy[other].locale}">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:secure_url" content="${ogImage}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="twitter:image:alt" content="${esc(t.ogAlt)}">
${iconLinks}
${fontPreload}
${imagePreload}
<link rel="stylesheet" href="/site.css">
<script src="/lang.js"></script>
${ld}
</head>
<body>
${header(lang, page)}
<main id="content" tabindex="-1">
${body}
</main>
${footer(lang, page)}
</body>
</html>
`;
}

function homeBody(lang, images, badgeSize) {
  const t = copy[lang];
  const hero = images["iphone-home"];
  const heroBack = images["iphone-player"];
  const shots = t.shots.map((shot) => figure(images[shot.id], shot, false)).join("");
  const ipad = t.ipad.map((shot) => figure(images[shot.id], shot, false)).join("");
  const features = t.features.map((item, index) => `<li class="card${item.wide ? " wide" : ""}" style="--i:${index}">${featureIcon(index)}<div class="card-text"><h3>${esc(item.title)}</h3><p>${esc(item.body)}</p></div></li>`).join("");
  const faq = t.faq.map((item) => `<details><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join("");
  return `<section class="hero"><div class="wrap">
<div class="hero-layout">
<div class="hero-copy">
<h1>${esc(t.hero.title)}</h1>
<p class="lede">${esc(t.hero.lede)}</p>
${badge(lang, badgeSize, false)}
</div>
<div class="hero-stage">
<div class="stage-glow" aria-hidden="true"></div>
<div class="device device-iphone device-back" aria-hidden="true"><div class="screen">${picture(heroBack, "", false, SIZES.heroBack)}</div></div>
<div class="device device-iphone device-front"><div class="screen">${picture(hero, t.hero.shotAlt, true, SIZES.hero)}</div></div>
</div>
</div>
${waveform()}
</div></section>
<section class="section" aria-labelledby="features-title"><div class="wrap">
<h2 id="features-title">${esc(t.featuresTitle)}</h2>
<ul class="scale-list">${features}</ul>
</div></section>
<section class="section gallery"><div class="wrap">
<h2 id="gallery-title">${esc(t.galleryTitle)}</h2>
<div class="reel" tabindex="0" role="region" aria-labelledby="gallery-title">${shots}</div>
</div></section>
<section class="section gallery"><div class="wrap">
<h2 id="ipad-title">${esc(t.ipadTitle)}</h2>
<p class="lede">${esc(t.ipadLede)}</p>
<div class="reel wide" tabindex="0" role="region" aria-labelledby="ipad-title">${ipad}</div>
</div></section>
<section class="on-device" aria-labelledby="device-title"><div class="wrap"><div class="panel">
<h2 id="device-title">${esc(t.privacyTitle)}</h2>
<p class="statement">${esc(t.privacyStatement)}</p>
<p class="body">${esc(t.privacyBody)}</p>
<a class="more" href="${paths.privacy[lang]}">${esc(t.privacyLink)}</a>
</div></div></section>
<section class="section" aria-labelledby="faq-title"><div class="wrap faq-wrap">
<h2 id="faq-title">${esc(t.faqTitle)}</h2>
<div class="faq">${faq}</div>
</div></section>
<section class="section close" aria-labelledby="scan-title"><div class="wrap"><div class="scan">
<h2 id="scan-title">${esc(t.scanTitle)}</h2>
<div class="scan-phone">
<div class="device device-iphone"><div class="screen scan-screen">
<span class="scan-island" aria-hidden="true"></span>
<a class="scan-qr" href="${esc(appStoreUrl)}" aria-label="${esc(t.storeAlt)}"><img src="/brand/qr-app-store.svg" width="450" height="450" alt="${esc(t.qrAlt)}" decoding="async"></a>
</div></div>
</div>
<div class="scan-badge">${badge(lang, badgeSize, false)}</div>
</div></div></section>`;
}

function privacyBody(lang) {
  const doc = copy[lang].privacyDoc;
  const blocks = doc.blocks.map((block) => {
    const heading = block.h ? `<h2>${esc(block.h)}</h2>` : "";
    const para = block.parts ? `<p>${renderParts(block.parts)}</p>` : "";
    return heading + para;
  }).join("");
  return `<article class="wrap article">
<h1>${esc(doc.h1)}</h1>
<p class="doc-name">${esc(doc.kicker)}</p>
<p class="date"><time datetime="${doc.dateTime}">${esc(doc.date)}</time></p>
${blocks}
</article>`;
}

function supportBody(lang) {
  const doc = copy[lang].supportDoc;
  const blocks = doc.blocks.map((block) => `<h2>${esc(block.h)}</h2><p>${renderParts(block.parts)}</p>`).join("");
  return `<article class="wrap article">
<h1>${esc(doc.h1)}</h1>
<p class="lede">${esc(doc.lede)}</p>
<p>${esc(doc.intro)}</p>
${blocks}
</article>`;
}

function websiteNode(lang) {
  const t = copy[lang];
  return {
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: `${origin}/`,
    name: "HDM",
    alternateName: "However Digital Music",
    description: t.homeMeta.description,
    inLanguage: ["en", "ru"],
    publisher: { "@id": `${parentUrl}#organization` },
  };
}

function appNode(lang, images) {
  const t = copy[lang];
  const shots = [...t.shots, ...t.ipad].map((shot) => origin + images[shot.id].png);
  return {
    "@type": ["MobileApplication", "SoftwareApplication"],
    "@id": `${origin}/#app`,
    name: "HDM",
    alternateName: "However Digital Music",
    url: origin + paths.home[lang],
    operatingSystem: "iOS 26.1 or later, iPadOS 26.1 or later",
    applicationCategory: "MusicApplication",
    applicationSubCategory: "Offline music player",
    installUrl: appStoreUrl,
    downloadUrl: appStoreUrl,
    isAccessibleForFree: true,
    inLanguage: ["en", "ru"],
    description: t.homeMeta.description,
    featureList: t.features.map((item) => `${item.title}: ${item.body}`),
    image: `${origin}/icon-512.png`,
    logo: `${origin}/icon-512.png`,
    screenshot: shots,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock", url: appStoreUrl },
    author: { "@type": "Person", name: developer, email },
    publisher: { "@id": `${parentUrl}#organization` },
  };
}

function orgNode() {
  return {
    "@type": "Organization",
    "@id": `${parentUrl}#organization`,
    name: parentName,
    url: parentUrl,
    logo: `${origin}/icon-512.png`,
  };
}

function faqNode(items) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

function breadcrumbNode(lang, page, path, name) {
  const t = copy[lang];
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: origin + paths.home[lang] },
      { "@type": "ListItem", position: 2, name, item: origin + path },
    ],
  };
}

function homeJson(lang, images) {
  const t = copy[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      orgNode(),
      websiteNode(lang),
      appNode(lang, images),
      faqNode(t.faq.map((item) => [item.q, item.a])),
    ],
  };
}

function privacyJson(lang) {
  const t = copy[lang];
  const path = paths.privacy[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      orgNode(),
      websiteNode(lang),
      {
        "@type": "WebPage",
        "@id": `${origin}${path}#webpage`,
        url: origin + path,
        name: t.privacyMeta.title,
        description: t.privacyMeta.description,
        inLanguage: lang,
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@id": `${origin}/#app` },
        dateModified: t.privacyDoc.dateTime,
      },
      breadcrumbNode(lang, "privacy", path, t.privacy),
    ],
  };
}

function supportJson(lang) {
  const t = copy[lang];
  const doc = t.supportDoc;
  const path = paths.support[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      orgNode(),
      websiteNode(lang),
      {
        "@type": "WebPage",
        "@id": `${origin}${path}#webpage`,
        url: origin + path,
        name: t.supportMeta.title,
        description: t.supportMeta.description,
        inLanguage: lang,
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@id": `${origin}/#app` },
      },
      breadcrumbNode(lang, "support", path, t.support),
      faqNode(doc.blocks.map((block) => [block.h, block.parts.map((part) => part.t || part.code || (part.mail ? email : "")).join("")])),
    ],
  };
}

function notFoundPage(badgeSize) {
  const both = (field) => `<span class="t-en">${esc(copy.en[field])}</span><span class="t-ru">${esc(copy.ru[field])}</span>`;
  return `<!DOCTYPE html>
<html lang="en" class="lang-en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(copy.en.notFoundTitle)}</title>
<meta name="description" content="HDM — However Digital Music.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f5f5f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#050507" media="(prefers-color-scheme: dark)">
${iconLinks}
<link rel="stylesheet" href="/site.css">
<script src="/not-found.js"></script>
</head>
<body>
<a class="skip" href="#content"><span class="t-en">${esc(copy.en.skip)}</span><span class="t-ru">${esc(copy.ru.skip)}</span></a>
<header class="chassis"><div class="wrap bar">
<a class="brand t-en" href="/">${brandMark()}<span class="visually-hidden">HDM</span></a>
<a class="brand t-ru" href="/ru/">${brandMark()}<span class="visually-hidden">HDM</span></a>
<div class="bar-end">
<nav aria-label="Pages">
<a class="t-en" href="/support/">${esc(copy.en.support)}</a>
<a class="t-ru" href="/ru/support/">${esc(copy.ru.support)}</a>
<a class="btn-download t-en" href="${esc(appStoreUrl)}">${esc(copy.en.download)}</a>
<a class="btn-download t-ru" href="${esc(appStoreUrl)}">${esc(copy.ru.download)}</a>
</nav>
</div></div></header>
<main id="content" tabindex="-1"><div class="wrap article">
<h1>${both("notFoundH1")}</h1>
<p class="lede">${both("notFoundLede")}</p>
<p class="foot-links">
<a class="t-en" href="/">${esc(copy.en.notFoundHome)}</a>
<a class="t-en" href="/support/">${esc(copy.en.support)}</a>
<a class="t-ru" href="/ru/">${esc(copy.ru.notFoundHome)}</a>
<a class="t-ru" href="/ru/support/">${esc(copy.ru.support)}</a>
</p>
</div></main>
<footer class="site-footer"><div class="wrap">
<div class="foot-panel">
<div class="foot-brand">
<a class="foot-logo t-en" href="/" aria-label="HDM">${brandMark()}</a>
<a class="foot-logo t-ru" href="/ru/" aria-label="HDM">${brandMark()}</a>
<p class="foot-note">${esc(copy.en.footerNote)}</p>
</div>
<nav class="foot-col" aria-label="${esc(copy.en.footApp)} / ${esc(copy.ru.footApp)}">
<p class="foot-head">${both("footApp")}</p>
<ul>
<li><a href="${esc(appStoreUrl)}">${both("storeAlt")}</a></li>
<li><a class="t-en" href="/support/">${esc(copy.en.support)}</a><a class="t-ru" href="/ru/support/">${esc(copy.ru.support)}</a></li>
<li><a class="t-en" href="/privacy/">${esc(copy.en.privacy)}</a><a class="t-ru" href="/ru/privacy/">${esc(copy.ru.privacy)}</a></li>
</ul>
</nav>
<nav class="foot-col">
<p class="foot-head">${esc(parentName)}</p>
<ul>
<li><a href="${esc(parentUrl)}">however-digital.fyi</a></li>
<li><a href="mailto:${esc(email)}">${esc(email)}</a></li>
</ul>
</nav>
<div class="foot-col foot-lang">
<p class="foot-head">${both("langLabel")}</p>
<div class="lang" role="group" aria-label="Language / Язык">
<button type="button" data-set-lang="en" aria-pressed="true" lang="en">English</button>
<button type="button" data-set-lang="ru" aria-pressed="false" lang="ru">Русский</button>
</div>
</div>
</div>
<div class="foot-legal">
<p>${both("developerLine")}: ${esc(developer)}</p>
<p>© 2026 ${esc(developer)}</p>
</div>
</div></footer>
</body>
</html>
`;
}

async function qrSvg() {
  const qr = QRCode.create(appStoreUrl, { errorCorrectionLevel: "H" });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const quiet = 4;
  const total = n + quiet * 2;
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) if (data[y * n + x]) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
  }
  // The HDM icon sits in the middle; level H tolerates ~30% damage, the logo covers ~5%.
  const side = Math.round(total * 0.24);
  const off = (total - side) / 2;
  const icon = await sharp(join(root, "site", "brand", "icon.png")).resize(240, 240).png({ compressionLevel: 9, palette: true }).toBuffer();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="${esc(appStoreUrl)}">
<rect width="${total}" height="${total}" rx="2" fill="#ffffff"/>
<path d="${d}" fill="#000000"/>
<rect x="${off}" y="${off}" width="${side}" height="${side}" rx="1.6" fill="#ffffff"/>
<image href="data:image/png;base64,${icon.toString("base64")}" x="${off + 0.8}" y="${off + 0.8}" width="${side - 1.6}" height="${side - 1.6}"/>
</svg>
`;
  write(join(pub, "brand", "qr-app-store.svg"), svg);
}

function fontsCss() {
  let css = "";
  for (const [pkg, family, weight] of FACE) {
    for (const subset of ["latin", "cyrillic"]) {
      const file = `${pkg}-${subset}-${weight}-normal.woff2`;
      const from = join(fontRoot, pkg, "files", file);
      const name = `${pkg}-${subset}-${weight}.woff2`;
      cpSync(from, join(pub, "fonts", name));
      css += `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url("/fonts/${name}") format("woff2");unicode-range:${RANGES[subset]};}\n`;
    }
  }
  css += `@font-face{font-family:"Sofia Sans Fallback";src:local("Arial");size-adjust:105%;ascent-override:92%;descent-override:24%;line-gap-override:0%;}
@font-face{font-family:"Manrope Fallback";src:local("Arial");size-adjust:104%;ascent-override:96%;descent-override:26%;line-gap-override:0%;}\n`;
  return css;
}

// Responsive widths per device kind. The largest width is also the plain PNG src.
const WIDTHS = {
  iphone: [280, 400, 560, 800],
  ipad: [480, 700, 1000, 1400],
};

/**
 * Screenshots per language.
 *
 * Russian pages use site/screenshots/<name>.png.
 * English pages use site/screenshots/en/<name>.png when that file exists and
 * otherwise fall back to the Russian screenshot with the same name.
 * See site/screenshots/en/README.md for the expected file names and sizes.
 */
export const enShotStatus = {};

async function rasterSet(lang) {
  const out = {};
  for (const [id, [file]] of Object.entries(SHOTS)) {
    const localized = join(root, "site", "screenshots", "en", file);
    const useLocalized = lang === "en" && existsSync(localized);
    if (lang === "en") enShotStatus[file] = useLocalized;
    const src = useLocalized ? localized : join(root, "site", "screenshots", file);
    const kind = id.startsWith("ipad") ? "ipad" : "iphone";
    const prefix = useLocalized ? "en-" : "";
    const widths = WIDTHS[kind];
    const entry = { avif: [], webp: [], kind };
    for (const width of widths) {
      const stem = `${prefix}${id}-${width}`;
      const png = await sharp(src).resize({ width, withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true });
      await sharp(png.data).avif({ quality: 50, effort: 4 }).toFile(join(pub, "media", `${stem}.avif`));
      await sharp(png.data).webp({ quality: 72 }).toFile(join(pub, "media", `${stem}.webp`));
      entry.avif.push(`/media/${stem}.avif ${png.info.width}w`);
      entry.webp.push(`/media/${stem}.webp ${png.info.width}w`);
      if (width === widths[widths.length - 1]) {
        await sharp(png.data).png({ compressionLevel: 9 }).toFile(join(pub, "media", `${prefix}${id}.png`));
        entry.png = `/media/${prefix}${id}.png`;
        entry.w = png.info.width;
        entry.h = png.info.height;
      }
    }
    entry.avif = entry.avif.join(", ");
    entry.webp = entry.webp.join(", ");
    out[id] = entry;
  }
  return out;
}

async function rasterShots() {
  return { ru: await rasterSet("ru"), en: await rasterSet("en") };
}

function svgBox(file) {
  const text = readFileSync(file, "utf8");
  const match = text.match(/viewBox="0 0 ([0-9.]+) ([0-9.]+)"/);
  return { w: Math.round(Number(match[1])), h: Math.round(Number(match[2])) };
}

function hasGlyph(font, ch) {
  const glyph = font.charToGlyph(ch);
  return Boolean(glyph && glyph.unicode === ch.codePointAt(0) && glyph.index > 0);
}

function drawText(fonts, text, x, y, size, color) {
  let cursor = x;
  let paths = "";
  for (const ch of text) {
    const font = fonts.find((item) => hasGlyph(item, ch)) || fonts[0];
    const path = font.getPath(ch, cursor, y, size);
    paths += `<path d="${path.toPathData(1)}" fill="${color}"/>`;
    cursor += font.getAdvanceWidth(ch, size);
  }
  return { paths, width: cursor - x };
}

function wrapText(fonts, text, size, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  const widthOf = (value) => {
    let cursor = 0;
    for (const ch of value) {
      const font = fonts.find((item) => hasGlyph(item, ch)) || fonts[0];
      cursor += font.getAdvanceWidth(ch, size);
    }
    return cursor;
  };
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && widthOf(next) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function ogImages(fonts, cleared) {
  const radius = 28;
  const lines = {
    en: ["A player for", "your own music."],
    ru: wrapText([fonts.cyrillic, fonts.latin], "Плеер для вашей музыки.", 58, 620),
  };
  if (lines.ru.length > 3) lines.ru = ["Плеер для", "вашей музыки."];
  for (const lang of ["en", "ru"]) {
    const localized = join(root, "site", "screenshots", "en", "iphone-home.png");
    const ogShot = lang === "en" && existsSync(localized) ? localized : join(root, "site", "screenshots", "iphone-home.png");
    const phone = await sharp(ogShot)
      .resize({ height: 560 })
      .png()
      .toBuffer({ resolveWithObject: true });
    const rounded = await sharp(phone.data)
      .composite([{
        input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${phone.info.width}" height="${phone.info.height}"><rect width="100%" height="100%" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`),
        blend: "dest-in",
      }])
      .png()
      .toBuffer();
    const primary = lang === "ru" ? [fonts.cyrillic, fonts.latin] : [fonts.latin, fonts.cyrillic];
    const headline = lang === "en" ? lines.en : lines.ru;
    let text = drawText([fonts.latin], "HDM", 188, 118, 42, "#f4efe6").paths;
    headline.forEach((line, index) => {
      text += drawText(primary, line, 64, 250 + index * 74, 64, "#f4efe6").paths;
    });
    const sub = lang === "en"
      ? "Your files. On the iPhone and iPad."
      : "Ваши файлы. На iPhone и iPad.";
    text += drawText(primary, sub, 64, 250 + headline.length * 74 + 20, 26, "#c4b8a6").paths;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#110f0c"/>
${text}
</svg>`;
    const ogIcon = await sharp(cleared).resize(112, 112).png().toBuffer();
    await sharp(Buffer.from(svg))
      .composite([
        { input: ogIcon, left: 60, top: 48 },
        { input: rounded, left: 1200 - phone.info.width - 64, top: 36 },
      ])
      .png()
      .toFile(join(pub, `og-${lang}.png`));
  }
}

function pngIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = [];
  for (const { size, buffer } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += buffer.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.buffer)]);
}

async function clearedIcon() {
  const source = join(root, "site", "brand", "icon.png");
  const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const width = info.width;
  const height = info.height;
  const seen = new Uint8Array(width * height);
  const stack = [0, width - 1, (height - 1) * width, height * width - 1];
  while (stack.length) {
    const index = stack.pop();
    if (seen[index]) continue;
    const offset = index * 4;
    const red = data[offset];
    const green = data[offset + 1];
    const blue = data[offset + 2];
    if (red > 16 || green > 16 || blue > 16) continue;
    seen[index] = 1;
    const max = Math.max(red, green, blue);
    data[offset + 3] = max <= 2 ? 0 : Math.min(255, Math.round((max / 16) * 220));
    const x = index % width;
    const y = Math.floor(index / width);
    if (x > 0) stack.push(index - 1);
    if (x + 1 < width) stack.push(index + 1);
    if (y > 0) stack.push(index - width);
    if (y + 1 < height) stack.push(index + width);
  }
  return sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

async function icons() {
  const source = join(root, "site", "brand", "icon.png");
  const cleared = await clearedIcon();
  await sharp(cleared).resize(72, 72).avif({ quality: 46, effort: 4 }).toFile(join(pub, "brand", "mark.avif"));
  await sharp(cleared).resize(72, 72).webp({ quality: 72 }).toFile(join(pub, "brand", "mark.webp"));
  await sharp(cleared).resize(72, 72).png({ compressionLevel: 9 }).toFile(join(pub, "brand", "mark.png"));
  await sharp(cleared).resize(160, 160).avif({ quality: 55, effort: 4 }).toFile(join(pub, "brand", "hero-icon.avif"));
  await sharp(cleared).resize(160, 160).webp({ quality: 80 }).toFile(join(pub, "brand", "hero-icon.webp"));
  await sharp(cleared).resize(160, 160).png({ compressionLevel: 9 }).toFile(join(pub, "brand", "hero-icon.png"));
  const favicons = [];
  for (const size of [16, 32, 48]) {
    const buffer = await sharp(source).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
    await sharp(buffer).toFile(join(pub, `favicon-${size}.png`));
    favicons.push({ size, buffer });
  }
  write(join(pub, "favicon.ico"), pngIco(favicons));
  await sharp(source).resize(180, 180).png({ compressionLevel: 9 }).toFile(join(pub, "apple-touch-icon.png"));
  await sharp(source).resize(192, 192).png({ compressionLevel: 9 }).toFile(join(pub, "icon-192.png"));
  await sharp(source).resize(512, 512).png({ compressionLevel: 9 }).toFile(join(pub, "icon-512.png"));
  return cleared;
}

function clientScripts() {
  const routing = readFileSync(join(root, "site", "routing.mjs"), "utf8").replace(/^export /gm, "");
  write(join(pub, "lang.js"), `${routing}
(function () {
  var KEY = "hdm-lang";
  var SEEN = "hdm-lang-seen";
  document.addEventListener("click", function (e) {
    var node = e.target && e.target.closest ? e.target.closest("a[data-lang]") : null;
    if (!node) return;
    try { localStorage.setItem(KEY, node.getAttribute("data-lang")); } catch (err) {}
  });
  var path = location.pathname;
  var here = pageLang(path);
  var manual = null;
  try { manual = localStorage.getItem(KEY); } catch (err) {}
  if (manual === "en" || manual === "ru") {
    if (manual !== here) location.replace(pathForLang(path, manual));
    return;
  }
  if (here !== "en") return;
  var seen = null;
  try { seen = localStorage.getItem(SEEN); } catch (err) {}
  if (seen) return;
  try { localStorage.setItem(SEEN, "1"); } catch (err) {}
  var list = navigator.languages || [navigator.language || ""];
  if (wantsRussian(list)) location.replace(pathForLang(path, "ru"));
})();
`);
  write(join(pub, "not-found.js"), `${routing}
(function () {
  var KEY = "hdm-lang";
  function pick() {
    var manual = null;
    try { manual = localStorage.getItem(KEY); } catch (err) {}
    if (manual === "en" || manual === "ru") return manual;
    var list = navigator.languages || [navigator.language || ""];
    return wantsRussian(list) ? "ru" : "en";
  }
  function paint(lang) {
    document.documentElement.lang = lang;
    document.documentElement.classList.remove("lang-en", "lang-ru");
    document.documentElement.classList.add("lang-" + lang);
    document.title = lang === "ru" ? "Страница не найдена — HDM" : "Page not found — HDM";
    var buttons = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", buttons[i].getAttribute("data-set-lang") === lang ? "true" : "false");
    }
  }
  var lang = pick();
  paint(lang);
  function ready() {
    paint(lang);
    document.addEventListener("click", function (e) {
      var node = e.target && e.target.closest ? e.target.closest("[data-set-lang]") : null;
      if (!node) return;
      lang = node.getAttribute("data-set-lang");
      try { localStorage.setItem(KEY, lang); } catch (err) {}
      paint(lang);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
`);
}

function sitemap() {
  const pairs = [
    [paths.home.en, paths.home.ru],
    [paths.privacy.en, paths.privacy.ru],
    [paths.support.en, paths.support.ru],
  ];
  const urls = pairs.flatMap((pair) => pair).map((loc) => {
    const pair = pairs.find((item) => item.includes(loc));
    return `  <url>
    <loc>${origin}${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${origin}${pair[0]}"/>
    <xhtml:link rel="alternate" hreflang="ru" href="${origin}${pair[1]}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${pair[0]}"/>
  </url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

rmSync(pub, { recursive: true, force: true });
mkdirSync(join(pub, "fonts"), { recursive: true });
mkdirSync(join(pub, "media"), { recursive: true });
mkdirSync(join(pub, "brand"), { recursive: true });

const css = fontsCss() + readFileSync(join(root, "site", "site.css"), "utf8");
write(join(pub, "site.css"), css);
cpSync(join(root, "site", "brand", "app-store-en.svg"), join(pub, "brand", "app-store-en.svg"));
cpSync(join(root, "site", "brand", "app-store-ru.svg"), join(pub, "brand", "app-store-ru.svg"));
await qrSvg();
clientScripts();

const images = await rasterShots();
const badgeSize = {
  en: svgBox(join(root, "site", "brand", "app-store-en.svg")),
  ru: svgBox(join(root, "site", "brand", "app-store-ru.svg")),
};
const latin = opentype.parse(readFileSync(join(fontRoot, "sofia-sans", "files", "sofia-sans-latin-700-normal.woff")));
const cyrillic = opentype.parse(readFileSync(join(fontRoot, "sofia-sans", "files", "sofia-sans-cyrillic-700-normal.woff")));
const cleared = await icons();
await ogImages({ latin, cyrillic }, cleared);

for (const lang of ["en", "ru"]) {
  const homePath = paths.home[lang];
  write(join(pub, homePath, "index.html"), shell({
    lang,
    page: "home",
    path: homePath,
    meta: copy[lang].homeMeta,
    body: homeBody(lang, images[lang], badgeSize),
    preloadImage: { src: images[lang]["iphone-home"].avif.split(",")[0].trim().split(" ")[0], srcset: images[lang]["iphone-home"].avif },
    jsonld: homeJson(lang, images[lang]),
  }));
  const privacyPath = paths.privacy[lang];
  write(join(pub, privacyPath, "index.html"), shell({
    lang,
    page: "privacy",
    path: privacyPath,
    meta: copy[lang].privacyMeta,
    body: privacyBody(lang),
    jsonld: privacyJson(lang),
  }));
  const supportPath = paths.support[lang];
  write(join(pub, supportPath, "index.html"), shell({
    lang,
    page: "support",
    path: supportPath,
    meta: copy[lang].supportMeta,
    body: supportBody(lang),
    jsonld: supportJson(lang),
  }));
}

write(join(pub, "404.html"), notFoundPage(badgeSize));
write(join(pub, "sitemap.xml"), sitemap());
write(join(pub, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
write(join(pub, "site.webmanifest"), JSON.stringify({
  name: "HDM — However Digital Music",
  short_name: "HDM",
  description: "Free offline music player for your own audio files on iPhone and iPad.",
  id: "/",
  start_url: "/",
  display: "browser",
  background_color: "#110f0c",
  theme_color: "#110f0c",
  lang: "en",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
  ],
}, null, 2));
write(join(pub, "_headers"), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/media/*
  Cache-Control: public, max-age=31536000, immutable
`);

console.log("Built", pub);
const missingEn = Object.entries(enShotStatus).filter(([, ok]) => !ok).map(([f]) => f);
if (missingEn.length) {
  console.log(`EN screenshots: ${missingEn.length} of ${Object.keys(enShotStatus).length} missing in site/screenshots/en/, using the Russian ones for: ${missingEn.join(", ")}`);
} else {
  console.log("EN screenshots: using site/screenshots/en/ for every screenshot");
}
