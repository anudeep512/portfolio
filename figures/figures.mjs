// The machines. Each one is the idea of a real project, built as an object you could put on a bench.
import { Bench, k, G } from "./bench.mjs";

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** Home: a stream processor. Records come in on three lanes, gain a field, get filtered and are stored. */
export function stream() {
  const b = new Bench({ width: 920, height: 660, plate: { x: -225, y: -112, w: 450, d: 224 }, top: 112, azimuth: 54, elevation: 33, pad: 26 });
  const LANES = [-66, -20, 26], A = -72, F = 14, END = 74;
  b.base("STREAM");
  // Machines at the back
  for (let i = 0; i < 4; i++) {
    const x = -196 + i * 31;
    b.box(x, -104, 0, 28, 20, 74, { r: 1.5 });
    for (let r = 0; r < 7; r++) {
      b.front(x + 3, 6 + r * 9, 22, 6.5, -84, (i * 3 + r * 5) % 4 ? "face" : "ink");
      if ((i + r) % 2) b.front(x + 20.5, 8.3 + r * 9, 2, 2, -84, (i * 7 + r) % 3 ? "grey" : "hot");
    }
    b.line([[x + 5, -100, 74], [x + 23, -100, 74]]).line([[x + 5, -96, 74], [x + 23, -96, 74]]);
  }
  b.pipe([[-182, -94, 74], [-182, -94, 88], [-88, -94, 88], [-88, -94, 74]], 1.6);
  // Tall stand of the first operator, far side
  const leg = (x, y, h) => b.box(x - 8, y - 6, 0, 16, 12, 3, { tone: "lo" }).box(x - 4, y - 3, 3, 8, 6, h - 3).dots([[x - 6, y + 4, 3], [x + 6, y + 4, 3]]);
  leg(A, -92, 66);
  LANES.forEach((y, n) => {
    // Intake: a reel of records and its housing
    b.box(-206, y - 15, 0, 44, 30, 6, { tone: "lo" }).box(-202, y - 12, 6, 36, 24, 34, { tone: "hi" });
    b.front(-197, 13, 14, 17, y + 12, "face").line([[-195, y + 12, 26], [-185, y + 12, 26]]).line([[-195, y + 12, 22], [-187, y + 12, 22]]).line([[-195, y + 12, 18], [-186, y + 12, 18]]);
    b.side(y - 7, 15, 14, 16, -166, "ink");
    b.can(-184, y, 40, 10, 3, { tone: "lo" }).can(-184, y, 43, 8, 12, { tone: "hi" }).arcs(-184, y, 8, [46, 49, 52]).can(-184, y, 55, 3, 3);
    // Belt
    for (const x of [-140, -40, 54]) for (const dy of [-8, 8]) b.box(x - 1.5, y + dy - 1.5, 0, 3, 3, 12, { tone: "lo" });
    b.box(-164, y - 10, 12, 236, 20, 6, { r: 2 });
    b.topRect(-161, y - 7.6, 231, 15.2, 18, "belt");
    range(29, i => b.line([[-157 + i * 8, y - 7.6, 18], [-157 + i * 8, y + 7.6, 18]], { tone: "faint" }));
    for (const x of [-150, -110, -40, 60]) b.disc([x, y + 10, 15], [0, 1, 0], 2.1, .8, { tone: "lo" });
  });
  // Collector
  for (const y of [-60, 0, 44]) for (const x of [79, 99]) b.box(x - 1.5, y, 0, 3, 3, 8, { tone: "lo" });
  b.box(76, -78, 8, 26, 130, 6, { r: 2 }).topRect(79, -76, 20, 126, 14, "belt");
  range(15, i => b.line([[79, -72 + i * 8, 14], [99, -72 + i * 8, 14]], { tone: "faint" }));
  b.sheet(true);
  LANES.forEach((y, n) => b.add(`<g data-lane="${n}" clip-path="url(#in${n})"></g>`).group(`data-head="${n}"`, () => b.can(A, y, 40, 5.5, 5, { tone: "hi", lit: true }).can(A, y, 45, 2.2, 14)));
  b.sheet();
  LANES.forEach((y, n) => {
    // The filter is a tunnel: records go in, fewer come out
    b.box(F - 18, y - 13, 18, 36, 26, 24, { tone: "hi", r: 2 });
    b.side(y - 8, 18.4, 16, 15, F + 18, "ink");
    b.front(F - 12, 24, 24, 12, y + 13, "face");
    range(5, i => b.line([[F - 9 + i * 4.5, y + 13, 25.5], [F - 9 + i * 4.5, y + 13, 34.5]], { tone: "mid" }));
    b.can(F, y, 42, 5, 4).can(F, y, 46, 1.8, 3, { tone: "lo" });
    b.can(A, y, 57, 7, 8, { tone: "hi" });
  });
  leg(A, 52, 66);
  b.box(A - 10, -98, 65, 20, 156, 12, { tone: "hi", r: 2 });
  for (const y of LANES) b.can(A, y, 77, 6, 3).can(A, y, 80, 3.4, 7, { tone: "hi" }).ring(A, y, 87, 1.6);
  b.dots([[A - 6, -92, 77], [A + 6, -92, 77], [A - 6, 52, 77], [A + 6, 52, 77]]);
  b.box(72, -106, 0, 34, 32, 44, { tone: "hi", r: 2 }).front(80, 14.2, 18, 15, -74, "ink").can(89, -90, 44, 7, 4).side(-100, 10, 20, 24, 106, "face");
  range(4, i => b.line([[106, -96, 15 + i * 5], [106, -84, 15 + i * 5]], { tone: "mid" }));
  b.sheet(true);
  LANES.forEach((y, n) => b.add(`<g data-out="${n}" clip-path="url(#exit${n})"></g>`));
  b.add('<g data-collector clip-path="url(#join)"></g>').sheet();
  // Store
  const tank = (x, y, i) => {
    b.can(x, y, 0, 35, 4, { tone: "lo" }).can(x, y, 4, 31, 66, { tone: "hi" }).arcs(x, y, 31, [22, 24, 46, 48], { tone: "lo" });
    b.can(x, y, 70, 27, 3).can(x, y, 73, 9, 4, { tone: "hi" });
    b.screws(range(6, j => [x + Math.cos(j * 1.047) * 20, y + Math.sin(j * 1.047) * 20, 73]));
    const face = (a, z) => [x + 31.4 * Math.cos(a), y + 31.4 * Math.sin(a), z];
    b.poly([face(.82, 12), face(1.02, 12), face(1.02, 62), face(.82, 62)], "ink");
    const [p, q] = [b.at(face(.85, 13.5)), b.at(face(.99, 13.5))];
    b.add(`<path class="f-hot" data-level="${[...p, ...q].map(n => n.toFixed(1)).join(" ")}" d=""/>`);
    range(8, j => b.line([face(1.06, 15 + j * 6.4), face(j % 2 ? 1.12 : 1.18, 15 + j * 6.4)], { tone: "mid" }));
  };
  b.pipe([[89, -90, 48], [89, -90, 106], [160, -62, 106], [160, -62, 76]], 4, { bend: 13, tone: "hi" });
  tank(160, -62, 0);
  b.pipe([[160, -58, 88], [160, 30, 88], [160, 30, 76]], 4, { bend: 11, tone: "hi" });
  b.can(160, -62, 76, 6, 14, { tone: "hi" });
  tank(160, 30, 1);
  // Control box
  b.box(-60, 74, 0, 96, 20, 12, { tone: "hi", r: 2 });
  for (let i = 0; i < 3; i++) b.knob(-46 + i * 17, 84, 12, 5, 5).line([[-46 + i * 17, 84, 17], [-46 + i * 17 + 3 * Math.cos(i * 2), 84 + 3 * Math.sin(i * 2), 17]], { tone: "hi" });
  b.topRect(6, 78, 24, 12, 12, "ink").pipe([[36, 84, 5], [62, 84, 2], [62, 60, 2], [89, 60, 2], [89, 52, 9]], 1.1, { bend: 6 });
  // One record, reused for every one in flight
  const y0 = 0, one = new Bench({ width: 920, height: 660, plate: b.plate, top: 112, azimuth: 54, elevation: 33, pad: 26 });
  one.box(-6, y0 - 5.5, 18, 12, 11, 8, { tone: "hi", r: .8, bevel: 0 });
  b.add(`<defs><g id="rec">${one.out.join("").replace("iso-solid", "iso-solid rec")}</g><g id="cap">`);
  one.out = []; one.box(-6, y0 - 5.5, 26, 12, 11, 4.5, { tone: "hi", r: .8, bevel: 0 });
  b.add(one.out.join(""), "</g>");
  const clip = (id, ...pts) => b.add(`<clipPath id="${id}"><path d="${k.pathOf(pts.map(p => b.at(p)), true)}"/></clipPath>`);
  const along = (x0, x1, y) => [[x0, y + 9, 16], [x0, y + 9, 36], [x0, y - 9, 36], [x1, y - 9, 36], [x1, y - 9, 16], [x1, y + 9, 16]];
  LANES.forEach((y, n) => { clip(`in${n}`, ...along(-166, F, y)); clip(`exit${n}`, ...along(F + 18, 110, y)); });
  clip("join", [76, -74, 36], [102, -74, 36], [102, -74, 12], [102, 60, 12], [76, 60, 12], [76, 60, 36]);
  b.add("</defs>");
  return { b, label: "A bench machine that processes a stream. Red records leave three intakes on belts, a press adds a field to each one, a filter lets some of them through, and a collector carries those into two storage tanks." };
}

