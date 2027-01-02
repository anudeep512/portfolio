// The menu changes the page without loading a new document. A browser shows its own mouse cursor for a moment
// every time a document is replaced, so ours flickered. Without this file the menu is made of normal links.
const VERSION = new URL(import.meta.url).search, menu = [...document.querySelectorAll("nav a")];
for (const a of menu) a.href = a.href; // Written out in full, because the address below them is about to change.
const clean = url => { const u = new URL(url, location.href); return u.origin + u.pathname; };
const fileOf = el => el.getAttribute(el.src ? "src" : "href").split("/").pop();
const NEEDS = "link[rel=stylesheet], script[type=module]";
const have = new Set([...document.querySelectorAll(NEEDS)].map(fileOf));

/** Every page seen so far, kept whole. Going back to one is instant, and its drawings are as you left them. */
const pages = new Map([[clean(location.href), Promise.resolve({ title: document.title, main: document.querySelector("main"), scripts: [], inside: [] })]]);

function get(url) {
  if (!pages.has(url)) {
    const page = fetchPage(url);
    pages.set(url, page);
    page.catch(() => pages.delete(url));
  }
  return pages.get(url);
}
async function fetchPage(url) {
  // "no-cache" asks the server if the copy is still good. An old copy would need a full load, and the cursor flickers.
  const answer = await fetch(url, { cache: "no-cache" });
  if (!answer.ok) throw new Error(answer.status);
  const doc = new DOMParser().parseFromString(await answer.text(), "text/html"), needs = [...doc.querySelectorAll(NEEDS)];
  // The site was updated since this page was opened, so the files no longer match. A normal load sorts that out.
  if (!needs.every(el => fileOf(el).endsWith(VERSION))) throw new Error("New version");
  const fresh = needs.filter(el => !have.has(fileOf(el))), full = el => new URL(fileOf(el), import.meta.url).href;
  await Promise.all(fresh.filter(el => el.rel).map(el => new Promise((done, fail) => {
    const sheet = Object.assign(document.createElement("link"), { rel: "stylesheet", href: full(el), onload: done, onerror: fail });
    have.add(fileOf(el));
    document.head.append(sheet);
  })));
  const main = doc.querySelector("main");
  return { title: doc.title, main, inside: [...main.querySelectorAll("script")], scripts: fresh.filter(el => el.src).map(el => [fileOf(el), full(el)]) };
}

let entry = history.state?.entry ?? Date.now(), newest = 0;
const spots = new Map();
history.replaceState({ entry }, "");
history.scrollRestoration = "manual";
addEventListener("pagehide", () => { history.scrollRestoration = "auto"; });
addEventListener("pageshow", () => { history.scrollRestoration = "manual"; });

async function show(url, to) {
  const turn = ++newest;
  let page;
  try { page = await get(url); } catch { if (turn === newest) { if (to) location.reload(); else location.href = url; } return; }
  if (turn !== newest) return;
  spots.set(entry, scrollY);
  entry = to ?? Date.now();
  // The address changes first: pictures in the page are found relative to it.
  if (!to) history.pushState({ entry }, "", url);
  document.title = page.title;
  for (const a of menu) a.href === url ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  document.querySelector("main").replaceWith(page.main);
  scrollTo({ top: spots.get(entry) ?? 0, behavior: "instant" });
  // Scripts inside a fetched page don't run by themselves. Each one runs once.
  for (const old of page.inside.splice(0)) old.replaceWith(Object.assign(document.createElement("script"), { textContent: old.textContent }));
  document.dispatchEvent(new Event("newpage"));
  for (const [file, src] of page.scripts) if (!have.has(file)) { have.add(file); document.head.append(Object.assign(document.createElement("script"), { type: "module", src })); }
}

for (const a of menu) {
  for (const name of ["pointerenter", "pointerdown", "focus"]) a.addEventListener(name, () => get(a.href).catch(() => {}), { passive: true });
  a.addEventListener("click", e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (a.href === clean(location.href)) { newest++; scrollTo({ top: 0, behavior: "instant" }); } else show(a.href);
  });
}
addEventListener("popstate", e => show(clean(location.href), e.state?.entry ?? 1));
