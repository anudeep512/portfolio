// Turns the PC on the Games page. The still drawing is in the page already. Nothing more is fetched until somebody
// comes near it, and nothing is drawn unless it is turning or a part lights up.
const find = () => document.querySelector(".rig .draw");
// Somebody may have left for another page while this file was loading. Then it waits until they're back.
const draw = find() ?? await new Promise(done => document.addEventListener("newpage", () => find() && done(find())));
const rig = draw.closest(".rig"), still = draw.querySelector("svg");
const list = rig.querySelector(".parts"), hint = rig.querySelector(".hint"), before = hint.textContent;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const NAMES = ["", ...[...list.children].map(row => row.dataset.part)];
// Every colour a part can have, by its name in figures.css. Dots and the glass are see-through.
const INKS = ["s0", "s1", "s2", "s3", "top", "hi", "mid", "lo", "faint", "ink-f", "crt", "face", "grey", "lamp", "glass", "halo", "dot", "white"];
const inkOf = name => INKS.indexOf({ ink: "ink-f", pane: "glass" }[name] ?? name);
const LOW = 5, HIGH = 42; // How far down and up you can look at it from, in degrees.

const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); };

/** Turns the list of parts into triangles and lines. Lines know the 2 faces they sit between. */
function build(model) {
  const faces = { under: [], solid: [], over: [] }, lines = [], words = [];
  let part = 0, lift = 0, painted = [];
  const point = (to, p, n, ink, extra = [0, 0, 0]) => to.push(...p, ...n, ...extra, ink, part, lift);
  const fan = (to, ring, n, ink) => { for (let i = 2; i < ring.length; i++) for (const p of [ring[0], ring[i - 1], ring[i]]) point(to, p, n, ink); };
  const none = [0, 0, 0];
  const edge = (a, b, n1, n2, outline, crease) => lines.push(...a, ...b, ...n1, ...n2, outline, crease, part, lift);
  const path = (points, tone) => { for (let i = 1; i < points.length; i++) edge(points[i - 1], points[i], none, none, inkOf(tone), -1); };
  /** A straight solid between 2 equal rings. `kind` picks the shading: -1 upright, -2 any other way round. */
  const prism = (low, high, kind, tone, crease) => {
    const up = unit(sub(high[0], low[0])), down = up.map(v => -v), count = low.length, mid = low.reduce((s, p) => s.map((v, i) => v + p[i] / count), none);
    const sides = low.map((p, i) => { const q = low[(i + 1) % count], n = unit(cross(sub(q, p), up)); return n[0] * (p[0] - mid[0]) + n[1] * (p[1] - mid[1]) + n[2] * (p[2] - mid[2]) < 0 ? n.map(v => -v) : n; });
    fan(faces.solid, high, up, kind); fan(faces.solid, low, down, kind);
    const t = inkOf(tone), c = inkOf(crease);
    low.forEach((p, i) => {
      const j = (i + 1) % count, n = sides[i];
      fan(faces.solid, [p, low[j], high[j], high[i]], n, kind);
      edge(high[i], high[j], up, n, t, c); edge(p, low[j], down, n, t, c);
      edge(p, high[i], sides[(i + count - 1) % count], n, t, -1);
    });
  };
  const frame = axis => { const a = unit(axis), u = unit(cross(Math.abs(a[2]) > .9 ? [1, 0, 0] : [0, 0, 1], a)); return [a, u, cross(a, u)]; };
  const ring = (at, u, v, r, steps) => Array.from({ length: steps }, (_, i) => { const t = i / steps * 2 * Math.PI, c = Math.cos(t) * r, s = Math.sin(t) * r; return at.map((w, j) => w + u[j] * c + v[j] * s); });
  const add = {
    box(x, y, z, w, d, h, r, steps, tone, crease) {
      const plan = [], n = r > 0 ? steps : 0;
      [[x + w - r, y + r], [x + w - r, y + d - r], [x + r, y + d - r], [x + r, y + r]].forEach(([cx, cy], side) => {
        for (let i = 0; i <= n; i++) { const a = (side - 1 + (n ? i / n : .5)) * Math.PI / 2; plan.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      });
      prism(plan.map(p => [...p, z]), plan.map(p => [...p, z + h]), -1, tone, crease);
    },
    disc(at, axis, r, t, steps, tone) {
      const [a, u, v] = frame(axis);
      prism(ring(at, u, v, r, steps), ring(at.map((w, i) => w + a[i] * t), u, v, r, steps), -2, tone, "faint");
    },
    pipe(route, r, tone) {
      const steps = 20, ways = route.map((p, i) => unit(sub(route[Math.min(i + 1, route.length - 1)], route[Math.max(i - 1, 0)])));
      let u = frame(ways[0])[1];
      const rings = route.map((p, i) => { const v = unit(cross(ways[i], u)); u = cross(v, ways[i]); return ring(p, u, v, r, steps); });
      const out = (i, s) => unit(sub(rings[i][s % steps], route[i]));
      for (let i = 1; i < route.length; i++) for (let s = 0; s < steps; s++) {
        const e = (s + 1) % steps, quad = [[i - 1, s], [i - 1, e], [i, e], [i, s]];
        for (const at of [0, 1, 2, 0, 2, 3]) { const [j, q] = quad[at]; point(faces.solid, rings[j][q], out(j, q), -3, ways[j]); }
        const flat = q => unit(out(i, q).map((v, j) => v + out(i, q + 1)[j]));
        edge(rings[i - 1][s], rings[i][s], flat(s + steps - 1), flat(s), inkOf(tone), -1);
      }
      for (const [i, sign] of [[0, -1], [route.length - 1, 1]]) fan(faces.solid, rings[i], ways[i].map(v => v * sign), 2);
    },
    flat(points, fill) {
      // Shapes painted on one face lie in the order they were added: each goes just above the ones it covers.
      const middle = points[0].map((_, j) => points.reduce((sum, p) => sum + p[j], 0) / points.length);
      const under = painted.filter(({ low, high }) => middle.every((v, j) => v > low[j] - .5 && v < high[j] + .5));
      const layer = Math.max(0, ...under.map(shape => shape.layer)) + 1;
      painted.push({ layer, low: points[0].map((_, j) => Math.min(...points.map(p => p[j]))), high: points[0].map((_, j) => Math.max(...points.map(p => p[j]))) });
      lift = layer * .15;
      const to = faces[fill === "halo" ? "under" : fill === "pane" ? "over" : "solid"];
      // Triangles from the middle, because thin ones from a corner flicker.
      points.forEach((p, i) => { for (const q of [middle, p, points[(i + 1) % points.length]]) point(to, q, none, inkOf(fill)); });
    },
    line: path,
    dots(points, size) { for (const p of points) edge(p, p, none, none, inkOf("dot"), size); },
    text(where, at, text, size, anchor, tone) { words.push({ where, at, text, size, anchor, ink: inkOf(tone), part }); },
  };
  for (const [kind, name, ...rest] of model.solid) {
    part = Math.max(0, NAMES.indexOf(name));
    if (["box", "disc", "pipe"].includes(kind)) { lift = 0; painted = []; }
    add[kind](...rest);
  }
  return { faces, lines, words };
}

/** Writes every word once on a hidden sheet and lays it on its face. */
async function letter({ words, faces }) {
  const family = getComputedStyle(document.body).fontFamily, size = 56, row = 76, sheet = document.createElement("canvas"), pen = sheet.getContext("2d");
  await document.fonts.load(`${size}px ${family}`).catch(() => {});
  sheet.width = 1024; sheet.height = 1024;
  pen.font = `${size}px ${family}`; pen.fillStyle = "#fff"; pen.textBaseline = "alphabetic";
  words.forEach(({ where, at, text, size: high, anchor, ink, part }, i) => {
    const wide = pen.measureText(text).width, y = (i + 1) * row - 18, s = high / size;
    pen.fillText(text, 4, y);
    const along = where === "side" ? [0, -1, 0] : [1, 0, 0], down = where === "top" ? [0, 1, 0] : [0, 0, -1], from = anchor === "middle" ? -wide / 2 : 0;
    const corner = (u, v) => [at.map((w, j) => w + along[j] * (from + u) * s + down[j] * v * s), [(u + 4) / 1024, (y + v) / 1024, 1]];
    const [a, b, c, d] = [corner(-4, -56), corner(wide + 4, -56), corner(wide + 4, 16), corner(-4, 16)];
    for (const [p, uv] of [a, b, c, a, c, d]) faces.over.unshift(...p, 0, 0, 0, ...uv, ink, part, .9);
  });
  return sheet;
}

const COMMON = `#version 300 es
precision highp float; uniform vec3 right, down, view; uniform vec2 origin, size; uniform float scale; uniform int lit; uniform vec4 inks[${INKS.length}], reds[${INKS.length}];
vec4 place(vec3 p, float lift) { vec2 s = (origin + scale * vec2(dot(p, right), dot(p, down))) / size * 2. - 1.; return vec4(s.x, -s.y, -(dot(p, view) + lift) / 320., 1); }
vec4 inkOf(int i, float part) { return lit > 0 && int(part) == lit ? reds[i] : inks[i]; }`;
// The shading steps are the ones the still drawing uses, so the swap can't be seen.
const FACE_V = `${COMMON}
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 extra; layout(location=3) in vec3 kind;
flat out vec4 ink, shade, shine; flat out float part; flat out int how; out vec2 across; out vec3 uv;
void main() {
  gl_Position = place(p, kind.z); part = kind.y; uv = extra; across = vec2(0); how = 0;
  vec3 light = normalize(vec3(-right.x, -right.y, 0));
  int i = int(kind.x);
  if (i == -1) i = n.z > .5 ? 4 : clamp(int(floor((dot(n, light) + 1.) * 2.)), 0, 3);
  else if (i == -2) { float s = dot(n, normalize(light + vec3(0, 0, 1.2))); i = s < .2 ? 0 : s < .42 ? 1 : s < .62 ? 2 : 3; }
  else if (i == -3) { how = 1; i = 2; vec2 way = normalize(vec2(dot(extra, right), dot(extra, down)) + 1e-5), side = vec2(-way.y, way.x); across = vec2(dot(vec2(dot(n, right), dot(n, down)), side), dot(side, vec2(-.55, -.835))); }
  else if (extra.z > 0.) how = 2;
  ink = inkOf(i, part); shine = inkOf(4, part); shade = inkOf(0, part);
}`;
const FACE_F = `#version 300 es
precision highp float; uniform bool pick; uniform sampler2D sheet; flat in vec4 ink, shade, shine; flat in float part; flat in int how; in vec2 across; in vec3 uv; out vec4 o;
void main() {
  if (pick) { o = vec4(part / 255., 0, 0, 1); return; }
  o = ink;
  if (how == 1) o = abs(across.x - .44 * across.y) < .24 ? shine : abs(across.x + .62 * across.y) < .2 ? shade : ink;
  if (how == 2) o *= texture(sheet, uv.xy).a;
}`;
const LINE_V = `${COMMON}
uniform vec2 pixels; uniform float ratio;
layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in vec3 n1; layout(location=3) in vec3 n2; layout(location=4) in vec4 kind;
flat out vec4 ink; flat out float half_; out float off;
void main() {
  bool free = dot(n1, n1) == 0., one = dot(n1, view) > 1e-4, two = dot(n2, view) > 1e-4, dot_ = free && kind.y > 0.;
  int i = int(free || one != two ? kind.x : one ? kind.y : -1.);
  if (i < 0) { gl_Position = vec4(2, 2, 2, 1); return; }
  ink = inkOf(i, kind.z); half_ = (dot_ ? kind.y * 1.6 : i == 5 ? 1. : .7) * ratio * .5;
  float lift = kind.w + (free ? .2 : one != two ? .8 : .3);
  vec4 from = place(a, lift), to = place(b, lift);
  vec2 way = (to.xy - from.xy) * pixels * .5; float far = length(way); way = far > 1e-4 ? way / far : vec2(1, 0);
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; off = c.y * (half_ + 1.);
  gl_Position = c.x < 0. ? from : to;
  gl_Position.xy += (way * c.x * half_ + vec2(-way.y, way.x) * off) / pixels * 2.;
}`;
const LINE_F = `#version 300 es
precision highp float; flat in vec4 ink; flat in float half_; in float off; out vec4 o;
void main() { o = ink * clamp(half_ + .5 - abs(off), 0., min(1., half_ * 2.)); }`;

let scene, loading, on = "", azimuth, elevation, spin = 0, tilt = 0, last = 0, queued = 0, colours;
const ask = () => { if (scene && !queued) queued = requestAnimationFrame(frame); };

async function load() {
  const model = await (await fetch(new URL("./pc.json" + new URL(import.meta.url).search, import.meta.url))).json();
  const shape = build(model), sheet = await letter(shape);
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true });
  if (!gl) throw new Error("No WebGL");
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = {};
    return { use: () => gl.useProgram(p), at: name => at[name] ??= gl.getUniformLocation(p, name) };
  };
  const buffer = (data, sizes, divisor) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b); let offset = 0;
    sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, offset * 4); gl.vertexAttribDivisor(i, divisor); offset += n; });
    return vao;
  };
  const { under, solid, over } = shape.faces, all = under.concat(solid, over);
  const s = { gl, canvas, model, faces: program(FACE_V, FACE_F), lines: program(LINE_V, LINE_F),
    faceData: buffer(all, [3, 3, 3, 3], 0), lineData: buffer(shape.lines, [3, 3, 3, 3, 4], 1),
    count: [under.length / 12, solid.length / 12, over.length / 12], lineCount: shape.lines.length / 16 };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  // One pixel is enough to find the part under the pointer.
  s.spot = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, s.spot);
  for (const [format, to] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
    const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, format, 1, 1); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, to, gl.RENDERBUFFER, r);
  }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  ({ azimuth, elevation } = model);
  // Where the middle of the drawing sits, so it stays there at every angle.
  const box = frameAt(model, azimuth, elevation), k = model.scale * Math.sqrt(1.6);
  s.k = k; s.middle = [model.origin[0] + box.x * k, model.origin[1] + box.y * k]; s.most = [box.w * k * 1.02, box.h * k];
  canvas.addEventListener("webglcontextlost", () => { draw.classList.remove("turned"); scene = loading = undefined; });
  draw.append(canvas);
  return s;
}