/** LocalGlasses: the plan waits at a gate until a person presses the button. */
export function glasses() {
  const b = new Bench({ plate: { x: -150, y: -84, w: 300, d: 168 }, top: 106, azimuth: 57 });
  b.base("LOCALGLASSES");
  // Stand for the glasses
  b.box(-104, -36, 0, 66, 30, 5, { tone: "lo", r: 3 }).screws([[-98, -12, 5], [-44, -12, 5]]);
  const rim = side => {
    const pts = range(41, i => { const a = i / 40 * Math.PI * 2, p = (v, e) => Math.sign(v) * Math.abs(v) ** e; return [-71 + side * 32 + p(Math.cos(a), .68) * 25, -4, 62 + p(Math.sin(a), .72) * 18]; });
    return pts;
  };
  const arm = x => b.pipe([[x, -6, 72], [x, -58, 72], [x + (x < -71 ? 1 : -1), -78, 58]], 2.3, { bend: 14, tone: "hi" });
  arm(-131); arm(-11);
  b.can(-71, -20, 5, 7, 4).can(-71, -20, 9, 3.2, 38).arcs(-71, -20, 3.2, [16, 30]).box(-79, -25, 45, 16, 18, 5, { tone: "hi", r: 2 }).box(-74, -12, 50, 6, 8, 8, { r: 1 });
  for (const s of [-1, 1]) {
    b.poly(rim(s), "glass");
    b.line([[-71 + s * 32 - 12, -4, 54], [-71 + s * 32 - 2, -4, 72]], { tone: "faint" }).line([[-71 + s * 32 - 5, -4, 53], [-71 + s * 32 + 5, -4, 71]], { tone: "faint" });
  }
  b.pipe([[-78, -4, 66], [-71, -3, 69], [-64, -4, 66]], 2.4, { bend: 3, tone: "hi" });
  for (const s of [-1, 1]) {
    b.pipe(rim(s), 2.9, { closed: true, tone: "hi" });
    b.box(-71 + s * 60 - 5, -8, 68, 10, 8, 9, { tone: "hi", r: 2 });
  }
  b.disc([-131, 0, 72.5], [0, 1, 0], 3, 1.2, { tone: "hi" }).disc([-131, 1.2, 72.5], [0, 1, 0], 1.6, .4, { tone: "hi" });
  b.group('class="lamp" data-lamp', () => b.front(-13, 71, 4, 3, 0, "hot"));
  // Payments never get a track at all
  b.group('data-locked class="key" tabindex="0" role="button" aria-label="Try the payments box"', () => b.box(-10, -76, 0, 32, 24, 26, { r: 1.5 }).front(-6, 5, 24, 16, -52, "face").box(1, -52, 8, 10, 3, 9, { tone: "hi", r: 1 }).pipe([[3, -50.5, 17], [3, -50.5, 23], [9, -50.5, 23], [9, -50.5, 17]], .9, { bend: 2.4, tone: "hi" }));
  // Phone in its dock
  b.box(30, -46, 0, 84, 34, 6, { tone: "lo", r: 3 }).box(38, -40, 6, 68, 24, 6, { r: 2 });
  b.box(44, -34, 10, 56, 6, 98, { tone: "hi", r: 1.5, bevel: .8 });
  b.front(46.5, 13, 51, 92, -28, "ink");
  b.text("front", [50, -27.9, 95], "PLAN", { size: 5, tone: "faint" });
  ["open the chat", "write the reply", "send it"].forEach((t, i) => {
    b.front(50, 76 - i * 17, 44, 13, -27.9, "screen", `data-row="${i}"`);
    b.text("front", [53, -27.8, 80.6 - i * 17], t, { size: 4.6, tone: "hi" });
  });
  b.front(50, 18, 44, 16, -27.9, "hot", "data-key").text("front", [72, -27.8, 24], "APPROVE", { size: 5.6, tone: "faint", anchor: "middle", on: "on-hot" });
  b.box(36, -20, 6, 72, 6, 7, { r: 1 });
  // The track the steps run on
  b.pipe([[84, 24, 3], [76, 24, 2], [76, 12, 2], [-10, 12, 2], [-20, 12, 4]], 1, { bend: 5 });
  b.box(-128, 18, 0, 196, 22, 6, { tone: "mid", r: 2 }).topRect(-125, 21, 190, 16, 6, "belt");
  for (let i = 0; i < 3; i++) b.ring(-108 + i * 22, 29, 6, 6.5).ring(12 + i * 22, 29, 6, 6.5, { tone: "mid" });
  b.box(-34, 8, 0, 14, 9, 28, { tone: "hi", r: 1.5 });
  range(3, i => b.group(`data-step="${2 - i}"`, () => b.can(-108 + i * 22, 29, 6, 6.6, 9, { tone: "hi", lit: true }).ring(-108 + i * 22, 29, 15, 4, { tone: "mid" }).text("top", [-108 + i * 22, 31.4, 15], String(3 - i), { size: 6.5, tone: "hi", anchor: "middle" })));
  const pivot = [-27, 17.4, 21];
  b.add(`<path class="arm" data-arm="${b.at(pivot).map(n => n.toFixed(1)).join(" ")}" d=""/>`).disc([-27, 17, 21], [0, 1, 0], 4, 2.4, { tone: "hi" });
  // The approve button
  b.box(84, 14, 0, 44, 32, 8, { tone: "hi", r: 3 }).screws([[89, 19, 8], [123, 19, 8], [89, 41, 8], [123, 41, 8]]).can(106, 30, 8, 12, 3);
  b.group('data-button class="red-solid key" tabindex="0" role="button" aria-label="Approve the plan"', () => b.can(106, 30, 11, 9.4, 7, { tone: "hi" }));
  return { b, label: "A pair of camera glasses on a stand beside a phone in a dock. The phone shows a plan with three steps. Three numbered counters wait behind a barrier until the red approve button is pressed." };
}

