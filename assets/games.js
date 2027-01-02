// Turns the controllers, the keyboard and the mouse on the Games page. The pictures are made at build time by
// figures/pads.mjs, so a step only swaps one block of text for the next, 12 times a second.
// It stops when they leave the screen or the tab is hidden, and never starts for people who ask for less motion.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const STEP = 1000 / 12, QUICK = 1000 / 30;
/** How far from the cursor the characters scatter, and how far they go, in lines. */
const REACH = 5.5, PUSH = 1.5;
/** A character is 0.6 em wide and a line is 1.05 em tall, as in site.css. */
const WIDE = 0.6, TALL = 1.05;

const pads = [...document.querySelectorAll("[data-pad]")].map((el, i) => ({
  el, pre: el.querySelector("pre"), way: i % 2 ? -1 : 1, at: 0, seen: false, over: false, force: 0, x: 0, y: 0, frames: null,
}));
let loading, timer = 0, last = 0, drawn = 0;

function load() {
  return loading ??= fetch("../assets/pads.txt" + new URL(import.meta.url).search).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(text => {
    const all = new Map(text.split("\v").slice(1).map(one => { const [name, ...frames] = one.split("\f"); return [name, frames]; }));
    for (const p of pads) { p.frames = all.get(p.el.dataset.pad); p.at = p.frames.length >> 1; }
    wake();
  }).catch(() => { /* The still picture in the page stays. */ });
}

/** The same picture, with the characters near the cursor pushed away from it. */
function scatter(p) {
  const html = [];
  p.frames[p.at].split("\n").forEach((line, r) => {
    const dy = (r + .5) * TALL - p.y, half = Math.sqrt(Math.max(0, REACH * REACH - dy * dy));
    const from = Math.min(line.length, Math.max(0, Math.ceil((p.x - half) / WIDE - .5))), to = Math.max(from, Math.min(line.length, Math.floor((p.x + half) / WIDE + .5)));
    let near = "";
    for (let c = from; c < to; c++) {
      if (line[c] === " ") { near += " "; continue; }
      const dx = (c + .5) * WIDE - p.x, far = Math.hypot(dx, dy) || .01, push = Math.max(0, 1 - far / REACH) * PUSH * p.force / far;
      near += `<b style="left:${(dx * push).toFixed(2)}em;top:${(dy * push).toFixed(2)}em">${line[c]}</b>`;
    }
    html.push(line.slice(0, from) + near + line.slice(to));
  });
  p.pre.innerHTML = html.join("\n");
}

function tick(now) {
  timer = 0;
  drawn = now;
  const turn = now - last >= STEP - 4;
  if (turn) last = now;
  let quick = false;
  for (const p of pads) {
    if (!p.seen || !p.frames) continue;
    if (turn) {
      if (!p.frames[p.at + p.way]) p.way = -p.way;
      p.at += p.way;
    }
    const was = p.force;
    p.force = p.over ? Math.min(1, p.force + .22) : Math.max(0, p.force - .16);
    if (p.force) { scatter(p); quick = true; }
    else if (was || turn) p.pre.textContent = p.frames[p.at];
  }
  // 30 times a second while characters scatter, 12 otherwise.
  wake(quick);
}
const running = () => !still.matches && !document.hidden && pads.some(p => p.seen && p.frames);
function wake(quick = false) {
  if (timer || !running()) return;
  timer = 1;
  const gap = quick ? QUICK - (performance.now() - drawn) : STEP - (performance.now() - last);
  setTimeout(() => requestAnimationFrame(tick), Math.max(0, gap - 8));
}

const watch = new IntersectionObserver(all => {
  for (const { target, isIntersecting } of all) {
    const p = pads.find(p => p.el === target);
    p.seen = isIntersecting;
    target.classList.toggle("on", isIntersecting);
  }
  if (!still.matches && pads.some(p => p.seen)) load().then(() => wake());
});
for (const p of pads) {
  watch.observe(p.el);
  const aim = e => {
    const box = p.pre.getBoundingClientRect(), em = parseFloat(getComputedStyle(p.pre).fontSize);
    p.x = (e.clientX - box.left) / em; p.y = (e.clientY - box.top) / em; p.over = true;
  };
  p.el.addEventListener("pointermove", aim);
  p.el.addEventListener("pointerdown", aim);
  for (const end of ["pointerleave", "pointercancel"]) p.el.addEventListener(end, () => { p.over = false; });
}
document.addEventListener("visibilitychange", () => wake());
still.addEventListener("change", () => { if (pads.some(p => p.seen)) load().then(() => wake()); });
