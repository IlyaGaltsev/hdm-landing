/** Shared by the build, the browser script, and the checks. */

export function pageLang(pathname) {
  const path = String(pathname || "/");
  return path === "/ru" || path.startsWith("/ru/") ? "ru" : "en";
}

export function pathForLang(pathname, lang) {
  let path = String(pathname || "/");
  path = path.replace(/index\.html$/, "");
  const isRu = pageLang(path) === "ru";
  let rest = isRu ? path.replace(/^\/ru\/?/, "/") : path;
  if (rest === "") rest = "/";
  if (!rest.endsWith("/")) rest += "/";
  if (lang === "ru") {
    return rest === "/" ? "/ru/" : "/ru" + rest;
  }
  return rest;
}

export function wantsRussian(languages) {
  return (languages || []).some((tag) => /^(ru|uk|be|kk)\b/i.test(String(tag || "")));
}
