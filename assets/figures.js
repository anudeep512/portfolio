// Sets the machines moving. The pages read fine without this file; the drawings are already in the HTML.
// Nothing runs until a machine is on screen, and each one stops as soon as it has nothing left to do.
import { PHOTOS, GRID, NODES, EDGES } from "./data.js"; // written by figures/build.mjs

const still = matchMedia("(prefers-reduced-motion: reduce)");
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const clamp = v => Math.min(1, Math.max(0, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };

/** One drawing on the page, with the tools to move its parts in its own three directions. */
class Machine {
  constructor(card) {
    this.card = card;
    this.readout = card.querySelector("[data-readout]");
    this.svg = card.querySelector("svg");
    const [ox, oy, ...axes] = this.svg.dataset.axes.split(" ").map(Number);
    this.o = [ox, oy];
    this.axes = [axes.slice(0, 2), axes.slice(2, 4), axes.slice(4, 6)];
  }
  one(q) { return this.card.querySelector(q); }
  all(q) { return [...this.card.querySelectorAll(q)]; }
  shift(x, y, z) { return [0, 1].map(i => this.axes[0][i] * x + this.axes[1][i] * y + this.axes[2][i] * z); }
  at(x, y, z) { const s = this.shift(x, y, z); return [this.o[0] + s[0], this.o[1] + s[1]]; }
  path(points) { return "M" + points.map(p => this.at(...p).map(n => n.toFixed(1)).join(" ")).join("L"); }
  move(el, x, y, z) { el.setAttribute("transform", `translate(${this.shift(x, y, z).map(n => n.toFixed(2)).join(" ")})`); }
  /** Where a click lands on the horizontal plane at height z. */
  ground(e, z) {
    const m = this.svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    const [ox, oy] = this.at(0, 0, z), [[a, b], [c, d]] = this.axes, u = p.x - ox, v = p.y - oy, det = a * d - b * c;
    return [(u * d - v * c) / det, (a * v - b * u) / det];
  }
  say(text) { if (this.readout.textContent !== text) this.readout.textContent = text; }
  /** Runs step(seconds) every frame until it returns false. A new run replaces the old one. */
  run(step, wanted) { this.step = step; this.clock = 0; if (still.matches && !wanted) { this.clock = 1e3; step(1e3); this.step = null; } else wake(); }
  press(el, z = -3) { this.move(el, 0, 0, z); setTimeout(() => this.move(el, 0, 0, 0), 160); }
}

// Mouse, touch and keyboard all count as a press.
function onPress(el, act) {
  el.addEventListener("click", act);
  el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(e); } });
}