/** Text style transfer: eighteen letter flaps settle from noise into a sentence in the chosen tense. */
export function diffusion() {
  const N = 18, b = new Bench({ plate: { x: -164, y: -66, w: 328, d: 150 }, top: 92, azimuth: 60, elevation: 29, pad: 24 });
  b.base("DIFFUSION");
  // Card with the original sentence
  b.box(-70, -56, 0, 140, 10, 58, { tone: "lo" }).box(-66, -52, 58, 132, 2, 30, { tone: "hi", r: .5 });
  b.text("front", [0, -50, 69], "SHE WALKS HOME", { size: 12, tone: "hi", anchor: "middle" });
  for (const x of [-56, 52]) b.box(x, -53, 56, 6, 5, 7, { r: 1 });
  // Case
  b.box(-154, -34, 0, 308, 44, 8, { tone: "lo", r: 3 }).box(-150, -30, 8, 300, 36, 46, { tone: "hi", r: 3, bevel: 1 });
  range(24, i => b.line([[-138 + i * 12, -24, 54], [-138 + i * 12, -8, 54]], { tone: i % 3 ? "faint" : "lo" }));
  b.disc([150, -12, 31], [1, 0, 0], 11, 7, { tone: "hi" });
  b.front(-147, 14, 294, 32, 6, "ink");
  range(N, i => {
    const x = -144.4 + i * 16.05;
    b.front(x, 16, 15, 14, 6.1, "flap").front(x, 30.6, 15, 13.4, 6.1, "flap");
    b.text("front", [x + 7.5, 6.2, 23.6], "  she walked home  "[i].trim(), { size: 19, tone: "hi", anchor: "middle", attrs: `data-flap="${i}"` });
    b.line([[x, 6.3, 30.3], [x + 15, 6.3, 30.3]], { tone: "mid" });
  });
  b.dots([[-148.6, 6, 50], [148.6, 6, 50], [-148.6, 6, 11], [148.6, 6, 11]]);
  // Step rail
  for (const x of [-146, 138]) b.box(x, 22, 0, 8, 16, 14, { r: 1.5 });
  b.box(-140, 24, 5, 280, 4, 4, { r: 1 }).box(-140, 32, 5, 280, 4, 4, { r: 1 });
  const t = k.topTicks(-128, 128, 6.4, 5, 32.4, 9, [1.4, 2.8], b.P);
  b.add(k.lineSvg(t.minor, { tone: "lo" }), k.lineSvg(t.major, { tone: "mid" }));
  b.group('data-carriage class="red-solid"', () => b.box(-139, 21, 9, 22, 18, 7, { tone: "hi", r: 2 }).can(-128, 30, 16, 4, 5, { tone: "hi" }));
  // Style keys
  ["past", "present", "future"].forEach((t, i) => b.group(`data-style="${t}" class="key" tabindex="0" role="button" aria-label="Change the sentence to ${t} tense"`, () => {
    b.box(-60 + i * 42, 44, 0, 38, 17, 3, { tone: "lo", r: 2 });
    b.group("data-cap", () => b.box(-58 + i * 42, 46, 3, 34, 13, 6, { tone: "hi", r: 2 }).text("top", [-41 + i * 42, 54.6, 9], t, { size: 6.4, tone: "hi", anchor: "middle" }));
  }));
  return { b, label: "A wide case with eighteen letter flaps. A card above it reads she walks home. As a carriage moves along a rail from noise to finished, the flaps settle into the same sentence in the tense chosen with three keys." };
}

