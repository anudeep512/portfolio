// Opens the built site in Chromium and tries every page and every drawing. Takes under a minute.
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check.mjs [folder for screenshots]
import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const ROOT = fileURLToPath(new URL("..", import.meta.url)), SHOTS = process.argv[2];
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
// Served under /portfolio/ as on GitHub Pages, so a link that only works at the root fails here too.
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://x").pathname;
    if (!path.startsWith("/portfolio/")) throw 0;
    let file = join(ROOT, normalize(decodeURIComponent(path.slice("/portfolio".length))));
    if (file.endsWith("/")) file += "index.html";
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const SITE = `http://127.0.0.1:${server.address().port}/portfolio/`;

let failed = 0;
const ok = (pass, what) => { if (!pass) failed++; console.log(pass ? "ok  " : "FAIL", what); };
const browser = await chromium.launch();
const wait = ms => new Promise(done => setTimeout(done, ms));

async function open(path, options = {}, theme = "dark") {
  const context = await browser.newContext({ viewport: { width: 1440, height: 860 }, ...options });
  if (theme) await context.addInitScript(t => { localStorage.theme = t; }, theme);
  const page = await context.newPage();
  page.errors = [];
  page.on("pageerror", e => page.errors.push(e.message));
  page.on("response", r => r.status() >= 400 && page.errors.push(`${r.status()} ${r.url()}`));
  await page.goto(SITE + path);
  return page;
}

/** One drawing: bring it on screen, press its parts and read its live line. */
const drawing = (page, name) => {
  const card = page.locator(`[data-fig=${name}]`);
  return {
    show: () => card.evaluate(e => e.scrollIntoView({ block: "center" })),
    part: q => card.locator(q).first(),
    all: q => card.locator(q),
    /** Waits until the live line matches. */
    async reads(pattern, what = "", within = 9000) {
      let text = "";
      for (const end = Date.now() + within; Date.now() < end; await wait(60)) {
        text = await card.locator("[data-readout]").innerText();
        if (pattern.test(text)) break;
      }
      ok(pattern.test(text), `${name}: ${what || text}${pattern.test(text) ? "" : `, but it reads "${text}"`}`);
    },
  };
};