const setups = {
  stream(m) {
    const LANES = [-66, -20, 26], HEAD = -72, OUT = 32, END = 89, SPEED = 34, GAP = 1.5;
    const feeds = LANES.map((_, n) => m.one(`[data-lane="${n}"]`)), outs = LANES.map((_, n) => m.one(`[data-out="${n}"]`));
    const heads = LANES.map((_, n) => m.one(`[data-head="${n}"]`)), join = m.one("[data-collector]");
    const levels = m.all("[data-level]").map(el => ({ el, p: el.dataset.level.split(" ").map(Number) }));
    // Which records pass the filter is fixed by their number, so the two counts always agree with what is drawn.
    const kept = id => (id * 2654435761 >>> 0) % 100 < 58;
    const pool = new Map();
    const record = key => {
      if (!pool.has(key)) {
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("class", "red-solid");
        g.innerHTML = '<use href="#rec"/><use href="#cap"/>';
        pool.set(key, g);
      }
      return pool.get(key);
    };
    let paused = false, base = 16;
    const passAt = (HEAD + 166) / SPEED, filterAt = (14 + 166) / SPEED, exitAt = (OUT - 6 + 166) / SPEED, joinAt = (END + 166) / SPEED;
    const draw = t => {
      const want = new Set(), press = [0, 0, 0];
      let seen = 0, passed = 0, stored = 0;
      LANES.forEach((y, n) => {
        const reach = joinAt + (y + 80) / SPEED, first = n * GAP / 3;
        const count = Math.floor((t - first) / GAP) + 1;
        for (let i = 0; i < count; i++) {
          const id = i * 3 + n, age = t - first - i * GAP;
          if (age > filterAt) { seen++; if (kept(id)) passed++; }
          if (kept(id) && age >= reach) stored++;
          if (age >= reach || !kept(id) && age > filterAt) continue;
          const el = record(id), x = -166 + age * SPEED;
          const home = age >= joinAt ? join : age >= exitAt ? outs[n] : age < filterAt ? feeds[n] : null;
          if (!home) continue;
          want.add(id);
          if (el.parentNode !== home) home.append(el);
          el.lastChild.setAttribute("visibility", age > passAt ? "visible" : "hidden");
          m.move(el, Math.min(x, END), age >= joinAt ? y - (age - joinAt) * SPEED : y, age >= joinAt ? -4 : 0);
          const near = Math.abs(age - passAt);
          if (near < .26) press[n] = Math.max(press[n], 1 - near / .26);
        }
      });
      for (const [id, el] of pool) if (!want.has(id)) { el.remove(); pool.delete(id); }
      heads.forEach((h, n) => m.move(h, 0, 0, -9.5 * ease(press[n])));
      levels.forEach(({ el, p: [x0, y0, x1, y1] }, i) => {
        const full = (stored + i * 13) % 40 / 40, rise = m.axes[2][1] * (4 + 43 * full), d = `M${x0} ${y0}L${x1} ${y1}V${(y1 + rise).toFixed(1)}L${x0} ${(y0 + rise).toFixed(1)}Z`;
        if (el.getAttribute("d") !== d) el.setAttribute("d", d);
      });
      m.say(`${seen} in, ${passed} kept`);
      return !paused;
    };
    const go = () => m.run(t => draw(last = t + base), true);
    let last = base;
    draw(base);
    const pause = m.one("[data-pause]");
    pause.addEventListener("click", () => { paused = !paused; pause.textContent = paused ? "Play" : "Pause"; if (!paused) { base = last; go(); } });
    if (still.matches) { paused = true; pause.textContent = "Play"; }
    return paused ? null : go;
  },

  glasses(m) {
    const steps = range(3, i => m.one(`[data-step="${i}"]`)), rows = range(3, i => m.one(`[data-row="${i}"]`)), arm = m.one("[data-arm]"), button = m.one("[data-button]");
    let approved = false;
    const lift = a => arm.setAttribute("d", m.path([[-27, 19, 21], [-27, 19 + 25 * Math.cos(a), 21 + 25 * Math.sin(a)]]));
    const waiting = () => { approved = false; lift(0); steps.forEach(s => m.move(s, 0, 0, 0)); rows.forEach(r => r.classList.remove("done")); m.say("0 of 3 steps run, waiting for you"); };
    const toggle = () => {
      m.press(button);
      if (approved) { m.step = null; return waiting(); }
      approved = true;
      m.run(t => {
        lift(1.35 * ease(t / .5));
        // Step 1 stands nearest the gate and ends up furthest along.
        steps.forEach((s, i) => m.move(s, 120 * ease((t - .5 - i * .75) / 1.2), 0, 0));
        const done = range(3, i => t > 1.6 + i * .75);
        done.forEach((d, i) => rows[i].classList.toggle("done", d));
        m.say(`Approved, ${done.filter(Boolean).length} of 3 steps run`);
        return t < 3.3;
      });
    };
    onPress(button, toggle);
    onPress(m.one("[data-key]"), toggle);
    onPress(m.one("[data-locked]"), () => m.say("Payments are blocked, approved or not"));
    waiting();
  },

  diffusion(m) {
    const flaps = m.all("[data-flap]"), carriage = m.one("[data-carriage]"), keys = m.all("[data-style]");
    const LINES = { past: "she walked home", present: "she walks home", future: "she will walk home" }, NOISE = "abcdefghijklmnopqrstuvwxyz";
    const settle = range(18, i => .3 + .62 * ((i * 7 + 3) % 18) / 17);
    const go = style => {
      keys.forEach(k => { const on = k.dataset.style === style; m.move(k.querySelector("[data-cap]"), 0, 0, on ? -3 : 0); k.classList.toggle("on", on); });
      const line = LINES[style], text = line.padStart(Math.ceil((18 + line.length) / 2)).padEnd(18);
      let shown = -1;
      m.run(t => {
        const p = clamp(t / 3.4), tick = Math.floor(t * 14);
        m.move(carriage, 256 * p, 0, 0);
        if (tick !== shown || p === 1) flaps.forEach((f, i) => {
          const done = p >= settle[i];
          f.textContent = done ? text[i].trim() : NOISE[(tick * 7 + i * 11 + tick * i) % 26];
          f.classList.toggle("noise", !done);
        });
        shown = tick;
        m.say(p < 1 ? `Step ${Math.round(1000 * p)} of 1,000` : `Done, ${style} tense`);
        return p < 1;
      });
    };
    keys.forEach(k => onPress(k, () => go(k.dataset.style)));
    return () => go("past");
  },

  photos(m) {
    const prints = m.all("[data-print]"), eye = m.one("[data-eye]"), keys = m.all("[data-search]"), up = prints.map(() => 0);
    const go = word => {
      keys.forEach(k => { const on = k.dataset.search === word; m.move(k.querySelector("[data-cap]"), 0, 0, on ? -3 : 0); k.classList.toggle("on", on); });
      const from = [...up], hit = PHOTOS.map(p => !p.locked && p.tags.includes(word)), found = hit.filter(Boolean).length;
      m.run(t => {
        m.move(eye, 246 * (t < 1.9 ? ease(t / 1.9) : 1 - ease((t - 1.9) / .9)), 0, 0);
        prints.forEach((p, i) => { const k = ease((t - .15 - i * .26) / .4); up[i] = from[i] + ((hit[i] ? 15 : 0) - from[i]) * k; m.move(p, 0, 0, up[i]); });
        m.say(t < 1.9 ? `Looking for "${word}"` : `"${word}": ${found} of 6, locked folder skipped`);
        return t < 2.8;
      });
    };
    keys.forEach(k => onPress(k, () => go(k.dataset.search)));
    return () => go("beach");
  },

  concurrx(m) {
    const blocks = m.all("[data-work]"), lamps = m.all("[data-lamp]"), done = m.all("[data-done]"), pointer = m.one("[data-pointer]"), tracks = m.all("[data-thread]");
    const COUNTS = [1, 2, 4, 8]; let at = 2, built = false;
    const turn = i => { const a = 2.2 - i * .72; pointer.setAttribute("d", m.path([[-132 + 2 * Math.cos(a), 20 + 2 * Math.sin(a), 16], [-132 + 8 * Math.cos(a), 20 + 8 * Math.sin(a), 16]])); };
    turn(at);
    [...lamps, ...done].forEach(l => l.classList.add("off"));
    const go = () => {
      const n = COUNTS[at], rounds = 8 / n, wait = built ? .2 : 1.6, each = .95;
      m.run(t => {
        lamps.forEach((l, i) => l.classList.toggle("off", !built && t < .3 + i * .33));
        blocks.forEach((b, i) => {
          const k = (t - wait) / each - Math.floor(i / n);
          m.move(b, 146 * ease(k), 0, 0);
          done[i].classList.toggle("off", k < 1);
          tracks[i].classList.toggle("busy", k > 0 && k < 1);
        });
        const round = Math.min(rounds, Math.max(0, Math.floor((t - wait) / each) + 1)), over = t > wait + rounds * each;
        m.say(t < wait ? built ? `${n} ${n > 1 ? "threads" : "thread"}` : "Compiling" : `${n} ${n > 1 ? "threads" : "thread"}, 8 tasks, ${over ? "done in" : "round"} ${round}${over ? rounds > 1 ? " rounds" : " round" : ` of ${rounds}`}`);
        if (over) built = true;
        return !over;
      });
    };
    onPress(m.one("[data-dial]"), () => { at = (at + 1) % 4; turn(at); built = true; go(); });
    return go;
  },

  riscv(m) {
    const bits = m.all("[data-bit]"), asm = m.one("[data-asm]"), hex = m.one("[data-hex]"), fields = m.one("[data-fields]"), nibbles = m.all("[data-nibble]");
    const EXAMPLES = [0x007201b3, 0x00533623, 0x00c50493, 0x100004b7, 0x00c0006f, 0x00720863]; let at = 0, word = EXAMPLES[0];
    const [X, Y] = m.axes;
    const show = () => {
      const w = word >>> 0, r = decode(w);
      bits.forEach((b, i) => { const on = w >>> 31 - i & 1; m.move(b.querySelector("[data-cap]"), 0, on ? -5.6 : 0, 0); b.classList.toggle("red-solid", !!on); b.setAttribute("aria-checked", !!on); });
      asm.textContent = r.text;
      hex.textContent = "0x" + w.toString(16).padStart(8, "0");
      nibbles.forEach((n, i) => n.textContent = (w >>> 28 - i * 4 & 15).toString(16));
      let lines = "", words = "", x = -160;
      for (const [name, size] of r.fields) {
        const a = x + 1.4, b = x + size * 10 - 1.4, [tx, ty] = m.at((a + b) / 2, 37.5, 12);
        lines += m.path([[a, 25.6, 12], [a, 28.6, 12], [b, 28.6, 12], [b, 25.6, 12]]);
        words += `<text class="iso-face-text" data-tone="hi" text-anchor="middle" font-size="7.4" transform="matrix(${[...X, ...Y, tx, ty].join(" ")})">${name}</text>`;
        x += size * 10;
      }
      fields.innerHTML = `<path class="iso-line" data-tone="hi" d="${lines}"/>${words}`;
      m.say(`${r.kind}: ${r.text}`);
    };
    bits.forEach((b, i) => {
      const flip = () => { word ^= 1 << 31 - i; show(); };
      onPress(b, flip);
      b.addEventListener("keydown", e => { const to = bits[i + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? NaN)]; if (to) { e.preventDefault(); b.tabIndex = -1; to.tabIndex = 0; to.focus(); } });
    });
    onPress(m.one("[data-next]"), () => { word = EXAMPLES[at = (at + 1) % EXAMPLES.length]; show(); });
    show();
  },

  sudoku(m) {
    const cells = GRID.flat(), texts = m.all("[data-cell]"), lamps = m.all("[data-check]"), S = 15, THREADS = 3;
    const marks = [m.all("[data-row]"), m.all("[data-col]"), m.all("[data-box]")];
    const members = (kind, i) => range(9, j => kind === 0 ? i * 9 + j : kind === 1 ? j * 9 + i : Math.floor(i / 3) * 27 + i % 3 * 3 + Math.floor(j / 3) * 9 + j % 3);
    let wrong = null;
    marks.flat().forEach(g => g.setAttribute("visibility", "hidden"));
    const go = () => {
      lamps.forEach(l => l.classList.remove("ok", "bad"));
      m.run(t => {
        const turn = Math.floor(t / .3), over = turn > 9;
        marks.forEach((set, kind) => set.forEach(g => {
          g.setAttribute("visibility", turn < 9 ? "visible" : "hidden");
          if (turn < 9) m.move(g, kind === 0 ? 0 : kind === 1 ? turn * S : turn % 3 * S * 3, kind === 0 ? turn * S : kind === 1 ? 0 : Math.floor(turn / 3) * S * 3, 0);
        }));
        let failed = 0;
        lamps.forEach((l, i) => {
          if (i % 9 >= turn) return;
          const good = new Set(members(Math.floor(i / 9), i % 9).map(c => cells[c])).size === 9;
          l.classList.add(good ? "ok" : "bad");
          failed += !good;
        });
        m.say(over ? failed ? `Not valid, ${failed} of 27 checks failed` : "Valid, 27 of 27 checks passed" : `${THREADS} threads, ${Math.min(27, turn * THREADS)} of 27 checks`);
        return !over;
      });
    };
    m.all("[data-hit]").forEach((h, i) => h.addEventListener("click", () => {
      const solved = GRID.flat();
      const same = wrong === i;
      if (wrong !== null) { cells[wrong] = solved[wrong]; texts[wrong].textContent = solved[wrong]; texts[wrong].classList.remove("bad"); }
      wrong = same ? null : i;
      if (!same) { cells[i] = solved[i] % 9 + 1; texts[i].textContent = cells[i]; texts[i].classList.add("bad"); }
      go();
    }));
    return go;
  },

  querer(m) {
    const drawer = m.one('[data-drawer="comments"]'), slip = m.one("[data-slip]"), rod = m.one("[data-rod]"), digits = m.all("[data-digit]"), button = m.one("[data-button]");
    const inside = m.one("[data-inside]"), cheek = m.one("[data-cheek]"); let count = 0;
    const open = d => {
      m.move(drawer, 0, d, 0);
      // The drawer moves as one piece, so its inside is redrawn to stop where the cabinet starts.
      const x0 = -79, x1 = -23, z = 82, b = 10 - d;
      inside.setAttribute("d", d > .5 ? m.path([[x0, b, z], [x1, b, z], [x1, 10, z], [x0, 10, z]]) + "Z" : "");
      cheek.setAttribute("d", d > .5 ? m.path([[x1, b, 67], [x1, 10, 67], [x1, 10, z], [x1, b, z]]) + "Z" : "");
    };
    const write = () => digits.forEach((d, i) => d.textContent = String(count).padStart(3, "0")[i]);
    open(0);
    const go = () => {
      m.press(button);
      count = (count + 1) % 1000;
      const to = count;
      digits.forEach((d, i) => d.textContent = String(to - 1).padStart(3, "0")[i]);
      m.run(t => {
        open(30 * (ease(t / .5) - ease((t - 1.5) / .5)));
        slip.setAttribute("opacity", t > .45 && t < 1.85 ? 1 : 0);
        m.move(slip, 0, -8, 46 * (1 - ease((t - .5) / .7)));
        m.move(rod, 0, 0, -9 * (ease((t - 1.9) / .25) - ease((t - 2.3) / .35)));
        if (t > 2.15) write();
        m.say(t < 1.9 ? "INSERT INTO comments" : t < 2.6 ? "Trigger: insert_comments" : `total_number_comments = ${to}`);
        return t < 2.7;
      });
    };
    onPress(button, go);
    m.say("Waiting for a comment");
    return go;
  },

  search(m) {
    const near = NODES.map(() => []);
    for (const [a, b] of EDGES) { near[a].push(b); near[b].push(a); }
    const walkers = m.all("[data-walker]"), flag = m.one("[data-flag]"), trails = m.one("[data-trails]"), nodes = m.all("[data-node]");
    const byName = Object.fromEntries(nodes.map(n => [n.dataset.node, n])), START = [...NODES.keys()].sort((a, b) => NODES[a][0] - NODES[b][0]);
    const starts = [START[0], START[9], START.at(-10), START.at(-1)];
    const go = q => {
      const far = i => Math.hypot(NODES[i][0] - q[0], NODES[i][1] - q[1]);
      const routes = starts.map(s => { const r = [s]; for (;;) { const best = near[r.at(-1)].reduce((a, b) => far(b) < far(a) ? b : a, r.at(-1)); if (best === r.at(-1)) return r; r.push(best); } });
      const ends = routes.map(r => r.at(-1)), won = ends.reduce((a, b) => far(b) < far(a) ? b : a), exact = [...NODES.keys()].reduce((a, b) => far(b) < far(a) ? b : a);
      const longest = Math.max(...routes.map(r => r.length - 1)), hop = Math.min(.55, 3.2 / longest);
      m.move(flag, q[0], q[1], 0);
      nodes.forEach(n => n.classList.remove("red-solid"));
      m.run(t => {
        const at = Math.min(t / hop, longest);
        let d = "";
        routes.forEach((r, i) => {
          const s = Math.min(at, r.length - 1), k = Math.min(Math.floor(s), Math.max(0, r.length - 2)), f = r.length > 1 ? ease(s - k) : 0;
          const a = NODES[r[k]], b = NODES[r[Math.min(k + 1, r.length - 1)]], p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
          // Walkers that end on the same pin stack up.
          const below = ends.slice(0, i).filter(e => e === ends[i]).length;
          m.move(walkers[i], p[0], p[1], 14 * Math.sin(Math.PI * f) + (s >= r.length - 1 ? below * 3.4 : 0));
          d += m.path([...r.slice(0, k + 1).map(n => [...NODES[n], 8.3]), [...p, 8.3]]);
        });
        trails.setAttribute("d", d);
        const over = t >= longest * hop;
        if (over) byName[won].classList.add("red-solid");
        m.say(over ? `${won === exact ? "Nearest pin found" : "Close, but a nearer pin exists"}, ${longest} hops at most` : `4 threads, hop ${Math.min(longest, Math.floor(at) + 1)}`);
        return !over;
      });
    };
    m.one(".draw").addEventListener("click", e => { const [x, y] = m.ground(e, 8); if (Math.abs(x) < 140 && y > -78 && y < 68) go([x, y]); });
    walkers.forEach((w, i) => m.move(w, ...NODES[starts[i]], 0));
    return () => go([36, -8]);
  },
};

