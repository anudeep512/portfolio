// The machines. Each one is the idea of a real project, built as an object you could put on a bench.
import { Bench, k, G } from "./bench.mjs";

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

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
  // Your voice, heard at the end of the frame
  range(3, i => b.add(`<path class="wave" data-wave="${i}" visibility="hidden" d="${k.pathOf(range(13, j => { const a = -.8 + j * .1333, r = 10 + i * 6; return b.at([-9 + r * Math.cos(a), 0, 72 + r * Math.sin(a)]); }))}"/>`));
  // Payments never get a track at all
  b.group('data-locked class="key" tabindex="0" role="button" aria-label="Try the payments box"', () => b.box(-10, -76, 0, 32, 24, 26, { r: 1.5 }).front(-6, 5, 24, 16, -52, "face").box(1, -52, 8, 10, 3, 9, { tone: "hi", r: 1 }).pipe([[3, -50.5, 17], [3, -50.5, 23], [9, -50.5, 23], [9, -50.5, 17]], .9, { bend: 2.4, tone: "hi" }));
  // Phone in its dock
  b.box(30, -46, 0, 84, 34, 6, { tone: "lo", r: 3 }).box(38, -40, 6, 68, 24, 6, { r: 2 });
  b.box(44, -34, 10, 56, 6, 98, { tone: "hi", r: 1.5, bevel: .8 });
  b.front(46.5, 13, 51, 92, -28, "ink");
  // Three screens: listening, the plan, and the chat it opens
  const say = (x, z, t, opts) => b.text("front", [x, -27.8, z], t, { size: 4.3, tone: "hi", ...opts });
  b.group('data-screen="listen" visibility="hidden"', () => {
    say(50, 95, "LISTENING", { size: 5, on: "on-ink" });
    range(9, i => b.group(`data-bar="${i}"`, () => b.front(52 + i * 4.6, 67, 2.4, 10, -27.9, "hot")));
    range(3, i => say(50, 48 - i * 8, "", { size: 5, on: "on-ink", attrs: `data-heard="${i}"` }));
  });
  b.group('data-screen="plan"', () => {
    say(50, 95, "PLAN", { size: 5, on: "on-ink" });
    ["open the chat", "write the reply", "send it"].forEach((t, i) => b.group(`data-plan="${i}"`, () => {
      b.front(50, 76 - i * 17, 44, 13, -27.9, "screen", `data-row="${i}"`);
      say(53, 80.6 - i * 17, t);
    }));
    b.group("data-key", () => { b.front(50, 18, 44, 16, -27.9, "hot"); say(72, 24, "APPROVE", { size: 5.6, anchor: "middle", on: "on-hot" }); });
  });
  b.group('data-screen="chat" visibility="hidden"', () => {
    b.front(46.5, 13, 51, 92, -27.95, "screen").front(46.5, 92, 51, 13, -27.9, "ink");
    say(50, 96.4, "Mum", { size: 5.6, on: "on-ink" });
    b.front(49, 74, 39, 12, -27.9, "bubble"); say(51, 78.4, "Where are you?");
    b.group("data-sent", () => { b.front(62, 55, 33, 12, -27.9, "hot"); say(64.5, 59.4, "On my way", { on: "on-hot" }); say(95, 48.6, "sent", { size: 4, tone: "mid", anchor: "end" }); });
    b.front(49, 17, 46, 12, -27.9, "face", 'stroke="currentColor" stroke-width=".5"');
    say(51.5, 21.4, "", { attrs: "data-typed" });
  });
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
  return { b, label: "A pair of camera glasses on a stand beside a phone in a dock. You speak, and the phone turns it into a plan with three steps, each with a numbered counter behind a barrier. After the red approve button is pressed the counters pass, the chat opens and the reply is sent." };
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
  b.text("front", [0, -21.7, 42], "add  x3, x4, x7", { size: 15, anchor: "middle", tone: "faint", on: "on-ink", attrs: "data-asm" });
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

