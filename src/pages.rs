use leptos::prelude::*;

pub struct Page {
    pub name: &'static str,
    /// Folder the page is written to. Home has none.
    pub path: &'static str,
    pub about: &'static str,
}

pub const ALL: &[Page] = &[
    Page { name: "Home", path: "", about: "Anudeep Rao, data engineer in Bengaluru. Streaming and large-scale analytics pipelines." },
    Page { name: "Projects", path: "projects", about: "Projects by Anudeep Rao, each with a working drawing of what is inside." },
    Page { name: "Work", path: "work", about: "Where Anudeep Rao has worked." },
    Page { name: "Blog", path: "blog", about: "Writing by Anudeep Rao." },
];

/// Links are relative, so the site works both under /portfolio/ and on its own domain.
pub fn root(page: &Page) -> &'static str { if page.path.is_empty() { "./" } else { "../" } }

fn link(href: &'static str, text: &'static str) -> impl IntoView { view! { <a href=href>{text}</a> } }

/// A drawing from figures/out in its frame. assets/figures.js finds it by name and makes it work.
macro_rules! figure {
    ($number:literal, $name:literal, $title:literal, $hint:expr, $readout:literal) => {
        view! {
            <figure data-fig=$name>
                <figcaption><span>"Fig "{$number}</span><span>{$title}</span></figcaption>
                <div class="draw" inner_html=include_str!(concat!("../figures/out/", $name, ".svg"))></div>
                <div class="panel"><span class="hint">{$hint}</span><output data-readout="" aria-live="off">{$readout}</output></div>
            </figure>
        }
    };
}