// The part of the instruction set that the original C++ program reads.
function decode(w) {
  const bits = (hi, lo) => w >>> lo & 2 ** (hi - lo + 1) - 1, signed = (v, n) => v >= 2 ** (n - 1) ? v - 2 ** n : v;
  const op = bits(6, 0), rd = "x" + bits(11, 7), f3 = bits(14, 12), rs1 = "x" + bits(19, 15), rs2 = "x" + bits(24, 20), f7 = bits(31, 25), imm = signed(bits(31, 20), 12);
  const R = [["funct7", 7], ["rs2", 5], ["rs1", 5], ["funct3", 3], ["rd", 5], ["opcode", 7]], I = [["immediate", 12], ["rs1", 5], ["funct3", 3], ["rd", 5], ["opcode", 7]];
  const S = [["imm", 7], ["rs2", 5], ["rs1", 5], ["funct3", 3], ["imm", 5], ["opcode", 7]], U = [["immediate", 20], ["rd", 5], ["opcode", 7]];
  const out = (kind, fields, name, rest) => name ? { kind, fields, text: `${name}  ${rest}` } : { kind, fields, text: "invalid" };
  switch (op) {
    case 0x33: return out("R format", R, { 0: { 0: "add", 1: "sll", 4: "xor", 5: "srl", 6: "or", 7: "and" }, 32: { 0: "sub", 5: "sra" } }[f7]?.[f3], `${rd}, ${rs1}, ${rs2}`);
    case 0x13: {
      const f6 = bits(31, 26), shift = f3 === 1 && !f6 ? "slli" : f3 === 5 ? { 0: "srli", 16: "srai" }[f6] : null;
      return out("I format", I, { 0: "addi", 4: "xori", 6: "ori", 7: "andi" }[f3] ?? shift, `${rd}, ${rs1}, ${shift ? bits(25, 20) : imm}`);
    }
    case 0x03: return out("I format", I, ["lb", "lh", "lw", "ld", "lbu", "lhu", "lwu"][f3], `${rd}, ${imm}(${rs1})`);
    case 0x23: return out("S format", S, ["sb", "sh", "sw", "sd"][f3], `${rs2}, ${signed(f7 << 5 | bits(11, 7), 12)}(${rs1})`);
    case 0x63: return out("B format", S, ["beq", "bne", , , "blt", "bge", "bltu", "bgeu"][f3], `${rs1}, ${rs2}, ${signed(bits(31, 31) << 12 | bits(7, 7) << 11 | bits(30, 25) << 5 | bits(11, 8) << 1, 13)}`);
    case 0x6f: return out("J format", U, "jal", `${rd}, ${signed(bits(31, 31) * 2 ** 20 + (bits(19, 12) << 12 | bits(20, 20) << 11 | bits(30, 21) << 1), 21)}`);
    case 0x67: return out("I format", I, f3 ? null : "jalr", `${rd}, ${imm}(${rs1})`);
    case 0x37: return out("U format", U, "lui", `${rd}, 0x${bits(31, 12).toString(16)}`);
  }
  return { kind: "Not an instruction", fields: [["no match", 25], ["opcode", 7]], text: "invalid" };
}

// One clock for the page. It only ticks while a machine on screen has work to do.
const shown = new Set();
let raf = 0, before = 0;
function wake() { if (!raf && !document.hidden) { before = 0; raf = requestAnimationFrame(tick); } }
function tick(now) {
  raf = 0;
  const gap = before ? Math.min(now - before, 100) / 1000 : 0;
  before = now;
  let busy = false;
  for (const m of shown) if (m.step) { m.clock += gap; const step = m.step; if (step(m.clock) === false && m.step === step) m.step = null; busy ||= !!m.step; }
  if (busy) raf = requestAnimationFrame(tick);
}
document.addEventListener("visibilitychange", wake);

const machines = new Map();
const watch = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    const m = machines.get(target);
    if (!isIntersecting) { shown.delete(m); continue; }
    shown.add(m);
    if (m.first) { const first = m.first; m.first = null; first(); }
    wake();
  }
}, { threshold: .3 });
for (const card of document.querySelectorAll("[data-fig]")) {
  const m = new Machine(card);
  machines.set(card, m);
  m.first = setups[card.dataset.fig](m) ?? null;
  watch.observe(card);
}