function axes(a, e) {
  a *= Math.PI / 180; e *= Math.PI / 180;
  const [sa, ca, se, ce] = [Math.sin(a), Math.cos(a), Math.sin(e), Math.cos(e)];
  return { right: [sa, -ca, 0], down: [ca * se, sa * se, -ce], view: [ca * ce, sa * ce, se] };
}
function frameAt({ frame }, a, e) {
  const { right, down } = axes(a, e), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const xs = frame.map(p => dot(p, right)), ys = frame.map(p => dot(p, down)), [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t };
}

/** The colours come from the style sheet, so a change of colour mode or a lit part needs nothing here. */
function readInks() {
  const from = el => {
    const style = getComputedStyle(el), get = name => style.getPropertyValue(`--${name}`).trim();
    return INKS.flatMap(name => {
      const alpha = name === "glass" ? .1 : name === "halo" ? +get("halo-a") : name === "dot" ? .35 : 1;
      let hex = name === "white" ? "fff" : get(name === "dot" ? "hi" : name).slice(1);
      if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
      return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255 * alpha).concat(alpha);
    });
  };
  colours = { inks: from(still), reds: from(still.querySelector("g.on") ?? still) };
}

function paint(pick) {
  const { gl, canvas, model, faces, lines, count, k, middle, most } = scene;
  const box = frameAt(model, azimuth, elevation), scale = Math.min(k, most[0] / box.w, most[1] / box.h);
  const origin = [middle[0] - box.x * scale, middle[1] - box.y * scale], way = axes(azimuth, elevation);
  const ready = p => {
    p.use();
    for (const name in way) gl.uniform3fv(p.at(name), way[name]);
    gl.uniform2fv(p.at("origin"), origin); gl.uniform2fv(p.at("size"), model.view); gl.uniform1f(p.at("scale"), scale);
    gl.uniform1i(p.at("lit"), NAMES.indexOf(on)); gl.uniform4fv(p.at("inks"), colours.inks); gl.uniform4fv(p.at("reds"), colours.reds);
  };
  gl.bindFramebuffer(gl.FRAMEBUFFER, pick ? scene.spot : null);
  if (pick) gl.viewport(-pick[0], -pick[1], canvas.width, canvas.height); else gl.viewport(0, 0, canvas.width, canvas.height);
  gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  ready(faces); gl.uniform1i(faces.at("pick"), pick ? 1 : 0);
  gl.bindVertexArray(scene.faceData);
  if (!pick) { gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, count[0]); }
  gl.enable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, count[0], count[1]);
  if (pick) { const out = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out); return NAMES[out[0]] ?? ""; }
  gl.depthMask(false);
  ready(lines); gl.uniform2f(lines.at("pixels"), canvas.width, canvas.height); gl.uniform1f(lines.at("ratio"), canvas.width / canvas.clientWidth || 1);
  gl.bindVertexArray(scene.lineData); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, scene.lineCount);
  faces.use(); gl.bindVertexArray(scene.faceData); gl.drawArrays(gl.TRIANGLES, count[0] + count[1], count[2]);
}

