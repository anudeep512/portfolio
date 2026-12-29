# Portfolio

The portfolio site of Anudeep Rao, live at <https://anudeep512.github.io/portfolio/>.

- `src/` writes the pages with Leptos. The words are in `src/pages.rs`.
- `drawing/` is the 3D building: a WebGL2 renderer in Rust, compiled to WebAssembly. The furniture of each floor is in `drawing/src/building.rs`.
- `assets/` holds the styles, fonts and page script, plus the built renderer (`drawing.js`, `drawing_bg.wasm`).
- `index.html` and the `about`, `projects`, `work` and `blog` folders are built files. Edit `src/pages.rs` instead.

## Building

    rustup target add wasm32-unknown-unknown
    cargo install wasm-bindgen-cli --version 0.2.131
    npm install -g binaryen
    tools/build.sh
    python3 -m http.server 8000   # then open http://localhost:8000

`cargo test --workspace` checks the pages and the building's geometry.

## Hosting

GitHub Pages serves the root of `main` as it is, with no build step there. Run `tools/build.sh` and commit the result before pushing.

## Connecting a domain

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

Instrument Sans for text, and a renamed subset of Routed Gothic for lettering, both under the SIL Open Font License (`assets/fonts-licence.txt`).