/** The owner's PC, drawn from a photo of it. Each part sits in a group named after its row in the list beside it. */
export function pc() {
  const b = new Bench({ width: 720, height: 660, plate: { x: -128, y: -78, w: 256, d: 156 }, top: 206, azimuth: 64, elevation: 15 });
  b.base("MY PC");
  const part = (name, build) => b.named(name, build);
  const X = -96, W = 192, Y = -46, D = 92, LOW = 6, MID = 52, TOP = 192;
  const fan = (ring, n = 9) => { // A light ring, a dark middle and blades, from a function that gives a point at an angle and radius.
    const loop = r => range(40, i => ring(i / 40 * Math.PI * 2, r));
    b.poly(loop(1), "face", 'stroke="currentColor" stroke-width=".4"').poly(loop(.84), "ink");
    b.line(range(n, i => i / n * Math.PI * 2).flatMap(a => [ring(a, .26), ring(a + .35, .8), ring(a, .26)]), { tone: "mid" });
    b.poly(loop(.27), "grey");
  };
  // Feet, the far wall, the back wall, and the dark inside
  part("case", () => {
    for (const x of [X + 8, X + W - 34]) b.box(x, Y + 4, 0, 26, D - 8, LOW, { tone: "lo" });
    b.box(X, Y, MID, W, 3, TOP - MID, { r: 1 }).front(X + 3, MID, W - 6, TOP - MID, Y + 3, "crt");
    b.box(X, Y, MID, 3, D, TOP - MID, { r: 1 }).side(Y + 3, MID, D - 6, TOP - MID, X + 3, "ink");
    for (let i = 0; i < 9; i++) b.line([[X + 3.1, Y + 8 + i * 9, MID + 4], [X + 3.1, Y + 8 + i * 9, MID + 52]], { tone: "mid" });
  });
  part("board", () => {
    b.box(X + 10, Y + 3, MID + 4, 104, 2, 120, { tone: "lo", r: 1 });
    b.box(X + 13, Y + 5, 126, 15, 7, 46, { r: 1.5 }).box(X + 32, Y + 5, 166, 38, 6, 8, { r: 1.5 }).box(X + 16, Y + 5, MID + 9, 92, 3, 12, { r: 1 }).box(X + 78, Y + 5, MID + 26, 28, 3, 9, { r: 1 });
    for (let i = 0; i < 3; i++) b.line([[X + 16, Y + 12.1, 132 + i * 12], [X + 25, Y + 12.1, 141 + i * 12]], { tone: "lo" });
  });
  part("ssd", () => b.box(X + 34, Y + 5, 113, 46, 2.5, 9, { r: 1 }).text("front", [X + 57, Y + 7.6, 115.6], "SN7100", { size: 5, tone: "hi", anchor: "middle" }));
  part("ram", () => { for (const x of [0, 11]) b.box(X + 86 + x, Y + 5, 122, 4.5, 11, 48, { r: .8 }); });
  part("cpu", () => b.box(X + 31, Y + 5, 122, 46, 3, 46, { tone: "hi", r: 2 }));
  // The cooler: a round head with a light ring, 2 hoses, and a radiator under the roof
  part("cooler", () => {
    const c = [X + 54, 0, 145];
    b.disc([c[0], Y + 8, c[2]], [0, 1, 0], 17, 11, { tone: "hi" });
    const loop = r => range(40, i => [c[0] + Math.cos(i / 20 * Math.PI) * r, Y + 19.2, c[2] + Math.sin(i / 20 * Math.PI) * r]);
    b.poly(loop(15.5), "face").poly(loop(8), "ink");
    range(24, i => { const a = i / 12 * Math.PI, at = r => [c[0] + Math.cos(a) * r, Y + 19.3, c[2] + Math.sin(a) * r]; b.line([at(8.5), at(14.5)], { tone: "mid" }); });
    for (const s of [0, 1]) b.pipe([[c[0] + 12, Y + 14 + s * 7, 133 - s * 2], [c[0] + 64, Y + 18 + s * 7, 130 - s * 2], [X + W - 22, Y + 18 + s * 7, 150], [X + W - 22, Y + 18 + s * 7, 176]], 3.1, { bend: 22, tone: "mid" });
    b.box(X + 10, Y + 8, 176, W - 22, 56, 12, { tone: "mid", r: 1 });
    for (let i = 0; i < 3; i++) b.front(X + 13 + i * 56, 178, 52, 2.4, Y + 64.1, "face");
  });
  // The fan on the back wall
  part("case", () => { b.box(X + 3, Y + 30, 124, 7, 46, 46, { r: 2 }); fan((a, r) => [X + 10.1, Y + 53 + Math.cos(a) * 21 * r, 147 + Math.sin(a) * 21 * r]); });
  part("gpu", () => {
    b.box(X + 6, Y + 6, 86, 134, 44, 21, { tone: "hi", r: 2 });
    b.front(X + 10, 89, 126, 15, Y + 50.1, "ink");
    b.text("front", [X + 15, Y + 50.3, 93.4], "GEFORCE RTX", { size: 8.5, on: "on-ink" }).text("front", [X + 108, Y + 50.3, 93.6], "ZOTAC", { size: 7.5, on: "on-ink" });
    for (let i = 0; i < 6; i++) b.line([[X + 78 + i * 4, Y + 50.3, 90], [X + 84 + i * 4, Y + 50.3, 103]], { tone: "lo" });
    b.line([[X + 12, Y + 14, 107.1], [X + 134, Y + 14, 107.1], [X + 134, Y + 42, 107.1], [X + 12, Y + 42, 107.1]], { tone: "lo" }, true);
    for (let i = 0; i < 20; i++) b.line([[X + 18 + i * 6, Y + 17, 107.1], [X + 18 + i * 6, Y + 39, 107.1]], { tone: "faint" });
  });
  // The lower part, with the power supply behind a cut in the cover
  part("case", () => {
    b.box(X, Y, LOW, W, D, MID - LOW, { r: 2 });
    for (let r = 0; r < 5; r++) b.dots(range(30, i => [X + 82 + i * 3.4, Y + D + .1, 15 + r * 6.5]), { size: .55 });
    b.front(X + 8, LOW + 6, 66, 34, Y + D + .1, "crt");
  });
  part("psu", () => {
    b.front(X + 12, LOW + 9, 58, 28, Y + D + .2, "grey", 'class="part-fill"');
    b.text("front", [X + 41, Y + D + .3, 28], "A850GL", { size: 8, tone: "hi", anchor: "middle" }).text("front", [X + 41, Y + D + .3, 19], "850 W", { size: 6, tone: "hi", anchor: "middle" });
  });
  // The small figure that stands on the graphics card
  b.box(X + 20, Y + 30, 107, 9, 7, 2, { tone: "lo" }).box(X + 21, Y + 32, 109, 2.6, 3, 5).box(X + 25.4, Y + 32, 109, 2.6, 3, 5).box(X + 21, Y + 31.5, 114, 7, 4, 6).box(X + 21.6, Y + 31, 120, 6, 5, 5.5, { r: 2.4 });
  // Glass, then the front and the roof
  b.add('<g class="pane">');
  b.front(X + 3, MID, W - 12, TOP - MID - 4, Y + D, "pane").line([[X + 120, Y + D, MID + 6], [X + 158, Y + D, TOP - 14]], { tone: "lo" }).line([[X + 128, Y + D, MID + 6], [X + 166, Y + D, TOP - 14]], { tone: "faint" });
  b.add("</g>");
  part("case", () => {
    b.box(X, Y + D - 3, MID, 3.5, 3, TOP - MID, { r: .6 });
    b.box(X + W - 9, Y, MID, 9, D, TOP - MID, { r: 2 });
    for (let i = 0; i < 14; i++) b.line([[X + W + .1, Y + 7 + i * 6, MID + 6], [X + W + .1, Y + 7 + i * 6, TOP - 6]], { tone: "lo" });
    b.side(Y + 8, LOW + 7, D - 16, 32, X + W + .1, "ink").text("side", [X + W + .2, Y + D / 2, LOW + 19], "GoDsNuT", { size: 13, anchor: "middle", on: "on-ink" });
    b.box(X, Y, TOP, W, D, 6, { tone: "hi", r: 3 });
  });
  part("cooler", () => {
    for (let i = 0; i < 3; i++) fan((a, r) => [X + 37 + i * 56 + Math.cos(a) * 25 * r, Y + 44 + Math.sin(a) * 25 * r, TOP + 6.1], 9);
  });
  // The back and the far side. Only someone who turns the PC sees these.
  b.behind(() => {
    const back = X - .1, far = Y - .1;
    part("case", () => {
      const ring = r => range(40, i => [back, Y + 53 + Math.cos(i / 20 * Math.PI) * r, 147 + Math.sin(i / 20 * Math.PI) * r]);
      b.poly(ring(21), "ink");
      for (const r of [21, 16, 11, 6]) b.line(ring(r), { tone: "lo" }, true);
      for (const a of [1, 3]) { const [u, v] = [Math.cos(a * Math.PI / 4) * 21, Math.sin(a * Math.PI / 4) * 21]; b.line([[back, Y + 53 - u, 147 - v], [back, Y + 53 + u, 147 + v]], { tone: "lo" }); }
      for (const z of [62, 70, 78, 110]) b.side(Y + 7, z, 38, 4, back, "grey");
      // A plain steel side with a vent at the bottom
      b.line([[X + 8, far, MID + 6], [X + W - 8, far, MID + 6], [X + W - 8, far, TOP - 6], [X + 8, far, TOP - 6]], { tone: "lo" }, true);
      for (let r = 0; r < 5; r++) b.dots(range(44, i => [X + 21 + i * 3.5, far, 15 + r * 6.5]), { size: .55 });
    });
    part("board", () => {
      b.side(Y + 6, 124, 15, 46, back, "ink");
      for (const z of [127, 133, 139, 145]) b.side(Y + 8, z, 4.5, 3.6, back, "grey").side(Y + 14, z, 4.5, 3.6, back, "grey");
      b.side(Y + 8, 151, 10.5, 6, back, "grey");
      for (const z of [161, 166]) b.side(Y + 9, z, 3, 3, back, "lamp").side(Y + 15, z, 3, 3, back, "lamp");
    });
    part("gpu", () => {
      b.side(Y + 7, 86, 38, 18, back, "face");
      for (let i = 0; i < 4; i++) b.side(Y + 10 + i * 8.5, 92, 6.5, 4, back, "ink");
    });
    part("psu", () => {
      b.side(Y + 12, LOW + 5, 68, 36, back, "grey").side(Y + 17, LOW + 10, 40, 26, back, "ink");
      for (let i = 0; i < 9; i++) b.line([[back, Y + 20 + i * 4.3, LOW + 12], [back, Y + 20 + i * 4.3, LOW + 34]], { tone: "lo" });
      b.side(Y + 62, LOW + 22, 13, 12, back, "ink").side(Y + 64, LOW + 10, 9, 6, back, "face");
    });
  });
  return { b, label: "A drawing of the PC with a glass side: 3 fans in the roof, a round cooler head with 2 hoses, a long graphics card across the middle and a screen at the bottom of the front" };
}
