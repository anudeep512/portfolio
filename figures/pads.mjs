// The controllers, keyboard and mouse on the Games page: 3D shapes drawn in text characters.
// Each shape is a distance function. A ray per character finds the surface, and the light on it picks the character.
// Everything is worked out here, at build time. The browser only swaps one block of text for the next.
export const COLS = 84, ROWS = 32;
/** Frames from one end of the swing to the other. The browser plays them there and back. */
export const FRAMES = 30;
const RAMP = " .:-=+*o%#@";
/** A character is 0.6 em wide and a line is 1.05 em tall. site.css has to agree. */
const ASPECT = 1.05 / 0.6;

const { hypot, max, min, abs, sin, cos, PI, floor, sqrt } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const smooth = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };

// Flat outlines, then solids made by giving an outline a thickness.
const circle = (x, y, cx, cy, r) => hypot(x - cx, y - cy) - r;
const box = (x, y, cx, cy, w, h, r) => { const a = abs(x - cx) - w + r, b = abs(y - cy) - h + r; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r; };
const capsule = (x, y, ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return hypot(x - ax - dx * t, y - ay - dy * t) - r; };
/** An outline pulled from z = lo to z = hi, with its edges rounded by r. */
const pull = (d, z, lo, hi, r) => { const a = d + r, b = abs(z - (lo + hi) / 2) - (hi - lo) / 2 + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; };

/** Keeps the nearest part and how light its surface is. */
let near, tone;
const part = (d, t) => { if (d < near) { near = d; tone = t; } };

const stick = (x, y, z, cx, cy, base, cap, ring) => {
  const r = hypot(x - cx, y - cy);
  if (r > .32) return part(r - .2, .5);
  part(pull(r - .18, z, .1, .225, .02), base);
  part(pull(r - .075, z, .15, .36, .02), base);
  part(max(pull(r - .145, z, .33, .43, .035), -(hypot(r, z - .62) - .22)), r > .105 ? ring : cap);
};
const pad = (x, y, z, cx, cy, size, t) => {
  const d = min(box(x, y, cx, cy, size, size * .34, .015), box(x, y, cx, cy, size * .34, size, .015));
  part(pull(d, z, .1, .285, .02), t);
};
const buttons = (x, y, z, cx, cy, gap, t) => {
  for (const [dx, dy] of [[0, gap], [gap, 0], [0, -gap], [-gap, 0]]) part(pull(circle(x, y, cx + dx, cy + dy, .075), z, .1, .29, .03), t);
};

function xbox(x, y, z) {
  const sx = abs(x);
  let d = smooth(box(sx, y, 0, .13, .6, .33, .2), circle(sx, y, .6, .14, .36), .12);
  d = smooth(d, capsule(sx, y, .7, .02, .86, -.56, .2), .2);
  const back = clamp(-y - .1) * .22;
  part(pull(d, z + back, -.2, .2, .16), .56);
  part(pull(box(sx, y, .52, .47, .3, .07, .05), z, -.12, .1, .04), .25);
  stick(x, y, z, -.58, .2, .05, .12, 1.3); stick(x, y, z, .28, -.14, .05, .12, 1.3);
  part(pull(circle(x, y, -.28, -.14, .165), z, .1, .23, .02), .06);
  pad(x, y, z, -.28, -.14, .145, 1.2);
  buttons(x, y, z, .6, .2, .14, .05);
  part(pull(circle(x, y, 0, .34, .085), z, .1, .24, .02), 1.25);
  part(pull(circle(sx, y, .15, .18, .035), z, .1, .24, .01), .1);
}

function ps5(x, y, z) {
  const sx = abs(x);
  let d = smooth(box(sx, y, 0, .12, .62, .34, .2), circle(sx, y, .66, .17, .32), .1);
  d = smooth(d, capsule(sx, y, .76, .05, .9, -.56, .18), .22);
  const back = clamp(-y - .1) * .25;
  // White shell, black middle. The line between them runs down the inside of the grips.
  const middle = y < .02 && sx < .5 - y * .22 || y < .06 && sx < .5;
  part(pull(d, z + back, -.2, .2, .15), middle ? .14 : .95);
  part(pull(box(x, y, 0, .29, .36, .19, .05), z, .1, .225, .015), sx > .335 || y < .12 ? .1 : .62);
  part(pull(box(sx, y, .6, .47, .17, .06, .05), z, -.12, .1, .04), .3);
  stick(x, y, z, -.3, -.13, .05, .2, 1.2); stick(x, y, z, .3, -.13, .05, .2, 1.2);
  pad(x, y, z, -.66, .2, .15, .12);
  buttons(x, y, z, .66, .2, .14, .1);
  part(pull(box(x, y, 0, -.13, .05, .03, .02), z, .1, .23, .01), .9);
  part(pull(box(sx, y, .45, .37, .018, .05, .015), z, .1, .24, .01), .2);
}

// Keys of a 60% board: each row is the width of its keys in key units, and what is printed on them.
const KEYS = [
  ["1234567890-=".split(""), 0, 2], ["QWERTYUIOP[]".split(""), 1.5, 1.5], ["ASDFGHJKL;'".split(""), 1.75, 2.25], ["ZXCVBNM,./".split(""), 2.25, 2.75],
];
const UNIT = .1, LEFT = -1.1, TOP = .31;
const rows = KEYS.map(([caps, first, last], row) => {
  const all = []; let x = 0;
  const add = (w, cap) => { all.push({ x: LEFT + (x + w / 2) * UNIT, w: w * UNIT / 2, y: TOP - row * .155, cap }); x += w; };
  if (row === 0) add(1); else add(first);
  for (const c of caps) add(1, c);
  add(last); return all;
});
{ let x = 0; rows.push([1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25].map(w => { x += w; return { x: LEFT + (x - w / 2) * UNIT, w: w * UNIT / 2, y: TOP - 4 * .155 }; })); }