fn home() -> impl IntoView {
    view! {
        <section class="hero">
            <div>
                <h1>"Anudeep Rao"</h1>
                <p class="intro">"I'm a data engineer at Goldman Sachs in Bengaluru. I build streaming and large-scale analytics pipelines, mostly in Java and Python."</p>
                <p class="find">{link("https://github.com/anudeep512", "GitHub")}{link("https://www.linkedin.com/in/anudeep-rao-perala", "LinkedIn")}</p>
            </div>
            {figure!(1, "stream", "A stream processor", view! { <button r#type="button" data-pause="">"Pause"</button> }, "Records in, records kept")}
        </section>
        <section class="how">
            <p>"This is the kind of thing I work on. Records arrive on three lanes, the press adds a field to each one, the filter drops the ones nobody needs, and the rest go into storage."</p>
        </section>
        <section class="split">
            <h2>"About"</h2>
            <div>
                <p>"I studied computer science at IIT Hyderabad from 2021 to 2025. I was a teaching assistant for Introduction to Programming, and I spent a semester making graph search run in parallel."</p>
                <p>"I got All India Rank 437 in JEE Advanced and 689 in KVPY, both in 2021."</p>
                <p>"In my free time I mostly play video games."</p>
            </div>
        </section>
        <section class="split">
            <h2>"What I work with"</h2>
            <dl>
                <dt>"Languages"</dt><dd>"Java, Python, SQL, C++, C, Kotlin, JavaScript"</dd>
                <dt>"Data"</dt><dd>"Apache Flink, Kafka, Avro, Snowflake, SingleStore, PostgreSQL"</dd>
                <dt>"Services"</dt><dd>"Vert.x, React, Node.js, Express"</dd>
                <dt>"Machine learning"</dt><dd>"PyTorch, TensorFlow, spaCy, Rasa, on-device LLMs"</dd>
                <dt>"AI tools"</dt><dd>"Claude Code, Devin, GitHub Copilot"</dd>
            </dl>
        </section>
    }
}

/// One project: what it is, how it works and who did it, beside a drawing of its insides.
fn project(title: impl IntoView, facts: &'static str, text: impl IntoView, figure: impl IntoView) -> impl IntoView {
    view! { <section class="project"><div class="words"><h2>{title}</h2><p class="facts">{facts}</p>{text}</div>{figure}</section> }
}

fn projects() -> impl IntoView {
    view! {
        <h1>"Projects"</h1>
        <p class="lead">"Each drawing shows how the project works inside. They all do something, so press the buttons."</p>
        {project("LocalGlasses", "Android, Kotlin, LiteRT-LM, Whisper", view! {
            <p>"An Android app that connects to Ray-Ban Meta glasses. You talk to it, and an AI agent on the phone works out what to do: call someone, reply on WhatsApp, open YouTube or change a setting."</p>
            <p>"The language model and the speech recognition both run on the phone. After one model download of about 2.6 GB, the agent works offline."</p>
            <p>"The model can only pick from a fixed list of actions or draft a plan. A plan waits until you approve it, and if you edit it you approve it again. Payments, passwords and one-time codes are blocked outright."</p>
            <p>"On a mid-range phone with a warm cache, the first word takes about 1.8 seconds on the GPU and 6.7 on the CPU."</p>
        }, figure!(1, "glasses", "The approval gate", "Press the red button to approve the plan, or try the locked box", "0 of 3 steps run, waiting for you"))}
        {project(link("https://github.com/anudeep512/Fine-Grained-TST-using-Diffusion", "Text style transfer with diffusion"), "Team project, Python, PyTorch", view! {
            <p>"Changing one thing about a sentence, such as its tense, while keeping what it says."</p>
            <p>"A diffusion model starts from noise and cleans it up a little at a time until a sentence is left. We built on the open-source DiffuSeq code and added style tokens through cross-attention, so the style you ask for steers every step."</p>
            <p>"We trained it on the StylePTB dataset for over 100,000 iterations."</p>
        }, figure!(2, "diffusion", "From noise to a sentence", "Pick a tense. This shows the idea, the model isn't running here", "Step 1,000 of 1,000"))}
        {project(link("https://github.com/anudeep512/PhotoN", "PhotoN"), "Team project, React, Express, MongoDB, Gemini", view! {
            <p>"A photo gallery and marketplace. It has albums, sharing, favourites, a bin, a locked folder, and feeds for public photos and people you follow."</p>
            <p>"When you upload a photo, Gemini looks at it and writes 5 keywords. When you search, Gemini turns your sentence into keywords too, and the two are matched. So you can look for your photos in plain words without tagging anything."</p>
            <p>"The app talks to its server through 50 REST endpoints."</p>
        }, figure!(3, "photos", "Search by keyword", "Press a word to search the rack", "7 photos, 5 keywords each"))}
        {project(link("https://github.com/anudeep512/Compilers-Project", "ConcurrX"), "Team of 4, C++, Flex, Bison", view! {
            <p>"A small programming language for parallel programs, and the compiler for it. You write tasks, and the language itself can time them across different thread counts."</p>
            <p>"Flex splits the source into tokens, Bison builds the structure, and a checking pass uses symbol tables to catch more than 30 kinds of error. What comes out is C++."</p>
        }, figure!(4, "concurrx", "Tasks on threads", "Turn the dial to change the number of threads", "8 tasks waiting"))}
        {project(link("https://github.com/anudeep512/RISC-V-Disassembler", "RISC-V disassembler"), "Course project, C++", view! {
            <p>"A processor instruction is just 32 bits. This program reads those bits and writes back the assembly line they came from. It knows 35 instructions across the R, I, S, B, U and J formats, and adds labels for the jumps."</p>
            <p>"The switches are live. Flip any of them and the same decoding rules run on this page."</p>
        }, figure!(5, "riscv", "One instruction, 32 switches", "Flip a switch, or press the screen for another example", "R format: add  x3, x4, x7"))}
        {project(link("https://github.com/anudeep512/PThread-vs-OpenMP", "Sudoku validator"), "Course project, C++, Pthreads, OpenMP", view! {
            <p>"Checking a finished sudoku means 27 separate questions: 9 rows, 9 columns and 9 boxes. None of them depends on another, so threads can share them out."</p>
            <p>"I wrote it twice, once with Pthreads and once with OpenMP, and timed both. OpenMP did better in my tests."</p>
        }, figure!(6, "sudoku", "27 checks, shared out", "Press a number to break the board", "27 checks to do"))}
        {project(link("https://github.com/anudeep512/Querer", "Querer"), "Team project, PostgreSQL", view! {
            <p>"A question and answer site, like a small Stack Overflow. My part was the database: the schema, the functions and the triggers."</p>
            <p>"The triggers do the bookkeeping. When a comment is added, the database raises that user's comment count by itself, so the app never has to remember to do it."</p>
        }, figure!(7, "querer", "Seven tables and a trigger", "Press the red button to post a comment", "Waiting for a comment"))}
        <section class="split">
            <h2>{link("https://github.com/anudeep512/portfolio", "This site")}</h2>
            <div>
                <p>"The pages are written by a Rust program using Leptos, and they arrive as plain HTML. The drawings are made with "
                {link("https://github.com/wheresryan22/anatomy", "Anatomy")} ", an open-source kit for this kind of line drawing. Each one only moves when it has something to do."</p>
            </div>
        </section>
    }
}

fn job(place: &'static str, facts: &'static str, text: impl IntoView) -> impl IntoView {
    view! { <section class="split"><div><h2>{place}</h2><p class="facts">{facts}</p></div><div>{text}</div></section> }
}

fn work() -> impl IntoView {
    view! {
        <h1>"Work"</h1>
        {job("Goldman Sachs", "Data Engineer, Bengaluru. July 2025 to now", view! {
            <ul>
                <li>"Built Kafka pipelines that store high-volume event data for post-trade systems."</li>
                <li>"Added generic types and declarative validation to a framework that turns annotated Java into Apache Flink jobs."</li>
                <li>"Moved a set of XML enrichment rules to Java stream operators with AI assistance, in small reviewed batches."</li>
                <li>"Built a Python pipeline framework where a new derived field takes one SELECT statement."</li>
                <li>"Moved a heavy daily graph computation from SingleStore to Snowflake, where it runs much faster."</li>
                <li>"Built REST APIs in Vert.x, and the React interface that sits on them."</li>
            </ul>
        })}
        {job("Goldman Sachs", "ML Intern, Bengaluru. May to July 2024", view! {
            <p>"Built a chat assistant with Rasa and spaCy that turns plain-English questions into data API calls. Every use case goes through one shared layer, so adding another is mostly configuration."</p>
        })}
        {project("IIT Hyderabad", "Undergraduate research with Dr. Sathya Peri. August to December 2023", view! {
            <p>"Finding the closest match in a big set of points is slow if you check them all. A Navigable Small World graph links each point to some of its neighbours, so a search can hop from pin to pin and always move closer."</p>
            <p>"A single search can stop too early at a pin that only looks closest. Running several from different starting points helps, and I wrote versions that run them in parallel. They were 1.7 to 2 times faster than the sequential one."</p>
            <p>{link("https://github.com/anudeep512/NSW-Parallelisation", "Code, report and poster")}</p>
        }, figure!(1, "search", "Four searches at once", "Press anywhere on the board to move the flag", "4 threads ready"))}
    }
}

fn blog() -> impl IntoView {
    view! { <h1>"Blog"</h1><p class="lead">"No posts yet."</p> }
}

pub fn html(page: &Page) -> String {
    let root = root(page);
    let home_page = page.path.is_empty();
    let title = if home_page { "Anudeep Rao".to_string() } else { format!("{}, Anudeep Rao", page.name) };
    let links = ALL.iter().map(|p| {
        let href = if p.path.is_empty() { root.to_string() } else { format!("{root}{}/", p.path) };
        view! { <a href=href aria-current=(p.path == page.path).then_some("page")>{p.name}</a> }
    }).collect_view();
    let content = match page.path {
        "projects" => projects().into_any(),
        "work" => work().into_any(),
        "blog" => blog().into_any(),
        _ => home().into_any(),
    };
    let drawn = page.path != "blog";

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
                {drawn.then(|| view! {
                    <link rel="stylesheet" href=format!("{root}assets/figures.css")/>
                    <script r#type="module" src=format!("{root}assets/figures.js")></script>
                })}
            </head>
            <body>
                <header>
                    <a class="name" href=root>"Anudeep Rao"</a>
                    <nav aria-label="Sections">{links}</nav>
                </header>
                <main>{content}</main>
            </body>
        </html>
    };
    format!("<!DOCTYPE html>{}\n", doc.to_html())
}

/// About is part of Home now. Old links to it still work.
pub const ABOUT: &str = "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Anudeep Rao</title><meta http-equiv=\"refresh\" content=\"0;url=../\"><link rel=\"canonical\" href=\"../\"></head><body><p><a href=\"../\">About is on the home page</a></p></body></html>\n";