function frame(now) {
  queued = 0;
  if (!scene) return;
  const { canvas } = scene, step = Math.min(.05, (now - last) / 1000 || 0);
  last = now;
  if (spin || tilt) {
    turn(spin * step, tilt * step);
    const slow = Math.exp(-step / .22); spin *= slow; tilt *= slow;
    if (Math.hypot(spin, tilt) < 3) spin = tilt = 0; else ask();
  }
  draw.classList.add("turned");
  // Drawn larger than it's shown, which smooths the edges. The browser's own smoothing guesses the depth of faces seen
  // edge on, and hidden ones shine through.
  const here = still.getBoundingClientRect(), round = draw.getBoundingClientRect(), ratio = Math.min((devicePixelRatio || 1) * 2, 3);
  const [w, h] = [Math.round(here.width * ratio), Math.round(here.height * ratio)];
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h;
    Object.assign(canvas.style, { left: `${here.left - round.left}px`, top: `${here.top - round.top}px`, width: `${here.width}px`, height: `${here.height}px` });
  }
  if (!colours) readInks();
  paint();
}
function turn(a, e) { azimuth += a; elevation = Math.min(HIGH, Math.max(LOW, elevation + e)); }

function light(name) {
  if (name === on) return;
  on = name;
  for (const el of rig.querySelectorAll("[data-part]")) el.classList.toggle("on", el.dataset.part === name);
  colours = undefined;
  ask();
}
const turned = () => draw.classList.contains("turned");
function partAt(e) {
  const { canvas } = scene, r = canvas.getBoundingClientRect(), k = canvas.width / r.width;
  return paint([Math.floor((e.clientX - r.left) * k), canvas.height - 1 - Math.floor((e.clientY - r.top) * k)]);
}

