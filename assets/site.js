// Draws the building beside the page and pulls it apart from section to section.
// Every page works without this file; it only adds the 3D and the arrow keys.
import init, { Drawing } from "./drawing.js";

const canvas = document.getElementById("drawing");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const page = () => document.getElementById("page");
const section = () => page().dataset.section;
let drawing, scale = 1, raf = 0, slow = 0, before = 0, clock = 7;

function size() {
  // Lines need at least two samples per screen pixel to look inked rather than jagged.
  const k = Math.min(Math.max(devicePixelRatio, 1.5), 2) * scale;
  canvas.width = Math.max(1, Math.round(innerWidth * k));
  canvas.height = Math.max(1, Math.round(innerHeight * k));
}

// The box on the page that the drawing must fit in, as fractions of the window.
function frameBox() {
  const f = document.getElementById("frame"), r = f.getBoundingClientRect();
  const top = getComputedStyle(f.parentElement).position === "sticky" ? r.top : r.top + scrollY;
  return [r.left / innerWidth, top / innerHeight, r.width / innerWidth, Math.max(r.height, 1) / innerHeight];
}

function frame(now) {
  raf = 0;
  const gap = before ? now - before : 16;
  before = now;
  clock += Math.min(gap, 50) / 1000;
  // Lower the resolution when several frames in a row are late.
  if (gap > 24 && gap < 500) slow++; else slow = Math.max(0, slow - 2);
  if (slow > 12 && scale > .6) { scale *= .8; slow = 0; size(); }
  drawing.draw(clock);
  next();
}

// Nothing is drawn while the tab is hidden, on a blog page, when the drawing is scrolled away, or when less motion is asked for.
function next() {
  const away = document.getElementById("frame").getBoundingClientRect().bottom < 0;
  const resting = away || section() === "blog" && drawing.settled();
  if (raf || document.hidden || resting || still.matches) { if (!raf) before = 0; return; }
  raf = requestAnimationFrame(frame);
}

function redraw() { if (drawing) { if (still.matches) drawing.draw(clock); next(); } }

function visit() {
  mark("");
  drawing?.go(section(), ...frameBox(), still.matches);
  redraw();
}

async function open(url, back) {
  let next;
  try {
    const reply = await fetch(url);
    if (!reply.ok) throw reply.status;
    next = new DOMParser().parseFromString(await reply.text(), "text/html");
    if (!next.getElementById("page")) throw "not a page";
  } catch { location.href = url; return; }
  if (!back) history.pushState(null, "", url);
  else if (location.href !== url) return; // the visitor has already moved on
  document.title = next.title;
  page().replaceWith(next.getElementById("page"));
  scrollTo(0, 0);
  const heading = document.querySelector("#page h1");
  heading.tabIndex = -1;
  heading.style.outline = "none";
  heading.focus({ preventScroll: true });
  visit();
}

const links = () => [...document.querySelectorAll("nav a")];
const target = a => a.pathname.split("/").filter(Boolean).pop() ?? "";
const linkTo = name => links().find(a => name && target(a) === name);

// On the home page, a floor and its link light up together.
let marked = "";
function mark(name) {
  if (name === marked) return;
  linkTo(marked)?.classList.remove("under");
  marked = name;
  linkTo(name)?.classList.add("under");
  document.body.classList.toggle("over", !!name);
  drawing?.mark(name);
  redraw();
}
function floorAt(e) {
  if (!drawing || section() !== "home" || !e.target.closest("#drawing, #page") || e.target.closest("a, header")) return "";
  return drawing.at(e.clientX / innerWidth, e.clientY / innerHeight);
}

let shown = location.pathname;
const travel = a => open(a.href).then(() => shown = location.pathname);
addEventListener("click", e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("#page a") ?? linkTo(floorAt(e));
  if (!a || a.origin !== location.origin || a.hash || !a.closest("nav, .name")) return;
  e.preventDefault();
  if (a.pathname !== location.pathname) travel(a);
});
addEventListener("popstate", () => {
  if (location.pathname === shown) return; // only the #menu part changed
  shown = location.pathname;
  open(location.href, true);
});

addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || !drawing) return;
  if (!still.matches) { drawing.turn(1 - 2 * e.clientX / innerWidth); next(); }
  const a = e.target.closest?.("nav a");
  mark(section() !== "home" ? "" : a ? target(a) : floorAt(e));
});
addEventListener("focusin", e => { if (section() === "home" && e.target.matches("nav a")) mark(e.target.ariaCurrent ? "" : target(e.target)); });
addEventListener("focusout", () => mark(""));

addEventListener("keydown", e => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
  const all = links(), at = all.indexOf(document.activeElement);
  // On a section page the arrows scroll the text until the menu is in use.
  if (at < 0 && section() !== "home") return;
  e.preventDefault();
  const from = at < 0 ? all.findIndex(a => a.ariaCurrent) : at;
  all[(from + step + all.length) % all.length].focus();
});

function refit() { if (drawing) { size(); drawing.go(section(), ...frameBox(), true); drawing.draw(clock); next(); } }
addEventListener("resize", refit);
addEventListener("scroll", () => drawing && next(), { passive: true });
document.addEventListener("visibilitychange", () => drawing && next());
still.addEventListener("change", () => drawing && next());
canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(raf); drawing = null; canvas.classList.remove("drawn"); });

try {
  await Promise.all([init(), document.fonts.ready]);
  size();
  drawing = new Drawing(canvas, section(), ...frameBox(), still.matches);
  drawing.draw(clock);
  canvas.classList.add("drawn");
  next();
} catch (e) {
  drawing = null;
  console.warn("The building could not be drawn:", e);
}
