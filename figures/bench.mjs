// A small drawing board on top of the Anatomy kit: parts are added back to front and come out as SVG.
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import * as T from "./kit/tube.mjs";
export { k, G, T };

export class Bench {
  constructor({ width = 720, height = 480, plate, top = 80, azimuth = 55, elevation = 31, pad = 30 }) {
    this.size = [width, height];
    this.top = top;
    this.plate = { r: 9, ...plate };
    const parts = [...k.boxCorners(this.plate, -16, 0), ...k.boxCorners(k.insetPlan(this.plate, 24), 0, top)];
    this.P = k.fitProjection(parts, width, height, { pad, azimuth, elevation });
    this.out = [];
    this.solid = []; // The same parts as plain numbers, for assets/turn.js. See `model`.
    this.part = "";
    // The sheet is only as tall as what stands on it.
    const ys = parts.map(p => this.at(p)[1]), y0 = Math.floor(Math.min(...ys) - 12), y1 = Math.ceil(Math.max(...ys) + 26);
    this.view = `0 ${y0} ${width} ${y1 - y0}`;
  }
  add(...svg) { this.out.push(...svg); return this; }
  at(p) { return k.iso(p, this.P); }
  /** Notes a part for the version that turns. Tones are by name, lengths to a hundredth. */
  note(kind, ...values) {
    const tidy = v => typeof v === "number" ? +v.toFixed(2) : Array.isArray(v) ? v.map(tidy) : v;
    this.solid.push([kind, this.part, ...tidy(values)]);
    return this;
  }
  /** Parts that the still drawing can't show, such as the back. They only exist in the version that turns. */
  behind(build) { const kept = this.out; this.out = []; build(); this.out = kept; return this; }
  /** One `data-part` of a machine: it lights up as a whole. */
  named(part, build) {
    this.part = part;
    this.group(`data-part="${part}"`, build);
    this.part = "";
    return this;
  }
  /** Everything drawn inside `build` lands in one group. */
  group(attrs, build) {
    const outer = this.out;
    this.out = [];
    build();
    const inner = this.out.join("");
    this.out = outer;
    return this.add(`<g ${attrs}>${inner}</g>`);
  }
  box(x, y, z, w, d, h, { r = 1.2, bevel = Math.min(w, d, h) > 5 ? .6 : 0, steps = 3, ...style } = {}) {
    this.note("box", x, y, z, w, d, h, Math.min(r, w / 2, d / 2), steps, style.tone ?? "mid", style.crease ?? "faint");
    return this.add(k.solidSvg(k.slabOf({ x, y, w, d, r: Math.min(r, w / 2, d / 2) }, z, h, this.P, steps, bevel), { tone: "mid", ...style }));
  }
  can(x, y, z, r, h, { bevel = r > 5 ? .6 : 0, steps = r > 14 ? 56 : 26, ...style } = {}) {
    this.note("disc", [x, y, z], [0, 0, 1], r, h, steps, style.tone ?? "mid");
    return this.add(k.solidSvg(k.cylinder(x, y, r, z, h, this.P, steps, bevel), { tone: "mid", ...style }));
  }
  ball(p, r, style = {}) { return this.add(k.solidSvg(G.sphereOf(p, r, this.P), { tone: "mid", ...style })); }
  /** A disc whose axis runs along `axis`, such as a wheel or a lens. */
  disc(p, axis, r, t, style = {}) { this.note("disc", p, axis, r, t, 56, style.tone ?? "mid"); return this.add(k.solidSvg(G.disc(0, t, r, G.frameAlong(p, axis), this.P), { tone: "mid", ...style })); }
  pipe(points, r, { bend = r * 2.6, tone = "mid", closed = false, rings } = {}) {
    const route = closed || !bend ? points : G.fillet(points, bend);
    this.note("pipe", route, r, tone);
    return this.add(...T.tubePieces(route, r, this.P, { maxLength: 400, closed, rings }).map(p => T.tubeSvg(p, { tone })));
  }
  line(points, style = {}, closed = false) { this.note("line", closed ? [...points, points[0]] : points, style.tone ?? "lo"); return this.add(k.lineSvg(k.pathOf(points.map(p => this.at(p)), closed), { tone: "lo", ...style })); }
  /** A flat shape in one of the fills from figures.css. */
  poly(points, fill, attrs = "") { this.note("flat", points, fill); return this.add(`<path class="f-${fill}" d="${k.pathOf(points.map(p => this.at(p)), true)}" ${attrs}/>`); }
  /** A rectangle on a face that looks along +y. */
  front(x, z, w, h, y, fill, attrs) { return this.poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], fill, attrs); }
  /** A rectangle on a face that looks along +x. */
  side(y, z, d, h, x, fill, attrs) { return this.poly([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], fill, attrs); }
  topRect(x, y, w, d, z, fill, attrs) { return this.poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], fill, attrs); }
  text(where, p, text, { size = 5, tone = "mid", anchor = "start", on = "", attrs = "" } = {}) {
    this.note("text", where, p, text, size, anchor, on ? "white" : tone);
    const m = where === "top" ? k.topMatrix([p[0], p[1]], p[2], this.P) : k.sideMatrix([p[0], p[1]], p[2], this.P, where === "front" ? "left" : "right");
    return this.add(k.faceTextSvg(m, text, { size, tone, anchor }).replace('class="iso-face-text"', `class="iso-face-text ${on}" ${attrs}`));
  }
  dots(points, style = {}) { this.note("dots", points, style.size ?? .6); return this.add(k.dotsSvg(points.map(p => this.at(p)), { size: .6, ...style })); }
  screws(points) {
    for (const [x, y, z] of points) this.note("line", k.circleRing(x, y, 2, 14).concat([[x + 2, y]]).map(p => [...p, z]), "lo");
    this.add(k.lineSvg(points.map(([x, y, z]) => k.ring(x, y, 2, z, this.P, 14)).join(""), { tone: "lo" }));
    return this.dots(points, { size: .5 });
  }
  ring(x, y, z, r, style = {}) { return this.add(k.lineSvg(k.ring(x, y, r, z, this.P, 36), { tone: "lo", ...style })); }
  arcs(x, y, r, heights, style = {}) { return this.add(k.lineSvg(heights.map(z => k.sideArc(x, y, r, z, this.P, 36)).join(""), { tone: "faint", ...style })); }
  knob(x, y, z, r, h, style = {}) {
    this.can(x, y, z, r, h, { tone: "hi", ...style });
    return this.add(k.lineSvg(k.knurl(x, y, r, z + .6, z + h - .8, Math.round(r * 5), this.P, .3), { tone: "lo" }));
  }
  /** The heavy plate every machine stands on, with feet, groove, screws, ruler and name plate. */
  base(name) {
    const { P, plate } = this, by = (a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P);
    this.note("flat", k.ringOf(plate).map(p => [...p, -16]), "halo");
    this.add(`<path class="iso-halo" d="${k.haloOf(plate, -16, 10, P)}"/>`);
    for (const [x, y] of k.corners(plate, 22).sort(by)) this.can(x, y, -16, 7.5, 2, { tone: "lo" }).can(x, y, -14, 5.6, 4);
    this.note("box", plate.x, plate.y, -10, plate.w, plate.d, 10, plate.r, 8, "mid", "faint");
    const groove = k.ringOf(k.insetPlan(plate, 5)).map(p => [...p, 0]);
    this.note("line", [...groove, groove[0]], "faint");
    this.add(k.solidSvg(k.slabOf(plate, -10, 10, P, 8, 1.4), { tone: "mid" }));
    this.add(k.lineSvg(k.planOutline(k.insetPlan(plate, 5), 0, P), { tone: "faint" }));
    this.screws(k.corners(plate, 11).map(([x, y]) => [x, y, 0]));
    const strip = { x: plate.x + 24, y: plate.y + plate.d - 15, w: plate.w * .52, d: 6.5, r: 1 };
    this.box(strip.x, strip.y, 0, strip.w, strip.d, .7, { tone: "lo", crease: "none" });
    for (let i = Math.ceil((strip.x + 4) / 4); i * 4 <= strip.x + strip.w - 4; i++) this.note("line", [[i * 4, strip.y + .5, .7], [i * 4, strip.y + (i % 5 ? 2.3 : 4.1), .7]], i % 5 ? "lo" : "mid");
    const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + .5, .7, [1.8, 3.6], P);
    this.add(k.lineSvg(t.minor, { tone: "lo" }), k.lineSvg(t.major, { tone: "mid" }));
    const w = name.length * 4 + 16, x = plate.x + plate.w - w - 24, y = plate.y + plate.d - 17;
    this.box(x, y, 0, w, 10, .9, { crease: "none" }).dots([[x + 3, y + 5, .9], [x + w - 3, y + 5, .9]], { size: .45 });
    return this.text("top", [x + w / 2, y + 7.2, .9], name, { size: 5.6, tone: "mid", anchor: "middle" });
  }
  /** What assets/turn.js needs to draw the same machine from any side. */
  model() {
    const { origin: [x, y], scale, azimuth, elevation } = this.P, [, top, width, height] = this.view.split(" ").map(Number);
    return { view: [width, height], origin: [x, y - top], scale, azimuth, elevation, solid: this.solid,
      frame: [...k.boxCorners(this.plate, -16, 0), ...k.boxCorners(k.insetPlan(this.plate, 24), 0, this.top)] };
  }
  svg(label) {
    const o = this.at([0, 0, 0]);
    const axis = v => this.at(v).map((n, i) => +(n - o[i]).toFixed(4));
    const axes = [o.map(n => +n.toFixed(2)), axis([1, 0, 0]), axis([0, 1, 0]), axis([0, 0, 1])];
    return `<svg class="iso-svg" viewBox="${this.view}" data-axes="${axes.flat().join(" ")}" role="group" aria-label="${label}">${this.out.join("").replace(/ data-free(="[^"]*")?/g, "").replace(/ d="([^"]+)"/g, (_, d) => ` d="${short(d)}"`)}</svg>`;
  }
}

/** Rewrites a path in relative steps of a tenth of a unit, which is less than a screen pixel and half the size. */
function short(d) {
  let x = 0, y = 0, sx = 0, sy = 0, out = "", last = "";
  for (const [, op, rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    if (op === "Z") { out += "z"; [x, y] = [sx, sy]; last = "z"; continue; }
    if (op !== "M" && op !== "L") throw new Error(`Unexpected path step ${op}`);
    const n = rest.match(/-?[\d.]+/g).map(v => Math.round(v * 10));
    for (let i = 0; i < n.length; i += 2) {
      const [dx, dy] = [n[i] - x, n[i + 1] - y], move = op === "M" && !i;
      [x, y] = [n[i], n[i + 1]];
      if (move) [sx, sy] = [x, y]; else if (!dx && !dy) continue;
      const num = v => String(v / 10).replace(/^(-?)0\./, "$1.");
      const pair = move ? `${num(x)} ${num(y)}` : num(dx) + (dy < 0 ? "" : " ") + num(dy);
      out += move ? "M" + pair : last === "l" ? (dx < 0 ? "" : " ") + pair : "l" + pair;
      last = move ? "M" : "l";
    }
  }
  return out;
}
