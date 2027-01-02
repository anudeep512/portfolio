# Portfolio of Anudeep Rao Perala

A personal site, live at <https://anudeep512.com>. It has 5 pages: Home, Projects, Work, Games and Blog. A Rust program writes them as plain HTML. The drawings are SVG made at build time, and a small script moves them.

Keep this file true. When a change makes a line here wrong, fix the line in the same change.

## Commands

```sh
tools/build.sh                # draws the machines, then writes the pages. Needs Node and Rust
cargo test                    # checks the pages
python3 -m http.server 8000   # look at it on http://localhost:8000

npm install --no-save playwright && npx playwright install chromium   # once
node tools/check.mjs          # tries every page and drawing in Chromium, in under a minute
node tools/check.mjs shots    # the same, and saves pictures of every page. Do not commit them
```

After any edit: build, `cargo test`, `node tools/check.mjs`, then look at the pictures in both colour modes at phone and desktop width.

## Publishing

GitHub Pages serves the root of `main` with no build step. So:

- **The built files are committed.** `index.html`, `projects/`, `work/`, `games/`, `blog/`, `about/`, `assets/data.js` and `assets/pc.json` are written by the build. Never edit them by hand.
- **Merging to `main` changes the live site** in under a minute. Work on a branch and open a pull request.
- The site is served from the root of `anudeep512.com`. GitHub Pages reads that name from the `CNAME` file, so never delete it: without it the site goes back to `anudeep512.github.io/portfolio/`. Every address in the pages stays relative (`./` from Home, `../` from the other pages), so the site works at both. `tools/check.mjs` serves it under `/portfolio/`, which catches the ones that aren't.
- Styles, scripts and the tab icon carry `?v=<fingerprint>`, set in `src/main.rs`. It changes with the files, so a browser never mixes a new page with old styles. An edit that skips the build keeps the old fingerprint.
- Pages lets browsers keep a page for 10 minutes. If a change seems to be missing, do a hard refresh first.

## Where things are

| Path | What it is |
| --- | --- |
| `src/pages.rs` | Every word on the site and the layout of each page |
| `src/games.rs` | The games on the Games page |
| `assets/games/` | Their covers. `large/` has the ones at the top of the page |
| `assets/cursor/` | The mouse cursor, drawn by `tools/cursor.mjs` |
| `src/main.rs` | Writes the files, sets the fingerprint, holds the test |
| `assets/icon.svg` | The browser tab icon |
| `src/icons/` | Skill, employer and interface icons. Sources are in `LICENCE.txt` there |
| `assets/site.css` | The look of the pages |
| `assets/figures.css` | The colours of the drawings |
| `assets/figures.js` | Makes the drawings work |
| `assets/pages.js` | Changes the page when you use the menu, without loading a new document |
| `assets/turn.js` | Turns the PC on Games. `assets/pc.json` holds its parts as numbers |
| `figures/figures.mjs` | One function per drawing |
| `figures/bench.mjs` | The layer between our drawings and the Anatomy kit |
| `figures/kit/` | The Anatomy kit, copied unchanged |
| `figures/out/` | SVG made by the build. Not committed |
| `tools/` | The build and the browser check |

## What it is made with