const jobs = [
  async () => {
    const page = await open("projects/");
    const glasses = drawing(page, "glasses");
    await glasses.show();
    await glasses.reads(/^Listening/, "listens first");
    ok(await glasses.all("[data-step]").evaluateAll(all => all.every(e => e.getAttribute("visibility") === "hidden")), "glasses: no steps before the speech");
    await glasses.reads(/^Waiting/, "waits for approval");
    await glasses.part("[data-locked]").click();
    await glasses.reads(/blocked/, "payments stay blocked");
    await glasses.part("[data-key]").click();
    await glasses.reads(/^3 of 3/, "sends the reply after approval");

    const diffusion = drawing(page, "diffusion");
    await diffusion.show();
    await diffusion.part("[data-style=future]").click();
    await diffusion.reads(/^Done/, "finishes");
    ok((await diffusion.all("[data-flap]").allTextContents()).map(t => t || " ").join("") === "she will walk home", "diffusion: ends on the future sentence");

    const photos = drawing(page, "photos");
    await photos.show();
    await photos.part("[data-search=night]").click();
    await photos.reads(/^"night": 1 of 6/);
    ok(!page.errors.length, `first three drawings: no errors ${page.errors}`);
  },
  async () => {
    const page = await open("projects/");
    const threads = drawing(page, "concurrx");
    await threads.show();
    await threads.reads(/done in 2 rounds$/);
    await threads.part("[data-dial]").click();
    await threads.reads(/^8 threads.*1 round$/);

    const riscv = drawing(page, "riscv");
    await riscv.show();
    for (const line of ["R format: add x3, x4, x7", "S format: sd x5, 12(x6)", "I format: addi x9, x10, 12", "U format: lui x9, 0x10000", "J format: jal x0, 12", "B format: beq x4, x7, 16"]) {
      const text = (await riscv.part("[data-readout]").innerText()).replace(/\s+/g, " ");
      ok(text === line, `riscv: ${text}`);
      await riscv.part("[data-next]").press("Enter");
    }

    const sudoku = drawing(page, "sudoku");
    await sudoku.show();
    await sudoku.reads(/27 of 27/);
    await sudoku.part('[data-hit="0"]').click();
    await sudoku.reads(/^Not valid, 3 of 27/);
    await sudoku.part('[data-hit="0"]').click();
    await sudoku.reads(/^Valid/);
    ok(!page.errors.length, `last three drawings: no errors ${page.errors}`);
  },
  async () => {
    const page = await open("work/");
    const search = drawing(page, "search");
    await search.show();
    await search.reads(/^Nearest pin found/);
    await page.goto(SITE + "about/");
    await page.waitForURL(SITE, { timeout: 4000 });
    ok(true, "the old About address goes to Home");
  },
  async () => {
    const page = await open("projects/", { reducedMotion: "reduce" });
    const diffusion = drawing(page, "diffusion");
    await diffusion.show();
    await diffusion.reads(/^Done/, "goes straight to the end with less motion", 1000);
  },
  async () => {
    const page = await open("projects/", { javaScriptEnabled: false }, null);
    ok(await page.locator("figure .iso-svg").count() === await page.locator("figure").count(), "every drawing shows without scripts");
  },
  async () => {
    const page = await open("games/");
    const covers = page.locator(".covers img");
    // Covers load as they come near the screen, so bring each one up first.
    const broken = await covers.evaluateAll(async all => {
      const bad = [];
      for (const img of all) { img.loading = "eager"; await img.decode().catch(() => bad.push(img.src)); }
      return bad;
    });
    ok(await covers.count() > 0 && !broken.length && !page.errors.length, `games: every cover loads ${broken} ${page.errors}`);
  },
  async () => {
    const page = await open("games/");
    const rows = await page.locator(".parts li").evaluateAll(all => all.map(e => e.dataset.part));
    const lost = [];
    for (const name of rows) {
      await page.hover(`.parts [data-part=${name}]`);
      const red = await page.locator(`.rig g[data-part=${name}]`).evaluateAll(all => all.length > 0 && all.every(e => getComputedStyle(e).getPropertyValue("--body").trim() === "#d8351a"));
      if (!red) lost.push(name);
    }
    ok(rows.length === 8 && !lost.length, `games: every part of the PC lights up from its row ${lost}`);
    // Turning it: the canvas takes over, stays still afterwards, and still knows its parts.
    const draw = page.locator(".rig .draw"), canvas = draw.locator("canvas"), look = () => canvas.screenshot().then(b => b.toString("base64"));
    await draw.scrollIntoViewIfNeeded();
    const box = await draw.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
    const drag = async by => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + by / 2, y); await page.mouse.move(x + by, y); await wait(150); await page.mouse.up(); };
    ok(await canvas.count() === 0, "games: nothing extra is loaded before someone comes near the PC");
    await page.mouse.move(x, y);
    await canvas.waitFor({ state: "attached" });
    await drag(40);
    await page.waitForSelector(".draw.turned");
    const front = await look();
    await drag(200);
    await page.mouse.move(5, 5);
    await wait(300);
    const back = await look(), frames = await page.evaluate(async () => {
      let n = 0; const draw = WebGL2RenderingContext.prototype.drawArraysInstanced;
      WebGL2RenderingContext.prototype.drawArraysInstanced = function (...a) { n++; return draw.apply(this, a); };
      await new Promise(done => setTimeout(done, 500));
      WebGL2RenderingContext.prototype.drawArraysInstanced = draw;
      return n;
    });
    ok(front !== back && frames === 0, `games: the PC turns, then draws nothing while it rests (${frames} frames)`);
    await page.hover(".parts [data-part=case]");
    await wait(200);
    const red = await look();
    await page.mouse.move(x, y);
    await wait(200);
    ok(red !== back && await page.locator(".parts li.on").count() === 1, "games: parts light up both ways after it was turned");
    await draw.focus();
    await page.keyboard.press("ArrowLeft");
    await wait(900);
    ok(await look() !== red, "games: the arrow keys turn it");
    ok(!page.errors.length, `games: no errors ${page.errors}`);
  },
  async () => {
    const page = await open("", {}, null);
    const links = await page.locator("main a").evaluateAll(all => all.map(a => a.target));
    ok(links.length > 0 && links.every(t => t === "_blank"), "links in the text open in a new tab");
    ok(!/@\w+\.\w+/.test(await page.locator("body").innerText()), "the email address is not shown as text");
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.locator(".theme").click();
    await page.goto(SITE + "projects/");
    const after = await page.evaluate(() => document.documentElement.dataset.theme);
    ok(before === "dark" && after === "light", "dark is the default, and the switch is remembered on the next page");
  },
  async () => {
    // The menu swaps pages inside one document, because a new document resets the mouse cursor for a moment.
    const page = await open("");
    const menu = name => page.locator("nav a", { hasText: name }), now = () => page.evaluate(() => [window.same, document.title.split(",")[0], document.querySelector("nav [aria-current]").textContent, location.pathname.split("/").at(-2)].join());
    await page.evaluate(() => { window.same = 1; });
    await menu("Projects").click();
    await page.waitForURL(/projects/);
    const glasses = drawing(page, "glasses");
    await glasses.show();
    await glasses.reads(/^Listening/, "works after coming in through the menu");
    const depth = await page.evaluate(() => { scrollTo(0, 1500); return scrollY; });
    await menu("Games").click();
    await page.waitForURL(/games/);
    ok(await page.evaluate(() => scrollY) === 0, "a new page starts at the top");
    ok(await page.locator(".covers img").first().evaluate(i => i.decode().then(() => i.naturalWidth > 0)), "games: covers load after coming in through the menu");
    await page.waitForSelector(".draw.turns");
    await page.goBack();
    await page.waitForSelector("[data-fig]");
    ok(await page.evaluate(() => scrollY) === depth && await now() === "1,Projects,Projects,projects", `Back returns to the same place (${await now()})`);
    await page.goForward();
    await page.waitForSelector(".rig");
    await menu("Home").click();
    await page.waitForSelector("#clock");
    await menu("Blog").click();
    await page.waitForURL(/blog/);
    ok(await now() === "1,Blog,Blog,blog" && !page.errors.length, `the menu never loads a new document ${page.errors}`);
    // Coming in on another page: the clock on Home has to start by itself.
    await page.reload();
    // An old copy in the browser, from before an update, must not force a full load. So it has to ask.
    const [asked] = await Promise.all([page.waitForRequest(/work\/$/, { timeout: 4000 }), menu("Work").hover()]);
    ok((await asked.allHeaders())["cache-control"] === "max-age=0", "the menu asks for the newest copy of a page");
    await menu("Home").click();
    await page.waitForFunction(() => /^\d\d:\d\d \/\/ /.test(document.querySelector("#clock")?.textContent ?? ""), null, { timeout: 3000 });
    ok(!page.errors.length, `the clock runs after coming in through the menu ${page.errors}`);
    await page.reload();
    ok(await page.locator("#clock").count() === 1, "a reload stays on the page in the address");
  },
  async () => {
    // A phone browser in dark mode darkens light pages by itself, unless they ask it not to.
    const forced = await chromium.launch({ args: ["--blink-settings=forceDarkModeEnabled=true"] });
    const page = await forced.newPage({ viewport: { width: 390, height: 844 }, colorScheme: "dark" });
    await page.addInitScript(() => { localStorage.theme = "light"; });
    await page.goto(SITE);
    const shot = (await page.screenshot({ clip: { x: 2, y: 200, width: 1, height: 1 } })).toString("base64");
    const level = await page.evaluate(async data => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
      const pen = document.createElement("canvas").getContext("2d"); pen.drawImage(image, 0, 0);
      return pen.getImageData(0, 0, 1, 1).data[0];
    }, shot);
    await forced.close();
    ok(level > 200, `light mode stays light in a dark phone browser (paper level ${level})`);
  },
  // No page may scroll sideways, in either colour mode.
  ...[[320, 568], [390, 844], [844, 390], [820, 1180], [1024, 768], [1440, 900], [2560, 1440]].map(([width, height]) => async () => {
    for (const theme of ["dark", "light"]) for (const path of ["", "projects/", "work/", "games/", "blog/"]) {
      const page = await open(path, { viewport: { width, height } }, theme);
      await wait(200);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0 || page.errors.length) ok(false, `${width} wide, ${theme}, /${path}: ${over}px too wide ${page.errors}`);
      if (SHOTS) await page.evaluate(() => Promise.all([...document.images].map(i => { i.loading = "eager"; return i.decode().catch(() => {}); })));
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `${path.slice(0, -1) || "home"}-${width}-${theme}.png`), fullPage: true });
      await page.context().close();
    }
    ok(true, `looked at every page ${width} wide`);
  }),
];

if (SHOTS) mkdirSync(SHOTS, { recursive: true });
for (const result of await Promise.allSettled(jobs.map(job => job()))) if (result.status === "rejected") ok(false, String(result.reason).split("\n")[0]);
await browser.close();
server.close();
console.log(failed ? `${failed} failed` : "All good");
process.exit(failed ? 1 : 0);
