// Lights the hall behind the page and walks it from section to section.
// Every page works without this file; it only adds the 3D and the arrow keys.
import init, { Hall } from "./hall.js";

const canvas = document.getElementById("hall");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const section = () => document.getElementById("page").dataset.section;
let hall, scale = 1, raf = 0, slow = 0, quick = 0, before = 0, clock = 7;

function size() {
  const k = Math.min(devicePixelRatio, 1.5) * scale;
  canvas.width = Math.max(1, Math.round(innerWidth * k));
  canvas.height = Math.max(1, Math.round(innerHeight * k));
}

function frame(now) {
  raf = 0;
  const gap = before ? now - before : 16;
  before = now;
  clock += Math.min(gap, 50) / 1000;
  // Lower the resolution when several frames in a row are late.
  if (gap > 24 && gap < 500) slow++; else slow = Math.max(0, slow - 2);
  if (slow > 12 && scale > .4) { scale *= .8; slow = 0; size(); }
  hall.draw(clock);
  next();
}

// Nothing is drawn while the tab is hidden, on a blog page, or when less motion is asked for.
function next() {
  const resting = section() === "blog" && hall.arrived();
  if (raf || document.hidden || resting || still.matches) { if (!raf) before = 0; return; }
  raf = requestAnimationFrame(frame);
}

function visit() {
  hall?.go(section(), still.matches);
  if (hall && still.matches) hall.draw(clock);
  if (hall) next();
}

async function open(url, back) {
  let page;
  try {
    const reply = await fetch(url);
    if (!reply.ok) throw reply.status;
    page = new DOMParser().parseFromString(await reply.text(), "text/html");
    if (!page.getElementById("page")) throw "not a page";
  } catch { location.href = url; return; }
  if (!back) history.pushState(null, "", url);
  else if (location.href !== url) return; // the visitor has already moved on
  document.title = page.title;
  document.getElementById("page").replaceWith(page.getElementById("page"));
  scrollTo(0, 0);
  const heading = document.querySelector("#page h1");
  heading.tabIndex = -1;
  heading.style.outline = "none";
  heading.focus({ preventScroll: true });
  visit();
}

let shown = location.pathname;
addEventListener("click", e => {
  const a = e.target.closest("#page a");
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.origin !== location.origin || a.hash || !a.closest("nav, .name")) return;
  e.preventDefault();
  if (a.pathname !== location.pathname) open(a.href).then(() => shown = location.pathname);
});
addEventListener("popstate", () => {
  if (location.pathname === shown) return; // only the #menu part changed
  shown = location.pathname;
  open(location.href, true);
});

addEventListener("keydown", e => {
  document.documentElement.classList.add("keys");
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
  const links = [...document.querySelectorAll("nav a")];
  const at = links.indexOf(document.activeElement);
  // On a section page the arrows scroll the text until the menu is in use.
  if (at < 0 && section() !== "home") return;
  e.preventDefault();
  const from = at < 0 ? links.findIndex(a => a.ariaCurrent) : at;
  links[(from + step + links.length) % links.length].focus();
});

addEventListener("resize", () => { if (hall) { size(); hall.draw(clock); } });
document.addEventListener("visibilitychange", () => hall && next());
still.addEventListener("change", () => hall && next());
canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(raf); hall = null; canvas.classList.remove("lit"); });

try {
  await init();
  size();
  hall = new Hall(canvas, section());
  hall.draw(clock);
  canvas.classList.add("lit");
  next();
} catch (e) {
  hall = null;
  console.warn("The hall could not be drawn:", e);
}