export const PHOTOS = [
  { tags: ["beach", "sea", "sun", "sand", "holiday"] }, { tags: ["dog", "beach", "ball", "sea", "play"] },
  { tags: ["mountain", "snow", "sky", "trek", "holiday"] }, { tags: ["food", "coffee", "cup", "table", "morning"] },
  { tags: ["night", "city", "lights", "street", "moon"] }, { tags: ["dog", "sofa", "sleep", "home", "morning"] },
  { tags: ["night", "friends", "food", "table", "lights"], locked: true },
];
export const SEARCHES = ["beach", "dog", "morning", "night", "holiday"];

/** PhotoN: prints in a rack rise when their tags match the search. The locked one never does. */
export function photos() {
  const b = new Bench({ plate: { x: -160, y: -66, w: 320, d: 140 }, top: 124, azimuth: 59, elevation: 29, pad: 24 });
  b.base("PHOTON");
  for (const x of [-150, 140]) b.box(x, -52, 0, 10, 14, 4, { tone: "lo" }).box(x + 2, -49, 4, 6, 8, 100).dots([[x + 1.4, -40, 4], [x + 8.6, -40, 4]]);
  b.box(-150, -51, 104, 300, 12, 8, { tone: "hi", r: 2 }).line([[-146, -39, 108], [146, -39, 108]]);
  b.group("data-eye", () => {
    b.box(-139, -56, 101, 26, 24, 14, { tone: "hi", r: 2.5 }).can(-126, -44, 115, 5, 3).box(-133, -32, 92, 14, 12, 18, { tone: "hi", r: 2 });
    b.disc([-126, -20, 101], [0, 1, 0], 5.4, 4, { tone: "hi" }).disc([-126, -16, 101], [0, 1, 0], 3.2, .5).front(-127, 105.4, 2, 2, -15.4, "hot");
  });
  b.box(-150, -20, 0, 300, 36, 6, { tone: "lo", r: 3 }).box(-148, -18, 6, 296, 6, 22, { r: 1.5 });
  const art = [
    (x, z) => b.front(x + 3, z + 10, 28, 14, -4, "sky").front(x + 3, z + 4, 28, 9, -4, "grey").line([[x + 3, -4, z + 13], [x + 10, -4, z + 14.5], [x + 18, -4, z + 12.6], [x + 31, -4, z + 14]]).add(circle(x + 24, z + 24, 3.4, "hot")),
    (x, z) => b.front(x + 3, z + 4, 28, 9, -4, "grey").line([[x + 8, -4, z + 8], [x + 8, -4, z + 17], [x + 6, -4, z + 22], [x + 9, -4, z + 25], [x + 13, -4, z + 23], [x + 13, -4, z + 18], [x + 23, -4, z + 18], [x + 27, -4, z + 23], [x + 25, -4, z + 16], [x + 25, -4, z + 8], [x + 22, -4, z + 8], [x + 21, -4, z + 13], [x + 12, -4, z + 13], [x + 11, -4, z + 8]], { tone: "hi" }, true).add(circle(x + 27, z + 7, 2, "hot")),
    (x, z) => b.poly([[x + 3, -4, z + 4], [x + 13, -4, z + 26], [x + 20, -4, z + 13], [x + 24, -4, z + 20], [x + 31, -4, z + 6], [x + 31, -4, z + 4]], "grey").poly([[x + 10, -4, z + 19.4], [x + 13, -4, z + 26], [x + 16.4, -4, z + 19.4], [x + 13, -4, z + 21]], "face"),
    (x, z) => b.front(x + 3, z + 4, 28, 6, -4, "grey").poly([[x + 9, -4, z + 20], [x + 23, -4, z + 20], [x + 21, -4, z + 9], [x + 11, -4, z + 9]], "ink").line([[x + 22.6, -4, z + 18], [x + 27, -4, z + 17], [x + 26, -4, z + 12], [x + 21.6, -4, z + 12]], { tone: "hi" }).line([[x + 13, -4, z + 22], [x + 14, -4, z + 25], [x + 13, -4, z + 28]]).line([[x + 18, -4, z + 22], [x + 19, -4, z + 25], [x + 18, -4, z + 28]]),
    (x, z) => { b.front(x + 3, z + 4, 28, 26, -4, "ink"); [[5, 12], [11, 18], [18, 9], [23, 15]].forEach(([dx, h]) => { b.front(x + dx, z + 4, 5, h, -4, "grey"); b.front(x + dx + 1, z + 4 + h - 4, 1.2, 1.8, -4, "face"); }); b.add(circle(x + 26, z + 25, 2.6, "face")); },
    (x, z) => { b.front(x + 5, z + 12, 24, 12, -4, "grey").front(x + 3, z + 6, 28, 7, -4, "sky").front(x + 3, z + 6, 4, 12, -4, "ink").front(x + 27, z + 6, 4, 12, -4, "ink").poly(range(13, i => [x + 17 + 8 * Math.cos(i * .2618), -4, z + 13 + 6 * Math.sin(i * .2618)]), "face").add(circle(x + 11, z + 14.6, 2.6, "face"), circle(x + 10, z + 15, .7, "ink")); },
    (x, z) => b.front(x + 3, z + 4, 28, 26, -4, "ink"),
  ];
  const circle = (x, z, r, fill) => `<path class="f-${fill}" d="${k.pathOf(range(24, i => b.at([x + Math.cos(i * .2618) * r, -3.9, z + Math.sin(i * .2618) * r])), true)}"/>`;
  PHOTOS.forEach((photo, i) => {
    const x = -143 + i * 41;
    b.group(`data-print="${i}"`, () => {
      b.box(x + 12, -6, 2, 10, 2, 8).box(x, -8, 10, 34, 3.6, 50, { tone: "hi", r: .5, bevel: 0 });
      b.front(x + 3, 28, 28, 28, -4.3, "face");
      art[i](x, 25);
      range(5, j => b.front(x + 4 + j * 5.4, 19, 4, 3, -4.2, j === 0 ? "hot" : "grey"));
    });
  });
  // Cage round the locked folder
  const cx = -143 + 6 * 41 - 3;
  b.box(-148, -2, 6, 296, 6, 12, { r: 1.5 });
  range(8, i => b.line([[-143 + i * 41 - 3.4, 4, 7], [-143 + i * 41 - 3.4, 4, 17]], { tone: "lo" }));
  for (let i = 0; i < 6; i++) b.box(cx + i * 7.4, 4, 6, 2.4, 2.4, 62, { tone: "hi", r: 1, bevel: 0 });
  b.box(cx - 1, 3, 66, 43, 5, 4, { tone: "hi", r: 1 }).box(cx - 1, 3, 36, 43, 5, 3, { tone: "hi", r: 1 });
  b.pipe([[cx + 16, 11, 30], [cx + 16, 11, 40], [cx + 25, 11, 40], [cx + 25, 11, 30]], 1.4, { bend: 4, tone: "hi" }).box(cx + 12, 8, 17, 17, 6, 14, { tone: "hi", r: 2, lit: true }).front(cx + 19.6, 21, 2.2, 5, 14, "ink");
  // Search keys
  SEARCHES.forEach((t, i) => b.group(`data-search="${t}" class="key" tabindex="0" role="button" aria-label="Search for ${t}"`, () => {
    b.box(-132 + i * 45, 30, 0, 41, 17, 3, { tone: "lo", r: 2 });
    b.group("data-cap", () => b.box(-130 + i * 45, 32, 3, 37, 13, 6, { tone: "hi", r: 2 }).text("top", [-111.5 + i * 45, 40.6, 9], t, { size: 6.4, tone: "hi", anchor: "middle" }));
  }));
  return { b, label: "Seven photo prints in a rack under a scanning head on a rail. Pressing a key such as beach raises the prints tagged with that word. The seventh print is behind bars with a padlock and never rises." };
}