- **Rust and [Leptos](https://leptos.dev) 0.8** with only the `ssr` feature. Leptos is used as a typed HTML writer. No WebAssembly and no framework code reaches the browser.
- **[Anatomy](https://github.com/wheresryan22/anatomy)** (MIT) for the drawings. See below.
- **Plain CSS and plain JavaScript.** No npm packages, no bundler, no CSS framework.
- **[JetBrains Mono](https://www.jetbrains.com/lp/mono/)** (SIL Open Font License), served from `assets/`.
- **Icons** from Devicon, Simple Icons, Lucide, Feather and Lobe Icons, with a few drawn here. They are pasted into the page as SVG, so they cost no requests.
- **Playwright**, only to check the site.

## Design decisions

The owner chose these. Don't undo one without asking.

**Look**
- Architectural line drawing: ink lines, pale solids, one red. The drawing *language* is the reference, not buildings. No houses, no game scenery.
- Red means "data moving" or "press this" inside a drawing, and "you are here" or "this is a link" on the page. Don't use it as decoration.
- JetBrains Mono for everything.
- Clean and uncluttered comes first. No boxes around text, no cards inside cards. Leave room around things.
- It should read as a software engineer's own site. No stock phrases, no filler, no generic AI-made look.

**Colour modes**
- Dark is the default. The switch at the top right is remembered in `localStorage.theme`. An inline script in `<head>` sets the mode before the first paint, so there is no flash.
- Dark values are in `:root` and `.iso-svg`, light values under `[data-theme=light]`. A new colour needs both.
- Light mode uses `color-scheme: only light`. Without `only`, a phone browser in dark mode darkens the light page by itself.
- In dark mode the drawings stay **light objects on a dark sheet**. Dark objects on a dark sheet were tried and looked flat.

**Tab icon:** a single A in black and white, picked by the owner. The initials AP and a red version were tried and rejected. The tile is black in a light browser and white in a dark one. It must stay readable at 16 pixels.

**Header:** only the menu, centred, with the open page filled in red. No name or logo at the left.

**Home**, in this order:
1. Name, then rows of icon tiles: role @ employer, place and local time, links.
2. About, Education, Skills (with CS fundamentals as its last group), Scholastic achievements.
- The clock shows Bengaluru time and how far it is from the visitor's own clock.
- Home scrolls. Squeezing it into one screen was tried and rejected.

**Projects:** words on the left, a working drawing on the right. The title links to the repository. Under each drawing there's a hint and a live reading. The strip above it, with a figure number and a title, was removed: don't bring it back.

**Work:** logo, employer and role, dates at the right, plain bullet points, then the tools as icons with names. The points were once in boxes and looked cluttered.

**Games:** no "Games" title, as the owner asked. Its one line of text, "I play games in my free time", is the page's `h1`. A bigger title, "Free time is game time", was tried and rejected. Then Steam and Xbox profiles in icon tiles, as on Home. Then Top 3 and Playing now share one row of 5 big covers, with no numbers before the names, then My PC: a drawing of the owner's PC that you can turn, beside its parts (`PC` in `src/pages.rs`), then Recents: every completed game as a smaller cover, newest first. Controllers and a keyboard drawn in text characters were tried and removed. So were the game count and an OST links section. Completion dates and DLC are left out, as the owner asked. Covers are the official store art, never redrawn. Only the small ones load lazily.

**Mouse cursor:** a rounded arrow in ink, red over anything you can press. It's plain CSS (`--point` and `--press` in `site.css`), so it costs nothing while moving. Don't replace it with a script that follows the mouse. Anything new that can be pressed needs `cursor: var(--press)`.

**Changing pages:** a browser shows its own cursor for a moment whenever a document is replaced, and the owner saw that as a flicker. So `assets/pages.js` fetches the next page when you point at its link and swaps `<main>`. Each page is still a whole HTML file with normal links, which is what you get without scripts. What this asks of the rest:
- It asks the server if the browser's copy of a page is still good. Old copies, kept for 10 minutes after an update, brought the flicker back.
- Pages you've seen are kept whole. A script runs once, and sets up what it hasn't seen yet when the `newpage` event fires.
- Only `<main>`, the title and the open tab in the menu change. Anything else that differs between pages needs a line in `show()`.
- Don't add `@view-transition`: it covers the page, and the cursor flickers again.

**Links:** links in the text open in a new tab, through `link()` in `src/pages.rs`. The menu stays in the same tab. The email is a link that reads "E-Mail", and the address is never shown as text.

**Speed**
- Nothing is redrawn unless it is on screen and has something left to do. An earlier version drew a full-window WebGL scene every frame and kept the main thread busy all the time. Don't bring back a permanent animation loop. The PC on Games uses WebGL too, but only while it turns.
- The page must be complete without scripts. The drawings are already in the HTML.

## Words

- Short sentences, contractions, digits for numbers, no em dashes. Say what a thing does.
- Don't invent facts, numbers, dates or skills. If something isn't on the site or in a linked repository, ask the owner.
- **This repository is public, branches included.** Pushing a draft publishes it.
- Describe employer work by what was built and with which public technology. No internal names (projects, tools, clients, teams) and no business volumes.
- Say "Team project" or "Course project" where it was one.
- If a drawing only illustrates an idea, its caption says so.

## How the drawings use Anatomy

Anatomy is an agent skill with a small drawing kit that has no dependencies. Its idea: explain a concept by inventing an object whose working *is* the concept. We follow that idea and part of its card (hint and live reading), and we use its kit for the geometry. The moving parts, the colours and the machines are ours.

`figures/kit/` holds 3 of its files, unchanged: `iso-kit.mjs` (projection, solids, lines, text on faces), `lathe.mjs` (round parts) and `tube.mjs` (pipes). Keep its `LICENSE`. Put changes in `bench.mjs` instead, so the kit can be updated by copying the files again.

The way from idea to page:

1. `figures/figures.mjs`: a function builds the object from solid parts on a `Bench` and returns `{ b, label }`. The label describes the picture for screen readers.
2. `figures/build.mjs` writes it to `figures/out/<name>.svg`, and writes the data shared with the browser to `assets/data.js`.
3. `figure!` in `src/pages.rs` puts that SVG in the page with its hint and first reading.
4. `assets/figures.js` finds the card by `data-fig="<name>"` and moves its parts.

### Coordinates

`x` goes right and down the screen, `y` goes left and down, `z` goes up. Front faces look along `+y`. There is no depth sorting between parts: **add them from back to front**. If a part shows through another one, change the order.

The SVG stores its own directions in `data-axes`, so the script can move a part along x, y and z with the same projection. Never write screen offsets by hand.

### Bench

`base(name)` draws the plate that every machine stands on. Then `box`, `can` (cylinder), `ball`, `disc`, `pipe`, `knob`, `screws`, `ring`, `line`, `text`, and flat fills with `front`, `side` and `topRect`. `group(attrs, build)` wraps parts so the script can find them. Tones are `hi`, `mid`, `lo` and `faint`. Fills are the `.f-*` classes in `figures.css`.

### Movement

Each entry in `setups` in `figures.js` gets a `Machine`:

- `m.run(step)` calls `step(seconds)` each frame until it returns `false`. There is one clock for the whole page. With reduced motion it jumps straight to the end.
- `m.move(el, x, y, z)` moves a part, `m.press(el)` dips a button, `m.say(text)` sets the live reading.
- `onPress(el, act)` handles mouse, touch and keyboard. Anything you can press also needs `tabindex="0"`, `role="button"` and an `aria-label` in the SVG, or a twin that has them.
- A function returned from the setup runs once, when the drawing first comes on screen.

### The machines

| Name | Page | The idea it shows |
| --- | --- | --- |
| `glasses` | LocalGlasses | You speak, a plan appears, nothing runs until you approve it. Payments stay locked either way |
| `diffusion` | Text style transfer | Noise turns into a sentence, step by step. Illustration, no model runs |
| `photos` | PhotoN | Search matches keywords, and the locked folder is skipped |
| `concurrx` | ConcurrX | The same 8 tasks on 1, 2, 4 or 8 threads |
| `riscv` | RISC-V disassembler | 32 switches, decoded live by the same rules |
| `sudoku` | Sudoku validator | 27 independent checks shared between threads |
| `pc` | Games | The owner's PC, drawn from a photo. Pointing at a part or its row turns both red. It turns when dragged, or with the arrow keys. No entry in `setups`, see below |
| `search` | Work, IIT Hyderabad | 4 searches hop across a graph towards the flag |

### Turning the PC

- `Bench` notes every part as numbers while it draws (`note`), and the build saves the PC's as `assets/pc.json`. So the still SVG and the one that turns are the same object. Change it only in `pc()`.
- `b.behind(...)` adds what only a turned PC shows, such as the back.
- `assets/turn.js` is a small WebGL 2 program without libraries. It draws with the same projection, shading steps and colours, so the swap on the first drag can't be seen. Without WebGL the still drawing stays.
- It fetches the numbers when somebody comes near the drawing. It draws a frame only when something changed, so a resting PC costs nothing. Keep it that way: no idle spin.
- On a phone, a sideways drag turns it and an up or down drag still scrolls the page.
- It knows boxes, cylinders, discs, pipes, flat shapes, lines, dots and text. Anything passed to `b.add` as raw SVG will be missing from it.

What a reading says must come from what the drawing really does. Never show a made-up number.

### Adding a project

1. Read the project's repository first. Pick the one idea that makes it interesting, and an object that works that way.
2. Write the function in `figures.mjs` and add its name to the list in `build.mjs`.
3. Add the `project(...)` block with `figure!` in `src/pages.rs`.
4. Add its movement to `setups` in `figures.js`. This is required: every card on a page needs an entry.
5. Build, zoom in on the joints in both colour modes, and add its controls to `tools/check.mjs`.

## Smaller jobs

- **Add a skill:** put an SVG with a `viewBox` in `src/icons/`, use `currentColor` if the mark is black or white, make its ids unique across the page, note its source in `LICENCE.txt`, and add it to `SKILLS`. Names longer than 16 letters take two columns by themselves.
- **Add a job:** another `job(place(...), ...)` in `work()`. Only the current job passes `true`.
- **Add a game:** a line at the top of `COMPLETED` in `src/games.rs`, and its official 2:3 cover as `assets/games/<cover>.webp`, 340 by 510 pixels. Games in `TOP` and `PLAYING` also need a 600 by 900 one in `assets/games/large/`. `cargo test` fails if a cover is missing.
- **Add a page:** an entry in `ALL`, a function, and a branch in `html()`. The menu builds itself.

## Known limits

- Checked in Chromium only, not in Safari or Firefox.
- Blog has no posts yet.
