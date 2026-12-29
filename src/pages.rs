use leptos::prelude::*;

pub struct Page {
    pub name: &'static str,
    /// Folder the page is written to. Home has none.
    pub path: &'static str,
    pub about: &'static str,
    /// What the drawing beside the page shows.
    pub drawing: &'static str,
}

pub const ALL: &[Page] = &[
    Page { name: "Home", path: "", about: "Anudeep Rao, data engineer in Bengaluru.", drawing: "One building, pulled apart floor by floor: a studio, a workshop, a machine hall and a reading room. The red blocks are data on the move." },
    Page { name: "About", path: "about", about: "About Anudeep Rao.", drawing: "The studio. On the board, a graph being searched." },
    Page { name: "Projects", path: "projects", about: "Projects by Anudeep Rao.", drawing: "The workshop. The glasses, the text samples, the photo wall, the four-track machine and the small building are all on this page." },
    Page { name: "Work", path: "work", about: "Where Anudeep Rao has worked.", drawing: "The machine hall. Records come in on three lanes, pass two operators and end up in the store." },
    Page { name: "Blog", path: "blog", about: "Writing by Anudeep Rao.", drawing: "The reading room. The shelves are empty until the first post." },
];

/// Links are relative, so the site works both under /portfolio/ and on its own domain.
pub fn root(page: &Page) -> &'static str { if page.path.is_empty() { "./" } else { "../" } }

fn link(href: &'static str, text: &'static str) -> impl IntoView { view! { <a href=href>{text}</a> } }

/// One job or project: a heading, a quiet line of facts, then the text.
fn entry(title: impl IntoView, facts: &'static str, text: impl IntoView) -> impl IntoView {
    view! { <section><h2>{title}</h2><p class="facts">{facts}</p>{text}</section> }
}

fn about() -> impl IntoView {
    view! {
        <p>"I'm a data engineer at Goldman Sachs in Bengaluru. I build streaming and large-scale analytics pipelines, mostly in Java and Python."</p>
        <p>"Before that I studied computer science at IIT Hyderabad, from 2021 to 2025. I was a teaching assistant for Introduction to Programming, and I spent a semester making graph search run in parallel."</p>
        <p>"In my free time I mostly play video games."</p>
        <h2>"What I work with"</h2>
        <dl>
            <dt>"Languages"</dt><dd>"Java, Python, SQL, C++, C, Kotlin, JavaScript"</dd>
            <dt>"Data"</dt><dd>"Apache Flink, Kafka, Avro, Snowflake, SingleStore, PostgreSQL"</dd>
            <dt>"Services"</dt><dd>"Vert.x, React, Node.js, Express"</dd>
            <dt>"Machine learning"</dt><dd>"PyTorch, TensorFlow, spaCy, Rasa, on-device LLMs"</dd>
            <dt>"AI tools"</dt><dd>"Claude Code, Devin, GitHub Copilot"</dd>
        </dl>
        <h2>"Exams, 2021"</h2>
        <p>"All India Rank 437 in JEE Advanced and 689 in KVPY."</p>
        <h2>"Find me"</h2>
        <p>{link("https://github.com/anudeep512", "GitHub")} " and " {link("https://www.linkedin.com/in/anudeep-rao-perala", "LinkedIn")} "."</p>
    }
}