/** ConcurrX: source goes through the compiler, then eight units of work are split over 1, 2, 4 or 8 threads. */
export function concurrx() {
  const b = new Bench({ plate: { x: -160, y: -98, w: 320, d: 196 }, top: 66, azimuth: 56, elevation: 35, pad: 24 });
  b.base("CONCURRX");
  // Tape reel, four compiler stages, tape out
  const reel = (x, name) => b.box(x - 9, -78, 0, 18, 20, 4, { tone: "lo" }).box(x - 2, -72, 4, 4, 5, 26).disc([x, -67, 34], [0, 1, 0], 17, 2, { tone: "hi" }).disc([x, -65, 34], [0, 1, 0], 13, 5, { tone: "mid" }).disc([x, -60, 34], [0, 1, 0], 17, 1.6, { tone: "hi" }).disc([x, -58.4, 34], [0, 1, 0], 4, 3, { tone: "hi" });
  reel(-132);
  const tape = (x0, x1) => b.poly([[x0, -70, 24], [x1, -70, 24], [x1, -58, 24], [x0, -58, 24]], "tape").dots(range(Math.floor((x1 - x0) / 5), i => [x0 + 3 + i * 5, -67, 24]), { size: .5 }).dots(range(Math.floor((x1 - x0) / 5), i => [x0 + 3 + i * 5, (i * 7) % 3 ? -63 : -60, 24]), { size: .7, tone: "hi" });
  ["FLEX", "BISON", "CHECKS", "C++"].forEach((t, i) => {
    const x = -96 + i * 53;
    tape(x - 15, x + 2);
    b.box(x, -82, 0, 40, 34, 4, { tone: "lo", r: 2 }).box(x + 2, -80, 4, 36, 30, 34, { tone: "hi", r: 2 });
    b.front(x + 5, 21, 30, 12, -50, "ink").text("front", [x + 20, -49.8, 24.4], t, { size: 6.6, anchor: "middle", tone: "faint", on: "on-ink" });
    b.front(x + 5, 9, 18, 7, -50, "face"); range(4, j => b.line([[x + 7.6 + j * 4.4, -50, 10], [x + 7.6 + j * 4.4, -50, 15]], { tone: "mid" }));
    b.add(`<g data-lamp="${i}" class="lamp">`).front(x + 28, 10.5, 4, 4, -50, "hot").add("</g>");
    b.side(-70, 23, 12, 2.6, x + 38, "ink");
    if (i === 0) b.can(x + 12, -65, 38, 6, 9).can(x + 27, -65, 38, 6, 9).arcs(x + 12, -65, 6, [41, 44]).arcs(x + 27, -65, 6, [41, 44]);
    if (i === 1) { b.box(x + 9, -74, 38, 22, 18, 4); b.can(x + 20, -65, 42, 7, 8, { tone: "hi" }).ring(x + 20, -65, 50, 4); }
    if (i === 2) { b.can(x + 20, -65, 38, 9, 3); b.ball([x + 20, -65, 46], 6, { tone: "hi" }); }
    if (i === 3) range(3, j => b.box(x + 7 + j * 9, -74, 38, 6, 18, 9 - j * 2, { r: 1 }));
  });
  tape(101, 116); reel(132);
  // Work benches: eight tracks
  b.box(-104, -36, 0, 236, 98, 5, { tone: "lo", r: 3 });
  const Y = i => -28 + i * 11.6;
  range(8, i => {
    b.box(-62, Y(i) - 3.6, 5, 156, 7.2, 3.4, { r: 1 }).line([[-58, Y(i), 8.4], [90, Y(i), 8.4]], { tone: "faint" });
    b.add(`<path class="iso-line thread" data-thread="${i}" data-tone="faint" d="${k.pathOf([b.at([-60, Y(i), 8.6]), b.at([92, Y(i), 8.6])])}"/>`);
  });
  b.box(-100, -34, 5, 34, 94, 14, { tone: "hi", r: 2 });
  range(8, i => b.side(Y(i) - 3.4, 9, 6.8, 9, -66, "ink"));
  range(8, i => b.can(-83, Y(i), 19, 4.4, 2).can(-83, Y(i), 21, 3, 5, { tone: "hi" }).can(-83, Y(i), 26, 4.4, 1.4));
  range(8, i => b.group(`data-work="${i}" class="red-solid"`, () => b.box(-66, Y(i) - 3, 8.4, 11, 6, 7, { tone: "hi", r: .8, bevel: 0 })));
  b.box(96, -34, 5, 30, 94, 12, { tone: "hi", r: 2 });
  range(8, i => { b.can(111, Y(i), 17, 2.8, 1.2, { tone: "lo" }); b.add(`<g data-done="${i}" class="lamp">`).can(111, Y(i), 18.2, 1.8, .8).topRect(109.6, Y(i) - 1.4, 2.8, 2.8, 19, "hot").add("</g>"); });
  // Thread dial
  b.add('<g class="key" data-dial tabindex="0" role="button" aria-label="Change the number of threads">');
  b.can(-132, 20, 0, 21, 5, { tone: "lo" }).can(-132, 20, 5, 18, 5, { tone: "hi" });
  const D = [1, 2, 4, 8], turn = i => 2.2 - i * .72;
  D.forEach((n, i) => { const a = turn(i); b.text("top", [-132 + 14 * Math.cos(a), 20 + 14 * Math.sin(a) + 2, 10], String(n), { size: 6, tone: "hi", anchor: "middle" }); });
  b.knob(-132, 20, 10, 8.6, 6);
  b.add(`<path class="iso-line" data-tone="hi" data-pointer="${b.at([-132, 20, 16]).map(n => n.toFixed(1)).join(" ")}" style="stroke-width:1.8" d=""/></g>`);
  return { b, label: "A paper tape runs through four compiler stages named Flex, Bison, checks and C++. In front, eight red blocks of work are shared over one, two, four or eight parallel tracks, chosen with a dial." };
}

