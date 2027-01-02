# Portfolio

The portfolio site of Anudeep Rao Perala, live at <https://anudeep512.com>.

- `src/` writes the pages with Leptos. The words are in `src/pages.rs`.
- `figures/figures.mjs` draws the machines, one function each, on top of the [Anatomy](https://github.com/wheresryan22/anatomy) kit in `figures/kit` (MIT). `figures/bench.mjs` is the small layer in between.
- `assets/figures.js` makes them work, and `assets/figures.css` colours them.
- `index.html`, the page folders and `assets/data.js` are built files. `about/` only forwards old links to Home.
- `src/icons/` holds the skill and employer icons. Their sources and licences are in `src/icons/LICENCE.txt`.

`CLAUDE.md` has the design decisions and explains how the drawings work, for people and for AI tools.

## Building

    tools/build.sh                # needs Node and Rust
    python3 -m http.server 8000   # then open http://localhost:8000

Styles and scripts are loaded with a `?v=` that changes when they do, so always finish an edit with `tools/build.sh`.

Run `cargo test` after a build to check the pages, and `node tools/check.mjs` to try them in a browser (it needs Playwright).

## Hosting

GitHub Pages serves the root of `main` as it is, with no build step there. Run `tools/build.sh` and commit the result before pushing.

## Domain

The site is on `anudeep512.com`. The `CNAME` file holds that name, so don't delete it. `www.anudeep512.com` and the old `anudeep512.github.io/portfolio/` address redirect to it. This is how it was connected, and how to connect another one:

1. Buy the domain from any registrar.
2. Under Settings > Pages > Custom domain, enter it and save. Do this before the DNS step, so nobody else can claim the domain on GitHub Pages.
3. At the registrar, remove any default records for the bare domain and add:

   | Type  | Name  | Value                 |
   | ----- | ----- | --------------------- |
   | A     | `@`   | `185.199.108.153`     |
   | A     | `@`   | `185.199.109.153`     |
   | A     | `@`   | `185.199.110.153`     |
   | A     | `@`   | `185.199.111.153`     |
   | CNAME | `www` | `anudeep512.github.io` |

4. Wait for DNS, which can take up to 24 hours, then tick "Enforce HTTPS" on the same Pages screen.

Records are from [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Fonts

JetBrains Mono, under the SIL Open Font License (`assets/fonts-licence.txt`).
