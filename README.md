# Portfolio

The portfolio site of Anudeep Rao. This is the first static page; no build step is needed.

    python3 -m http.server 8000   # then open http://localhost:8000

- `index.html` holds the page, its styles and the menu script.
- `skyline.svg` is drawn by `tools/skyline.py`. Edit the script and rerun it to change the scene.
- `fonts/` holds IM Fell Double Pica by Igino Marini, under the SIL Open Font License (`fonts/OFL.txt`).

## Hosting

GitHub Pages serves the site from the root of `main`, so a push to `main` updates it.
Turn it on once under Settings > Pages: Source "Deploy from a branch", branch `main`, folder `/ (root)`.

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