/** RISC-V disassembler: thirty-two switches are one instruction, and the display reads it out. */
export function riscv() {
  const b = new Bench({ plate: { x: -178, y: -64, w: 356, d: 142 }, top: 74, azimuth: 61, elevation: 33, pad: 20 });
  b.base("RV64");
  // Display
  b.box(-120, -52, 0, 240, 34, 8, { tone: "lo", r: 3 });
  for (const x of [-100, 86]) b.box(x, -42, 8, 14, 14, 12);
  b.box(-116, -48, 18, 232, 26, 52, { tone: "hi", r: 3, bevel: 1 });
  range(20, i => b.line([[-100 + i * 10, -43, 70], [-100 + i * 10, -30, 70]], { tone: "lo" }));
  b.add('<g class="key" data-next tabindex="0" role="button" aria-label="Load the next example instruction">').front(-108, 25, 216, 38, -22, "ink").front(-105, 28, 210, 32, -21.9, "crt");
  b.text("front", [0, -21.7, 42], "add  x3, x4, x7", { size: 17, anchor: "middle", tone: "faint", on: "on-ink", attrs: "data-asm" });
  b.text("front", [0, -21.7, 32], "0x007201b3", { size: 6.6, anchor: "middle", tone: "faint", on: "dim", attrs: "data-hex" }).add("</g>");
  b.dots([[-112, -22, 66], [112, -22, 66], [-112, -22, 22], [112, -22, 22]]);
  // Console
  b.pipe([[-130, -8, 6], [-130, -24, 5], [-118, -30, 5]], 1.8, { bend: 6 });
  b.box(-168, -8, 0, 336, 56, 12, { tone: "hi", r: 3, bevel: 1 });
  const X = i => -155 + i * 10;
  b.topRect(-163, 5, 326, 19, 12, "grey");
  range(32, i => {
    b.topRect(X(i) - 2.2, 8, 4.4, 13, 12.1, "ink");
    b.group(`data-bit="${i}" class="key" tabindex="${i ? -1 : 0}" role="switch" aria-checked="false" aria-label="Bit ${31 - i}"`, () => b.add(`<g data-cap>`).box(X(i) - 3.1, 14.2, 12.2, 6.2, 5.4, 5, { tone: "hi", r: 1, bevel: 0 }).add("</g>"));
  });
  range(8, i => b.text("top", [X(i * 4) + 15, .6, 12], "", { size: 6.6, anchor: "middle", tone: "mid", attrs: `data-nibble="${i}"` }));
  b.add(`<g data-fields="${b.at([X(0), 28, 12]).join(" ")}"></g>`);
  return { b, label: "A console with thirty-two switches, one for each bit of a RISC-V instruction. A display above it shows the instruction in assembly language, and brackets under the switches name the fields." };
}

