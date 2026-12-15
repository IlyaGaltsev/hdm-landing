import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pageLang, pathForLang, wantsRussian } from "../site/routing.mjs";

assert.equal(pageLang("/"), "en");
assert.equal(pageLang("/privacy/"), "en");
assert.equal(pageLang("/ru/"), "ru");
assert.equal(pageLang("/ru/privacy/"), "ru");
assert.equal(pathForLang("/", "ru"), "/ru/");
assert.equal(pathForLang("/privacy/", "ru"), "/ru/privacy/");
assert.equal(pathForLang("/support/", "ru"), "/ru/support/");
assert.equal(pathForLang("/ru/", "en"), "/");
assert.equal(pathForLang("/ru/privacy/", "en"), "/privacy/");
assert.equal(pathForLang("/ru/support/", "en"), "/support/");
assert.equal(wantsRussian(["en-US", "ru-RU"]), true);
assert.equal(wantsRussian(["uk-UA"]), true);
assert.equal(wantsRussian(["be"]), true);
assert.equal(wantsRussian(["kk-KZ", "en"]), true);
assert.equal(wantsRussian(["en-US", "de"]), false);
assert.equal(wantsRussian(["ru"]), true);

const en = readFileSync("public/index.html", "utf8");
const ru = readFileSync("public/ru/index.html", "utf8");
const privacy = readFileSync("public/privacy/index.html", "utf8");
const privacyRu = readFileSync("public/ru/privacy/index.html", "utf8");
const support = readFileSync("public/support/index.html", "utf8");
const supportRu = readFileSync("public/ru/support/index.html", "utf8");
const missing = readFileSync("public/404.html", "utf8");

for (const html of [en, ru, privacy, privacyRu, support, supportRu]) {
  assert.match(html, /rel="canonical"/);
  assert.match(html, /hreflang="en"/);
  assert.match(html, /hreflang="ru"/);
  assert.match(html, /hreflang="x-default"/);
  assert.match(html, /<html lang="(en|ru)">/);
}
assert.doesNotMatch(en, /Coming soon to the App Store/);
assert.doesNotMatch(ru, /Скоро в App Store/);
assert.doesNotMatch(en, /class="soon"/);
assert.doesNotMatch(ru, /class="soon"/);
assert.match(en, /apple-itunes-app/);
assert.match(ru, /apple-itunes-app/);
assert.match(en, /https:\/\/apps\.apple\.com\/app\/id6843784339/);
assert.match(en, /MusicApplication/);
assert.match(en, /"price":"0"/);
assert.match(en, /FAQPage/);
assert.match(ru, /FAQPage/);
assert.doesNotMatch(en, /<h3>Playlists<\/h3>/);
assert.match(en, /Not in version 1\.0/);
assert.match(privacy, /HDM does not collect, store on servers/);
assert.match(privacy, /itunes\.apple\.com/);
assert.match(privacyRu, /HDM не собирает, не хранит на серверах/);
assert.match(support, /How do I import music\?/);
assert.match(support, /Duplicates are skipped/);
assert.match(supportRu, /Как добавить музыку\?/);
assert.match(supportRu, /Дубликаты пропускаются/);
assert.match(missing, /Page not found/);
assert.match(missing, /Страница не найдена/);
assert.match(missing, /noindex/);
assert.match(readFileSync("public/robots.txt", "utf8"), /Sitemap: https:\/\/music\.however-digital\.fyi\/sitemap\.xml/);
assert.match(readFileSync("public/sitemap.xml", "utf8"), /hreflang="ru"/);
assert.match(readFileSync("public/site.webmanifest", "utf8"), /However Digital Music/);
assert.match(en, /\/brand\/mark\.avif/);
assert.match(en, /icon-512\.png/);
assert.doesNotMatch(en, /mark\.svg/);
assert.equal(readFileSync("public/favicon.ico").length > 100, true);

console.log("checks ok");