const near = () => loading ??= load().then(s => { scene = s; return s; }, () => { draw.classList.remove("turns"); draw.removeAttribute("tabindex"); hint.textContent = before; });

if ("WebGL2RenderingContext" in window) {
  hint.textContent = "Drag to turn it, or point at a part to see what it is";
  draw.classList.add("turns");
  draw.tabIndex = 0;
  draw.setAttribute("role", "group"); draw.setAttribute("aria-label", "My PC. The arrow keys turn it");
  for (const name of ["pointerenter", "pointerdown", "focus"]) draw.addEventListener(name, near, { passive: true });

  let held, looking = 0;
  draw.addEventListener("pointerdown", e => { if (e.button || held) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false, at: e.timeStamp }; spin = tilt = 0; });
  draw.addEventListener("pointermove", e => {
    if (held?.id === e.pointerId) {
      const dx = e.clientX - held.x, dy = e.clientY - held.y;
      if (!held.far && Math.hypot(dx, dy) < 4) return;
      if (!scene) return void near().then(ask);
      if (!held.far) { held.far = true; draw.setPointerCapture(e.pointerId); }
      // A drag across the whole drawing is a bit more than half a turn.
      const k = 220 / draw.clientWidth, a = dx * k, b = dy * k * .6, time = Math.max(8, e.timeStamp - held.at) / 1000;
      turn(a, b);
      Object.assign(held, { x: e.clientX, y: e.clientY, at: e.timeStamp, spin: a / time, tilt: b / time });
      ask();
    } else if (!held && e.pointerType === "mouse" && turned() && !looking) {
      looking = requestAnimationFrame(() => { looking = 0; if (scene && turned() && !held) light(partAt(e)); });
    }
  });
  const drop = e => {
    if (held?.id !== e.pointerId) return;
    if (held.far && !calm.matches && e.type === "pointerup" && e.timeStamp - held.at < 60) { const most = v => Math.max(-400, Math.min(400, v)); spin = most(held.spin); tilt = most(held.tilt); last = performance.now(); ask(); }
    if (!held.far && e.type === "pointerup" && scene && turned()) light(partAt(e));
    held = undefined;
  };
  draw.addEventListener("pointerup", drop); draw.addEventListener("pointercancel", drop);
  draw.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !held) { cancelAnimationFrame(looking); looking = 0; light(""); } });
  draw.addEventListener("keydown", async e => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!way) return;
    e.preventDefault();
    if (!await near()) return;
    if (calm.matches) turn(way[0] * 15, way[1] * 6); else { spin = way[0] * 75; tilt = way[1] * 30; last = performance.now(); }
    ask();
  });
  list.addEventListener("pointerover", e => turned() && light(e.target.closest("[data-part]")?.dataset.part ?? ""));
  list.addEventListener("pointerleave", e => e.pointerType === "mouse" && light(""));
  const again = () => { colours = undefined; if (turned()) ask(); };
  new MutationObserver(again).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  new ResizeObserver(again).observe(still);
}