// A valid grid, made by shifting one row
export const GRID = range(9, r => range(9, c => (r * 3 + Math.floor(r / 3) + c) % 9 + 1));

/** Sudoku validator: threads take rows, columns and boxes in turn and report to a panel of lamps. */
export function sudoku() {
  const b = new Bench({ plate: { x: -112, y: -92, w: 256, d: 184 }, top: 34, azimuth: 52, elevation: 40, pad: 22 });
  b.base("SUDOKU");
  const S = 15, X0 = -92, Y0 = -78;
  b.box(X0 - 7, Y0 - 7, 0, 149, 149, 8, { tone: "hi", r: 3, bevel: 1 });
  b.topRect(X0, Y0, 135, 135, 8, "face");
  for (let i = 0; i <= 9; i++) {
    b.line([[X0 + i * S, Y0, 8], [X0 + i * S, Y0 + 135, 8]], { tone: i % 3 ? "lo" : "hi" });
    b.line([[X0, Y0 + i * S, 8], [X0 + 135, Y0 + i * S, 8]], { tone: i % 3 ? "lo" : "hi" });
  }
  b.group("data-row", () => b.topRect(X0, Y0, 135, S, 8.1, "mark"));
  b.group("data-col", () => b.topRect(X0, Y0, S, 135, 8.1, "mark"));
  b.group("data-box", () => b.topRect(X0, Y0, S * 3, S * 3, 8.1, "mark"));
  GRID.forEach((row, r) => row.forEach((n, c) => b.text("top", [X0 + c * S + 7.5, Y0 + r * S + 10.8, 8.2], String(n), { size: 10, tone: "hi", anchor: "middle", on: "cell", attrs: `data-cell="${r}${c}"` })));
  b.add('<g class="hits">'); range(81, i => b.topRect(X0 + i % 9 * S, Y0 + Math.floor(i / 9) * S, S, S, 8.2, "hit", `data-hit="${i}"`)); b.add("</g>");
  // Reading arms
  b.group("data-row", () => b.box(X0 - 5, Y0 + 4, 8, 4, 7, 9, { tone: "hi", r: 1 }).box(X0 + 136, Y0 + 4, 8, 4, 7, 9, { tone: "hi", r: 1 }));
  b.group("data-col", () => b.box(X0 + 4, Y0 + 137.5, 8, 7, 4, 5, { tone: "hi", r: 1 }));
  // Lamp panel
  b.box(62, -78, 0, 70, 142, 6, { tone: "lo", r: 3 }).box(66, -74, 6, 62, 134, 10, { tone: "hi", r: 2, bevel: 1 });
  ["ROWS", "COLUMNS", "BOXES"].forEach((t, g) => {
    b.text("top", [72, -63 + g * 44, 16], t, { size: 6.4, tone: "mid" });
    range(9, i => {
      const x = 77 + (i % 5) * 10, y = -53 + g * 44 + Math.floor(i / 5) * 11;
      b.can(x, y, 16, 3.6, 1.4, { tone: "lo" });
      b.add(`<g data-check="${g * 9 + i}" class="lamp">`).add(`<path class="f-lamp" d="${k.ring(x, y, 2.4, 17.5, b.P, 18)}"/></g>`);
    });
  });
  return { b, label: "A nine by nine sudoku board beside a panel of twenty-seven lamps. Threads check rows, columns and boxes in turn, and each check lights its lamp." };
}

