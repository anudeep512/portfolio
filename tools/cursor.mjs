// Draws the mouse cursors into assets/cursor/. Run it only after changing one: node tools/cursor.mjs
// They are PNG because Safari doesn't take SVG cursors. Each has a sharp version for dense screens.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = fileURLToPath(new URL("../assets/cursor/", import.meta.url));
mkdirSync(out, { recursive: true });
// Fill, then outline, from the colours in site.css.
const LOOKS = { dark: ["#eceded", "#0e0f11"], light: ["#1f2126", "#fbfbfa"], "press-dark": ["#ff6a4d", "#0e0f11"], "press-light": ["#c42c13", "#fbfbfa"] };
const arrow = ([fill, edge]) => `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><g stroke-linejoin="round"><path d="M5 5 21.5 11.2 14.2 14.2 11.2 21.5Z" fill="${edge}" stroke="${edge}" stroke-width="6"/><path d="M5 5 21.5 11.2 14.2 14.2 11.2 21.5Z" fill="${fill}" stroke="${fill}" stroke-width="2.6"/></g></svg>`;
const browser = await chromium.launch();
for (const scale of [1, 2]) {
  const page = await browser.newPage({ viewport: { width: 28, height: 28 }, deviceScaleFactor: scale });
  for (const [name, look] of Object.entries(LOOKS)) {
    await page.setContent(`<body style="margin:0">${arrow(look).replace("<svg", '<svg style="display:block"')}`);
    await page.screenshot({ path: `${out}${name}${scale === 2 ? "@2x" : ""}.png`, omitBackground: true });
  }
}
await browser.close();