fn projects() -> impl IntoView {
    view! {
        {entry("LocalGlasses", "Android, Kotlin, LiteRT-LM, Whisper", view! {
            <p>"An Android app that connects to Ray-Ban Meta glasses and runs an AI agent on the phone itself. After one model download, the agent works offline."</p>
            <p>"The model can only suggest an action or draft a plan. Nothing runs until you approve it, and payments, passwords and one-time codes are blocked outright."</p>
            <p>"On a mid-range phone with a warm cache, the first word takes about 1.8 seconds on the GPU and 6.7 on the CPU."</p>
        })}
        {entry(link("https://github.com/anudeep512/Fine-Grained-TST-using-Diffusion", "Text style transfer with diffusion"), "Team project, PyTorch", view! {
            <p>"Changing one thing about a sentence, such as its tense, while keeping what it says. We built on the open-source DiffuSeq code, added style tokens through cross-attention and trained on StylePTB for over 100,000 iterations."</p>
        })}
        {entry(link("https://github.com/anudeep512/PhotoN", "PhotoN"), "Team project, React, Express, MongoDB", view! {
            <p>"A photo gallery and marketplace with albums, sharing and a locked folder. Gemini tags each upload with 5 keywords, so you can search your photos in plain words."</p>
        })}
        {entry(link("https://github.com/anudeep512/Compilers-Project", "ConcurrX"), "Team of 4, C++, Flex, Bison", view! {
            <p>"A small language for parallel programs, and its compiler. Tasks and timing across thread counts are part of the language, and it compiles down to C++."</p>
        })}
        {entry(link("https://github.com/anudeep512/portfolio", "This site"), "Rust, Leptos, WebGL2", view! {
            <p>"The building beside this text is drawn live by a small renderer written in Rust. Every wall, chair and conveyor is placed by code, and the lines are inked again on every frame."</p>
        })}
        <section>
            <h2>"Smaller ones, from college"</h2>
            <ul>
                <li>{link("https://github.com/anudeep512/Querer", "Querer")} ", a question and answer site on PostgreSQL (team project)"</li>
                <li>{link("https://github.com/anudeep512/RISC-V-Disassembler", "RISC-V disassembler")} " for 35 instructions, in C++"</li>
                <li>{link("https://github.com/anudeep512/PThread-vs-OpenMP", "Sudoku validator")} " written twice, to compare Pthreads with OpenMP"</li>
            </ul>
        </section>
    }
}

fn work() -> impl IntoView {
    view! {
        {entry("Goldman Sachs", "Data Engineer, Bengaluru. July 2025 to now", view! {
            <ul>
                <li>"Built Kafka pipelines that store high-volume event data for post-trade systems."</li>
                <li>"Added generic types and declarative validation to a framework that turns annotated Java into Apache Flink jobs."</li>
                <li>"Moved a set of XML enrichment rules to Java stream operators with AI assistance, in small reviewed batches."</li>
                <li>"Built a Python pipeline framework where a new derived field takes one SELECT statement."</li>
                <li>"Moved a heavy daily graph computation from SingleStore to Snowflake, where it runs much faster."</li>
                <li>"Built REST APIs in Vert.x, and the React interface that sits on them."</li>
            </ul>
        })}
        {entry("Goldman Sachs", "ML Intern, Bengaluru. May to July 2024", view! {
            <p>"Built a chat assistant with Rasa and spaCy that turns plain-English questions into data API calls. Every use case goes through one shared layer, so adding another is mostly configuration."</p>
        })}
        {entry("IIT Hyderabad", "Undergraduate research with Dr. Sathya Peri. August to December 2023", view! {
            <p>"Wrote parallel versions of the search algorithm for Navigable Small World graphs, which are used to find nearest neighbours. They ran 1.7 to 2 times faster than the sequential one. "
            {link("https://github.com/anudeep512/NSW-Parallelisation", "Code, report and poster")} "."</p>
        })}
    }
}

fn content(page: &Page) -> AnyView {
    match page.path {
        "about" => about().into_any(),
        "projects" => projects().into_any(),
        "work" => work().into_any(),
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
    let intro = home.then(|| view! { <p class="intro">"Data engineer at Goldman Sachs, Bengaluru. I build streaming and large-scale analytics pipelines."</p> });
    let main = (!home).then(|| view! { <main><h1>{page.name}</h1>{content(page)}</main> });
    let section = if home { "home" } else { page.path };

    let doc = view! {
        <html lang="en">
            <head>
                <meta charset="utf-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <title>{title}</title>
                <meta name="description" content=page.about/>
                <meta name="theme-color" content="#f3f4f3"/>
                <link rel="icon" href=format!("{root}assets/icon.svg")/>
                <link rel="preload" href=format!("{root}assets/lettering.woff2") r#as="font" r#type="font/woff2" crossorigin="anonymous"/>
                <link rel="preload" href=format!("{root}assets/instrument.woff2") r#as="font" r#type="font/woff2" crossorigin="anonymous"/>
                <link rel="stylesheet" href=format!("{root}assets/site.css")/>
                <script r#type="module" src=format!("{root}assets/site.js")></script>
            </head>
            <body>
                <canvas id="drawing" aria-hidden="true"></canvas>
                <div id="page" data-section=section>
                    <header>{name}{intro}<a class="to-menu" href="#menu">"Menu"</a></header>
                    <nav id="menu" aria-label="Sections">{links}</nav>
                    <figure><div id="frame"></div><figcaption>{page.drawing}</figcaption></figure>
                    {main}
                </div>
            </body>
        </html>
    };
    format!("<!DOCTYPE html>{}\n", doc.to_html())
}