/** Querer: posting a comment opens one drawer, and a trigger turns the counter on another. */
export function querer() {
  const b = new Bench({ plate: { x: -112, y: -72, w: 236, d: 156 }, top: 134, azimuth: 60, elevation: 28, pad: 22 });
  b.base("QUERER");
  b.box(-92, -56, 0, 150, 70, 5, { tone: "lo", r: 3 }).box(-88, -52, 5, 142, 62, 116, { tone: "hi", r: 2, bevel: 1 });
  b.box(-91, -55, 121, 148, 68, 4, { r: 2 });
  range(4, i => b.line([[-80, -40 + i * 12, 125], [46, -40 + i * 12, 125]], { tone: "faint" }));
  const names = ["posts", "users", "tags", "post_votes", "comment_votes", "user_count_number", "comments"];
  const place = i => [[-84, 93, 66], [-16, 93, 66], [-16, 65, 66], [-84, 37, 66], [-16, 37, 66], [-84, 9, 134], [-84, 65, 66]][i];
  names.forEach((t, i) => {
    const [x, z, w] = place(i);
    b.front(x, z, w, 24, 10, "ink");
    b.group(`data-drawer="${t}"`, () => {
      if (t === "comments") b.add('<path class="f-grey" data-inside d=""/><path class="f-shade" data-cheek d=""/>').group('data-slip class="red-solid" opacity="0"', () => b.box(x + 14, -4, z + 8, 38, 2, 17, { tone: "hi", r: .4, bevel: 0 }));
      b.box(x + .6, 9, z + .6, w - 1.2, 4, 22.8, { tone: "hi", r: 1, bevel: 0 });
      b.front(x + 6, z + 11, t.length * 3.7 + 9, 8.6, 13, "face", 'stroke="currentColor" stroke-width=".5"').text("front", [x + 10, 13.1, z + 13.4], t, { size: 6, tone: "hi" });
      b.box(x + w / 2 - 8, 13, z + 4, 16, 3, 3, { tone: "hi", r: 1, bevel: 0 });
      b.dots([[x + 3, 13, z + 20], [x + w - 3, 13, z + 20], [x + 3, 13, z + 4], [x + w - 3, 13, z + 4]], { size: .5 });
      if (i === 5) { b.front(x + 96, z + 6, 30, 13, 13, "ink"); range(3, j => b.front(x + 97.4 + j * 9.4, z + 7.4, 8.4, 10.2, 13.1, "flap").text("front", [x + 101.6 + j * 9.4, 13.2, z + 9.2], "0", { size: 9.4, tone: "hi", anchor: "middle", attrs: `data-digit="${j}"` })); }
    });
  });
  // Trigger linkage on the side
  b.box(54, -14, 92, 5, 16, 7, { r: 1 }).box(54, -14, 14, 5, 16, 7, { r: 1 });
  b.group("data-rod", () => b.pipe([[62, -6, 12], [62, -6, 104]], 1.7, { bend: 0, tone: "hi" }).disc([59, -6, 46], [1, 0, 0], 5, 5, { tone: "hi" }));
  b.disc([59, -6, 18], [1, 0, 0], 10, 4, { tone: "hi" }).disc([63, -6, 18], [1, 0, 0], 3, 2, { tone: "hi" });
  // Post key
  b.pipe([[84, 4, 3], [84, -6, 3], [68, -6, 3], [62, -6, 6]], 1.2, { bend: 5 });
  b.box(76, 4, 0, 36, 34, 8, { r: 3 }).screws([[80, 8, 8], [108, 8, 8], [80, 34, 8], [108, 34, 8]]).can(94, 21, 8, 11, 2.4);
  b.group('data-button class="red-solid key" tabindex="0" role="button" aria-label="Post a comment"', () => b.can(94, 21, 10.4, 8.6, 6, { tone: "hi" }));
  // The question being answered
  b.box(-86, 30, 0, 74, 28, 1.2, { tone: "hi", r: 1, bevel: 0 });
  b.text("top", [-82, 38, 1.2], "How do I reverse", { size: 6, tone: "hi" }).text("top", [-82, 45, 1.2], "a linked list?", { size: 6, tone: "hi" }).topRect(-82, 49, 14, 4, 1.2, "grey").topRect(-65, 49, 12, 4, 1.2, "grey");
  return { b, label: "A cabinet with seven drawers named after the database tables. Pressing the red button drops a comment into the comments drawer, and a rod on the side turns the counter on the user count drawer." };
}

/** The graph for the search board: every node joins its three nearest earlier nodes, as NSW building does. */
export const NODES = (() => {
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, pts = [];
  while (pts.length < 54) { const p = [-128 + rnd() * 256, -66 + rnd() * 122]; if (pts.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 20)) pts.push(p.map(v => +v.toFixed(1))); }
  return pts;
})();
export const EDGES = NODES.flatMap((p, i) => NODES.slice(0, i).map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, c) => a[0] - c[0]).slice(0, 3).map(([, j]) => [j, i]));

/** Parallel graph search: four threads start from different pins and each hops towards the flag. */
export function search() {
  const b = new Bench({ plate: { x: -158, y: -92, w: 316, d: 190 }, top: 40, azimuth: 55, elevation: 38, pad: 20 });
  b.base("NSW SEARCH");
  b.box(-146, -82, 0, 292, 154, 8, { tone: "hi", r: 4, bevel: 1.2 });
  b.add(k.lineSvg(k.planOutline({ x: -140, y: -76, w: 280, d: 142, r: 3 }, 8, b.P), { tone: "faint" }));
  b.dots(range(27, i => range(13, j => [-130 + i * 10, -70 + j * 11, 8])).flat(), { size: .45, tone: "faint" });
  b.add(k.lineSvg(EDGES.map(([i, j]) => k.pathOf([b.at([...NODES[i], 8.2]), b.at([...NODES[j], 8.2])])).join(""), { tone: "mid" }));
  b.add('<path class="trail" data-trails d=""/>');
  const order = NODES.map((p, i) => i).sort((i, j) => k.depthOf([...NODES[i], 0], b.P) - k.depthOf([...NODES[j], 0], b.P));
  for (const i of order) b.group(`data-node="${i}"`, () => b.can(...NODES[i], 8, 3.6, 1.6, { tone: "lo", steps: 18 }).can(...NODES[i], 9.6, 2.2, 5, { tone: "hi", steps: 16 }));
  b.group("data-flag", () => b.can(0, 0, 8, 4.6, 1.6, { tone: "hi" }).can(0, 0, 9.6, .9, 30, { tone: "hi", crease: "none" }).poly([[0, 0, 39], [0, 0, 27], [15, 0, 33]], "hot"));
  range(4, i => b.group(`data-walker="${i}" class="red-solid"`, () => b.can(0, 0, 14.6, 3.6, 3, { tone: "hi" }).text("top", [0, 1.8, 17.6], String(i + 1), { size: 5.4, anchor: "middle", tone: "faint", on: "on-hot" })));
  return { b, label: "A peg board with a graph of fifty-four points. Four red counters start from different pegs and hop along the edges, each time to the neighbour closest to a flag, until none is closer." };
}
