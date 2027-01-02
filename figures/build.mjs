// Draws every machine and writes it where the page builder picks it up. Needs only Node.
import { mkdirSync, writeFileSync } from "node:fs";
import * as F from "./figures.mjs";
const out = new URL("./out/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const name of ["glasses", "diffusion", "photos", "concurrx", "riscv", "sudoku", "search", "pc"]) {
  const { b, label } = F[name]();
  const svg = b.svg(label);
  writeFileSync(new URL(`${name}.svg`, out), svg);
  // The PC can be turned, so the browser also gets its parts as numbers.
  if (name === "pc") writeFileSync(new URL("../assets/pc.json", import.meta.url), JSON.stringify(b.model()));
  console.log(name, (svg.length / 1024).toFixed(0) + " KB", (svg.match(/class="iso-solid/g) ?? []).length, "solids");
}
writeFileSync(new URL("../assets/data.js", import.meta.url), `// Written by figures/build.mjs.\nexport const PHOTOS = ${JSON.stringify(F.PHOTOS)};\nexport const GRID = ${JSON.stringify(F.GRID)};\nexport const NODES = ${JSON.stringify(F.NODES)};\nexport const EDGES = ${JSON.stringify(F.EDGES)};\n`);
