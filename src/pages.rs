use leptos::prelude::*;

pub struct Page {
    pub name: &'static str,
    /// Folder the page is written to. Home has none.
    pub path: &'static str,
    pub about: &'static str,
}

pub const ALL: &[Page] = &[
    Page { name: "Home", path: "", about: "The portfolio of Anudeep Rao." },
    Page { name: "About", path: "about", about: "About Anudeep Rao." },
    Page { name: "Projects", path: "projects", about: "Projects by Anudeep Rao." },
    Page { name: "Work", path: "work", about: "Where Anudeep Rao has worked." },
    Page { name: "Blog", path: "blog", about: "Writing by Anudeep Rao." },
];

/// Links are relative, so the site works both under /portfolio/ and on its own domain.
pub fn root(page: &Page) -> &'static str { if page.path.is_empty() { "./" } else { "../" } }

fn content(page: &Page) -> AnyView {
    match page.path {
        "about" => view! {
            <p>"You can find me on GitHub as " <a href="https://github.com/anudeep512">"anudeep512"</a> "."</p>
        }.into_any(),
        "projects" => view! {
            <h2><a href="https://github.com/anudeep512/portfolio">"This site"</a></h2>
            <p>"The hall behind this text is drawn live by a small renderer written in Rust. Every stone is placed by code, and the fire casts the shadows."</p>
            <p>"The pages are written with Leptos and saved as plain HTML, so they open before the hall does."</p>
        }.into_any(),
        "work" => view! { <p>"Nothing here yet."</p> }.into_any(),
        "blog" => view! { <p>"No posts yet."</p> }.into_any(),
        _ => ().into_any(),
    }
}

pub fn html(page: &Page) -> String {
    let root = root(page);
    let home = page.path.is_empty();
    let title = if home { "Anudeep Rao".to_string() } else { format!("{}, Anudeep Rao", page.name) };
    let links = ALL.iter().map(|p| {
        let href = if p.path.is_empty() { root.to_string() } else { format!("{root}{}/", p.path) };
        view! { <a href=href aria-current=(p.path == page.path).then_some("page")>{p.name}</a> }
    }).collect_view();
    let name = if home {
        view! { <h1 class="name">"Anudeep Rao"</h1> }.into_any()
    } else {
        view! { <p class="name"><a href=root>"Anudeep Rao"</a></p> }.into_any()
    };
    let main = (!home).then(|| view! { <main><h1>{page.name}</h1>{content(page)}</main> });
    let section = if home { "home" } else { page.path };

    let doc = view! {
        <html lang="en">
            <head>
                <meta charset="utf-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <title>{title}</title>
                <meta name="description" content=page.about/>
                <meta name="theme-color" content="#0b0c0c"/>
                <link rel="icon" href=format!("{root}assets/icon.svg")/>
                <link rel="preload" href=format!("{root}assets/fell.woff2") r#as="font" r#type="font/woff2" crossorigin="anonymous"/>
                <link rel="preload" href=format!("{root}assets/garamond.woff2") r#as="font" r#type="font/woff2" crossorigin="anonymous"/>
                <link rel="stylesheet" href=format!("{root}assets/site.css")/>
                <script r#type="module" src=format!("{root}assets/site.js")></script>
            </head>
            <body>
                <canvas id="hall" aria-hidden="true"></canvas>
                <div id="page" data-section=section>
                    <header>{name}<a class="to-menu" href="#menu">"Menu"</a></header>
                    <nav id="menu" aria-label="Sections">{links}</nav>
                    {main}
                </div>
                <p class="hint" aria-hidden="true"><kbd>"↑ ↓"</kbd>" choose "<kbd>"Enter"</kbd>" open"</p>
            </body>
        </html>
    };
    format!("<!DOCTYPE html>{}\n", doc.to_html())
}