function desk(x, y, z) {
  part(pull(box(x, y, -.35, 0, .8, .43, .06), z, -.1, .05, .03), .6);
  const row = rows[clamp(Math.round((TOP - y) / .155), 0, 4)];
  if (z < .5) for (const k of row) if (abs(x - k.x) < k.w + .12) part(pull(box(x, y, k.x, k.y, k.w - .011, .066, .02), z, 0, .15, .02), "WASD".includes(k.cap ?? "-") ? 1.3 : .12);
  // The mouse: an egg that is lower at the front, split down the middle, with a wheel.
  const mx = (x - .86) / .2, my = (y + .02) / .34, mz = z / .24, r = hypot(mx, my, mz);
  part(max((r - 1) * .17, -z - .08), y > .06 && abs(x - .86) < .018 || abs(y - .06) < .014 ? .08 : .85);
  part(pull(box(x, y, .86, .17, .03, .065, .02), z, .1, .25, .02), .15);
}

const letter = (x, y, z, ch) => ({ x, y, z, ch });
const MODELS = {
  xbox: { shape: xbox, size: 1.12, tilt: [-.34, .12], turn: .5, marks: [letter(.6, .34, .29, "Y"), letter(.74, .2, .29, "B"), letter(.6, .06, .29, "A"), letter(.46, .2, .29, "X")] },
  ps5: { shape: ps5, size: 1.17, tilt: [-.34, .12], turn: .5, marks: [letter(.66, .34, .29, "^"), letter(.8, .2, .29, "o"), letter(.66, .06, .29, "×"), letter(.52, .2, .29, "=")] },
  desk: { shape: desk, size: 1.16, tilt: [-.62, .12], turn: .42, marks: rows.flat().filter(k => k.cap).map(k => letter(k.x, k.y, .15, k.cap)) },
};

/** One picture of a shape, at `t` from 0 to 1 through its swing. */
function frame({ shape, size, tilt, turn, marks }, t) {
  const yaw = -cos(t * PI) * turn, pitch = tilt[0] + sin(t * PI * 2) * tilt[1];
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  // From the screen to the shape: undo the pitch, then the yaw.
  const turnBack = (x, y, z) => { const b = y * cp + z * sp, c = -y * sp + z * cp; return [x * cy - c * sy, b, x * sy + c * cy]; };
  const toScreen = (x, y, z) => { const a = x * cy + z * sy, c = -x * sy + z * cy; return [a, y * cp - c * sp, y * sp + c * cp]; };
  const at = (x, y, z) => { near = 9; tone = 0; shape(x, y, z); return near; };
  const dir = turnBack(0, 0, -1), sun = turnBack(-.42, .62, .66);
  const scale = size * 2 / COLS;
  const hit = (sx, sy2) => {
    let [x, y, z] = turnBack(sx, sy2, 1.7), left = 3.4;
    for (let i = 0; i < 70 && left > 0; i++) {
      const d = at(x, y, z);
      if (d < .004) {
        const own = tone, e = .006;
        let nx = at(x + e, y, z) - at(x - e, y, z), ny = at(x, y + e, z) - at(x, y - e, z), nz = at(x, y, z + e) - at(x, y, z - e);
        const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        const light = max(0, nx * sun[0] + ny * sun[1] + nz * sun[2]), face = -(nx * dir[0] + ny * dir[1] + nz * dir[2]);
        return [own * (.16 + .84 * light) * (.55 + .45 * clamp(face * 1.6)) + .25 * light ** 14, left];
      }
      const s = d * .85; x += dir[0] * s; y += dir[1] * s; z += dir[2] * s; left -= s;
    }
    return null;
  };
  const text = [], depth = [];
  for (let r = 0; r < ROWS; r++) {
    const line = [];
    for (let c = 0; c < COLS; c++) {
      let sum = 0, n = 0, deep = 0;
      for (const [u, v] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
        const h = hit((c + u - COLS / 2) * scale, (ROWS / 2 - r - v) * scale * ASPECT);
        if (h) { sum += h[0]; n++; deep = max(deep, h[1]); }
      }
      depth.push(n ? deep : -1);
      line.push(n < 2 ? " " : RAMP[clamp(floor((sum / n) ** .8 * (RAMP.length - 1) + .35), 0, RAMP.length - 1)]);
    }
    text.push(line);
  }
  for (const m of marks) {
    const [x, y, z] = toScreen(m.x, m.y, m.z), c = floor(x / scale + COLS / 2), r = floor(ROWS / 2 - y / scale / ASPECT);
    if (text[r]?.[c] && abs(depth[r * COLS + c] - (z + 1.7)) < .06) text[r][c] = m.ch;
  }
  return text.map(l => l.join("").trimEnd()).join("\n");
}

/** Every frame of every device, by name. */
export const draw = name => Array.from({ length: FRAMES }, (_, i) => frame(MODELS[name], i / (FRAMES - 1)));
export const NAMES = Object.keys(MODELS);
