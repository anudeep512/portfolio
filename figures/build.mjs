// Draws every machine and writes it where the page builder picks it up. Needs only Node.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as F from "./figures.mjs";
import * as P from "./pads.mjs";
const out = new URL("./out/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const name of ["glasses", "diffusion", "photos", "concurrx", "riscv", "sudoku", "search"]) {
  const { b, label } = F[name]();
  const svg = b.svg(label);
  writeFileSync(new URL(`${name}.svg`, out), svg);
  console.log(name, (svg.length / 1024).toFixed(0) + " KB", (svg.match(/class="iso-solid/g) ?? []).length, "solids");
}
writeFileSync(new URL("../assets/data.js", import.meta.url), `// Written by figures/build.mjs.\nexport const PHOTOS = ${JSON.stringify(F.PHOTOS)};\nexport const GRID = ${JSON.stringify(F.GRID)};\nexport const NODES = ${JSON.stringify(F.NODES)};\nexport const EDGES = ${JSON.stringify(F.EDGES)};\n`);

// The controllers take a few seconds to draw, so they are only drawn again when pads.mjs changes.
// The file starts with its fingerprint. Then each device starts with \v and its name, and each frame with \f.
const pads = new URL("../assets/pads.txt", import.meta.url);
const mark = createHash("sha256").update(readFileSync(new URL("./pads.mjs", import.meta.url))).digest("hex").slice(0, 12);
let text = existsSync(pads) ? readFileSync(pads, "utf8") : "";
if (!text.startsWith(mark)) {
  text = mark + P.NAMES.map(name => "\v" + [name, ...P.draw(name)].join("\f")).join("");
  writeFileSync(pads, text);
  console.log("pads", (text.length / 1024).toFixed(0) + " KB");
}
// The page itself shows the middle frame, so it is complete without scripts.
for (const device of text.split("\v").slice(1)) {
  const [name, ...frames] = device.split("\f");
  writeFileSync(new URL(`${name}.txt`, out), frames[frames.length >> 1]);
}
