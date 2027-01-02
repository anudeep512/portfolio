use crate::games::{COMPLETED, Game, PLAYING, TOP};
use leptos::prelude::*;

pub struct Page {
    pub name: &'static str,
    /// Folder the page is written to. Home has none.
    pub path: &'static str,
    pub about: &'static str,
}

pub const ALL: &[Page] = &[
    Page { name: "Home", path: "", about: "Anudeep Rao Perala, data engineer in Bengaluru. Streaming and large-scale analytics pipelines." },
    Page { name: "Projects", path: "projects", about: "Projects by Anudeep Rao Perala, each with a working drawing of what is inside." },
    Page { name: "Work", path: "work", about: "Where Anudeep Rao Perala has worked." },
    Page { name: "Games", path: "games", about: "Games Anudeep Rao Perala has finished, is playing now, and likes most." },
    Page { name: "Blog", path: "blog", about: "Writing by Anudeep Rao Perala." },
];

/// Links are relative, so the site works both under /portfolio/ and on its own domain.
pub fn root(page: &Page) -> &'static str { if page.path.is_empty() { "./" } else { "../" } }

/// Links in the text open in a new tab. The menu stays in the same one.
fn link(href: &'static str, text: &'static str) -> impl IntoView { view! { <a href=href target="_blank" rel="noopener">{text}</a> } }

macro_rules! icon { ($name:literal) => { include_str!(concat!("icons/", $name, ".svg")) }; }

const GOLDMAN: &str = icon!("goldman-sachs");
const IITH_HOME: &str = r#"<img src="./assets/iit-hyderabad.webp" width="179" height="192" alt="">"#;
const IITH: &str = r#"<img src="../assets/iit-hyderabad.webp" width="179" height="192" alt="">"#;
const JEE: &str = r#"<img src="./assets/jee.webp" width="192" height="85" alt="">"#;
const NTA: &str = r#"<img src="./assets/nta.webp" width="192" height="191" alt="">"#;
const KVPY: &str = r#"<img src="./assets/kvpy.webp" width="110" height="88" alt="">"#;
const HBCSE: &str = r#"<img src="./assets/hbcse.webp" width="164" height="164" alt="">"#;

/// The logo of an employer or school, its name, and the dates on the right.
fn place(logo: &'static str, name: &'static str, role: impl IntoView, dates: &'static str, more: &'static str) -> impl IntoView {
    view! {
        <div class="place">
            <span class="logo" inner_html=logo></span>
            <div><h3>{name}</h3><p>{role}</p></div>
            <div class="when"><p>{dates}</p><p>{more}</p></div>
        </div>
    }
}

/// A drawing from figures/out in its frame. assets/figures.js finds it by name and makes it work.
macro_rules! figure {
    ($name:literal, $hint:literal, $readout:literal) => {
        view! {
            <figure data-fig=$name>
                <div class="draw" inner_html=include_str!(concat!("../figures/out/", $name, ".svg"))></div>
                <div class="panel"><span class="hint">{$hint}</span><output data-readout="" aria-live="off">{$readout}</output></div>
            </figure>
        }
    };
}

/// Shows the time in Bengaluru, and how far that is from the clock of whoever is reading.
const CLOCK: &str = r##"const clock = document.getElementById("clock");
function tick() {
  const now = new Date(), gap = 330 + now.getTimezoneOffset(), far = Math.abs(gap);
  const time = now.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  const hours = Math.floor(far / 60) + (far % 60 ? ":" + String(far % 60).padStart(2, "0") : "");
  clock.firstChild.textContent = time;
  clock.lastChild.textContent = " // " + (gap ? hours + (far === 60 ? " hr " : " hrs ") + (gap > 0 ? "ahead of you" : "behind you") : "same time as you");
  setTimeout(tick, 60000 - now % 60000 + 50);
}
tick();"##;

/// One line about me: an icon in a tile and its text.
fn fact(icon: &'static str, text: impl IntoView) -> impl IntoView {
    view! { <span class="fact"><span class="tile" inner_html=icon></span><span>{text}</span></span> }
}

fn home() -> impl IntoView {
    view! {
        <section class="hero">
            <h1>"Anudeep Rao Perala"</h1>
            <ul class="find">
                <li>{fact(icon!("role"), view! { "Data Engineer @ "<b>"Goldman Sachs"</b> })}</li>
                <li>
                    {fact(icon!("pin"), "Bengaluru, India")}
                    {fact(icon!("clock"), view! { <span id="clock"><span>"UTC+5:30"</span><i></i></span> })}
                </li>
                <li>
                    {fact(icon!("github"), link("https://github.com/anudeep512", "GitHub"))}
                    {fact(icon!("linkedin"), link("https://www.linkedin.com/in/anudeep-rao-perala", "LinkedIn"))}
                    {fact(icon!("x"), link("https://x.com/anudeep__512", "X"))}
                    {fact(icon!("mail"), link("mailto:peralaanudeeprao@gmail.com", "E-Mail"))}
                </li>
            </ul>
            <script inner_html=CLOCK></script>
        </section>
        <section class="split">
            <h2>"About"</h2>
            <div>
                <p>"Data Engineer at Goldman Sachs with a B.Tech in Computer Science from IIT Hyderabad, designing and building high-throughput real-time and large-scale analytics pipelines with Java, Python, Apache Flink, Apache Kafka, Snowflake and SingleStore."</p>
                <p>"Built Kafka streaming pipelines and a Python framework for analytics. Foundation in NLP, deep learning and parallel programming."</p>
                <p>"Diving deep into topics that I like. In my free time I mostly play video games."</p>
            </div>
        </section>
        <section class="split">
            <h2>"Education"</h2>
            {place(IITH_HOME, "Indian Institute of Technology, Hyderabad", "B.Tech in Computer Science", "2021 to 2025", "CGPA 8.10/10")}
        </section>
        <section class="split">
            <h2>"Skills"</h2>
            <div>
                {SKILLS.iter().map(|(group, list)| view! {
                    <h3>{*group}</h3>
                    {skills("skills", list)}
                }).collect_view()}
            </div>
        </section>
        <section class="split">
            <h2>"Scholastic achievements"</h2>
            <div class="places">
                {place(JEE, "JEE Advanced", "150,000 candidates", "All India Rank 437", "2021")}
                {place(NTA, "JEE Mains", "2.2 million candidates", "All India Rank 1493", "2021")}
                {place(KVPY, "KVPY", "100,000 students", "All India Rank 689", "2021")}
                {place(HBCSE, "Indian Olympiad Qualifier in Physics", "20,000 students", "Top 1% in India", "2021")}
                {place(HBCSE, "Indian Olympiad Qualifier in Chemistry", "20,000 students", "Top 1% in India", "2021")}
            </div>
        </section>
    }
}

type Skills = &'static [(&'static str, &'static str)];

/// Skills as icons with their names.
fn skills(class: &'static str, list: Skills) -> impl IntoView {
    view! { <ul class=class>{list.iter().map(|(name, icon)| view! { <li class:long={name.len() > 16}><span inner_html=*icon></span>{*name}</li> }).collect_view()}</ul> }
}

const SKILLS: &[(&str, Skills)] = &[
    ("Languages", &[("Java", icon!("java")), ("Python", icon!("python")), ("SQL", icon!("sql")), ("C++", icon!("cplusplus")), ("C", icon!("c")), ("Kotlin", icon!("kotlin")), ("JavaScript", icon!("javascript"))]),
    ("Data", &[("Flink", icon!("flink")), ("Kafka", icon!("kafka")), ("Avro", icon!("avro")), ("Snowflake", icon!("snowflake")), ("SingleStore", icon!("singlestore")), ("PostgreSQL", icon!("postgresql"))]),
    ("Web and services", &[("Vert.x", icon!("vertx")), ("React", icon!("react")), ("Node.js", icon!("nodejs")), ("Express", icon!("express"))]),
    ("Machine learning", &[("PyTorch", icon!("pytorch")), ("TensorFlow", icon!("tensorflow")), ("spaCy", icon!("spacy")), ("Rasa", icon!("rasa")), ("On-device LLMs", icon!("on-device"))]),
    ("AI tools", &[("Claude Code", icon!("claude")), ("Codex", icon!("codex")), ("OpenCode", icon!("opencode")), ("Pi", icon!("pi")), ("Devin", icon!("devin")), ("GitHub Copilot", icon!("copilot"))]),
    ("CS fundamentals", &[("DSA", icon!("dsa")), ("OS", icon!("os")), ("DBMS", icon!("dbms")), ("Compilers", icon!("compilers")), ("Deep Learning", icon!("deep-learning")), ("Data Mining", icon!("data-mining")), ("Computer Networks", icon!("networks")), ("Software Engineering", icon!("software-engineering")), ("Computer Architecture", icon!("architecture")), ("Topics in Deep Learning", icon!("deep-learning-topics")), ("Foundations of Machine Learning", icon!("machine-learning")), ("Parallel and Concurrent Programming", icon!("parallel"))]),
];

/// One project: what it is, how it works and who did it, beside a drawing of its insides.
fn project(title: impl IntoView, facts: &'static str, text: impl IntoView, figure: impl IntoView) -> impl IntoView {
    view! { <section class="project"><div class="words"><h2>{title}</h2><p class="facts">{facts}</p>{text}</div>{figure}</section> }
}

fn projects() -> impl IntoView {
    view! {
        <h1>"Projects"</h1>
        <p class="lead">"Each drawing shows how the project works inside. They all do something, so press the buttons."</p>
        {project(link("https://github.com/anudeep512/LocalGlasses", "LocalGlasses"), "Android, Kotlin, LiteRT-LM, Whisper", view! {
            <p>"An Android app that connects to Ray-Ban Meta glasses. You talk to it, and an AI agent on the phone works out what to do: call someone, reply on WhatsApp, open YouTube or change a setting."</p>
            <p>"The language model and the speech recognition both run on the phone. After one model download of about 2.6 GB, the agent works offline."</p>
            <p>"The model can only pick from a fixed list of actions or draft a plan. A plan waits until you approve it, and if you edit it you approve it again. Payments, passwords and one-time codes are blocked outright."</p>
            <p>"On a mid-range phone with a warm cache, the first word takes about 1.8 seconds on the GPU and 6.7 on the CPU."</p>
        }, figure!("glasses", "Speak, check the plan, then press the red button", "Nothing runs until you approve it"))}
        {project(link("https://github.com/anudeep512/Fine-Grained-TST-using-Diffusion", "Text style transfer with diffusion"), "Team project, Python, PyTorch", view! {
            <p>"Changing one thing about a sentence, such as its tense, while keeping what it says."</p>
            <p>"A diffusion model starts from noise and cleans it up a little at a time until a sentence is left. We built on the open-source DiffuSeq code and added style tokens through cross-attention, so the style you ask for steers every step."</p>
            <p>"We trained it on the StylePTB dataset for over 100,000 iterations."</p>
        }, figure!("diffusion", "Pick a tense. This shows the idea, the model isn't running here", "Step 1,000 of 1,000"))}
        {project(link("https://github.com/anudeep512/PhotoN", "PhotoN"), "Team project, React, Express, MongoDB, Gemini", view! {
            <p>"A photo gallery and marketplace. It has albums, sharing, favourites, a bin, a locked folder, and feeds for public photos and people you follow."</p>
            <p>"When you upload a photo, Gemini looks at it and writes 5 keywords. When you search, Gemini turns your sentence into keywords too, and the two are matched. So you can look for your photos in plain words without tagging anything."</p>
            <p>"The app talks to its server through 50 REST endpoints."</p>
        }, figure!("photos", "Press a word to search the rack", "7 photos, 5 keywords each"))}
        {project(link("https://github.com/anudeep512/Compilers-Project", "ConcurrX"), "Team of 4, C++, Flex, Bison", view! {
            <p>"A small programming language for parallel programs, and the compiler for it. You write tasks, and the language itself can time them across different thread counts."</p>
            <p>"Flex splits the source into tokens, Bison builds the structure, and a checking pass uses symbol tables to catch more than 30 kinds of error. What comes out is C++."</p>
        }, figure!("concurrx", "Turn the dial to change the number of threads", "8 tasks waiting"))}
        {project(link("https://github.com/anudeep512/RISC-V-Disassembler", "RISC-V disassembler"), "Course project, C++", view! {
            <p>"A processor instruction is just 32 bits. This program reads those bits and writes back the assembly line they came from. It knows 35 instructions across the R, I, S, B, U and J formats, and adds labels for the jumps."</p>
            <p>"The switches are live. Flip any of them and the same decoding rules run on this page."</p>
        }, figure!("riscv", "Flip a switch, or press the screen for another example", "R format: add  x3, x4, x7"))}
        {project(link("https://github.com/anudeep512/PThread-vs-OpenMP", "Sudoku validator"), "Course project, C++, Pthreads, OpenMP", view! {
            <p>"Checking a finished sudoku means 27 separate questions: 9 rows, 9 columns and 9 boxes. None of them depends on another, so threads can share them out."</p>
            <p>"I wrote it twice, once with Pthreads and once with OpenMP, and timed both. OpenMP did better in my tests."</p>
        }, figure!("sudoku", "Press a number to break the board", "27 checks to do"))}
    }
}

fn job(head: impl IntoView, now: bool, tools: Skills, points: &'static [&'static str], extra: impl IntoView) -> impl IntoView {
    view! {
        <section class="job" class:now=now>
            {head}
            <ul class="points">{points.iter().map(|p| view! { <li>{*p}</li> }).collect_view()}</ul>
            {skills("tools", tools)}
            {extra}
        </section>
    }
}

const DATA_ENGINEER: &[&str] = &[
    "Built fault-tolerant Kafka pipelines that store high-volume event data for post-trade systems.",
    "Stored nested Avro events as linked parent and child tables, with the table layout worked out from the Avro schema.",
    "Added generic types and declarative validation to a framework that turns annotated Java into Apache Flink jobs.",
    "Built a stateful pipeline that puts complete records back together from messages that only carry what changed.",
    "Moved a set of XML enrichment rules to Java stream operators with AI assistance, in small reviewed batches.",
    "Built a Python pipeline framework where a new derived field takes one SELECT statement. It can restart and refill past dates.",
    "Moved a heavy daily graph computation from SingleStore to Snowflake, where it runs much faster.",
    "Built REST APIs for searching and tracing analytics data, and the React interface that sits on them.",
];

const ML_INTERN: &[&str] = &[
    "Built a chat assistant that turns plain-English questions into data API calls with the right parameters.",
    "Put every use case behind one shared layer, described by a JSON file per API, so adding another is mostly configuration.",
    "Compared fuzzy-matching methods and date-parsing libraries, then built custom extractors for names and dates.",
    "Built the React chat interface, and wrote the design and handover documents.",
];

const RESEARCH: &[&str] = &[
    "Wrote parallel search for Navigable Small World graphs, where each point links to some of its neighbours and a search hops closer one point at a time.",
    "Ran several searches at once from different starting points, because a single one can stop too early at a point that only looks closest.",
    "Wrote a static version and a dynamic one, where threads pick up the next starting point as they finish.",
    "The parallel versions ran 1.7 to 2 times faster than the sequential one.",
];

fn work() -> impl IntoView {
    view! {
        <h1>"Work"</h1>
        {job(place(GOLDMAN, "Goldman Sachs", "Data Engineer", "July 2025 to now", "Bengaluru, India"), true, &[("Java", icon!("java")), ("Python", icon!("python")), ("SQL", icon!("sql")), ("Kafka", icon!("kafka")), ("Flink", icon!("flink")), ("Avro", icon!("avro")), ("SingleStore", icon!("singlestore")), ("Snowflake", icon!("snowflake")), ("Vert.x", icon!("vertx")), ("React", icon!("react"))], DATA_ENGINEER, ())}
        {job(place(GOLDMAN, "Goldman Sachs", "ML Intern", "May to July 2024", "Bengaluru, India"), false, &[("Python", icon!("python")), ("Rasa", icon!("rasa")), ("spaCy", icon!("spacy")), ("React", icon!("react"))], ML_INTERN, ())}
        {job(place(IITH, "IIT Hyderabad", view! { "Undergraduate research with " {link("https://people.iith.ac.in/sathya_p/", "Dr. Sathya Peri")} }, "August to December 2023", "Hyderabad, India"), false, &[("C++", icon!("cplusplus")), ("Multithreading", icon!("parallel")), ("Atomics", icon!("atomics"))], RESEARCH, view! {
            <p class="more">{link("https://github.com/anudeep512/NSW-Parallelisation", "Code, report and poster")}</p>
            {figure!("search", "Press anywhere on the board to move the flag", "4 threads ready")}
        })}
    }
}

/// A cover with the facts under it. The big ones are on the first screen, so only the small ones wait to load.
fn cover(game: &'static Game, big: bool) -> impl IntoView {
    let (folder, width, height) = if big { ("large/", 600, 900) } else { ("", 340, 510) };
    view! {
        <li>
            <img src=format!("../assets/games/{folder}{}.webp", game.cover) width=width height=height loading=(!big).then_some("lazy") decoding=(!big).then_some("async") alt=""/>
            <h3>{game.name}</h3>
            <p>{game.genre}</p>
            {(!game.on.is_empty()).then(|| view! { <p>{game.on}</p> })}
            {(!game.note.is_empty()).then(|| view! { <p>{game.note}</p> })}
            {game.help.map(|(href, text)| view! { <p>{link(href, text)}</p> })}
        </li>
    }
}

/// The parts of the PC: its name in the drawing, icon, what it is, which one, and the one detail worth knowing.
const PC: &[(&str, &str, &str, &str, &str)] = &[
    ("gpu", icon!("pc-graphics"), "Graphics", "Zotac RTX 5070 Ti Solid SFF OC", "16 GB GDDR7"),
    ("cpu", icon!("pc-cpu"), "Processor", "AMD Ryzen 7 9700X", "8 cores, 16 threads"),
    ("ram", icon!("pc-memory"), "Memory", "G.Skill Flare X5", "32 GB DDR5, 6000 MT/s"),
    ("ssd", icon!("pc-storage"), "Storage", "WD Black SN7100", "2 TB NVMe"),
    ("board", icon!("pc-motherboard"), "Motherboard", "MSI X870 Gaming Plus WiFi", ""),
    ("cooler", icon!("pc-cooler"), "Cooler", "Arctic Liquid Freezer III Pro 360", "A-RGB"),
    ("psu", icon!("pc-power"), "Power supply", "MSI MAG A850GL PCIE5", "850 W, 80 Plus Gold"),
    ("case", icon!("pc-case"), "Case", "Lian Li Lancool 207 Digital", "6 inch screen"),
];

fn games() -> impl IntoView {
    view! {
        <h1>"Free time is game time"</h1>
        <p class="lead">"My favourites, what I'm playing now, the PC I play on, and the games I've finished."</p>
        <ul class="find">
            <li>
                {fact(icon!("steam"), view! { {link("https://steamcommunity.com/profiles/76561199223009788", "GoDsNuT")}<i>" // friend code 1262744060"</i> })}
                {fact(icon!("xbox"), link("https://www.xbox.com/en-US/play/user/GoDsNuT%237280", "GoDsNuT#7280"))}
            </li>
        </ul>
        <div class="picks">
            <section><h2>"Top 3"</h2><ol class="covers">{TOP.iter().map(|g| cover(g, true)).collect_view()}</ol></section>
            <section><h2>"Playing now"</h2><ul class="covers">{PLAYING.iter().map(|g| cover(g, true)).collect_view()}</ul></section>
        </div>
        <section class="shelf">
            <h2>"My PC"</h2>
            <div class="rig">
                <figure>
                    <div class="draw" inner_html=include_str!("../figures/out/pc.svg")></div>
                    <div class="panel"><span class="hint">"Point at a part, or tap it, to see what it is"</span></div>
                </figure>
                <ul class="parts">{PC.iter().map(|(part, icon, what, name, detail)| view! {
                    <li data-part=*part><span class="tile" inner_html=*icon></span><div><p>{*what}</p><h3>{*name}</h3></div><p>{*detail}</p></li>
                }).collect_view()}</ul>
            </div>
        </section>
        <section class="shelf">
            <h2>"Recents"</h2>
            <ul class="covers">{COMPLETED.iter().map(|g| cover(g, false)).collect_view()}</ul>
        </section>
    }
}

fn blog() -> impl IntoView {
    view! { <h1>"Blog"</h1><p class="lead">"No posts yet."</p> }
}

/// Runs before the first paint, so a saved light mode never flashes dark. Dark is the default.
const THEME: &str = r##"const root = document.documentElement;
function theme(name) {
  root.dataset.theme = name;
  document.querySelector("meta[name=theme-color]").content = name === "light" ? "#f3f4f3" : "#0e0f11";
  const button = document.querySelector(".theme");
  if (button) button.ariaLabel = button.title = name === "light" ? "Switch to dark mode" : "Switch to light mode";
}
let saved;
try { saved = localStorage.theme } catch {}
theme(saved === "light" ? "light" : "dark");
addEventListener("DOMContentLoaded", () => {
  theme(root.dataset.theme);
  document.querySelector(".theme").addEventListener("click", () => {
    theme(root.dataset.theme === "light" ? "dark" : "light");
    try { localStorage.theme = root.dataset.theme } catch {}
  });
});
addEventListener("storage", e => { if (e.key === "theme") theme(e.newValue === "light" ? "light" : "dark") });"##;

/// `version` changes whenever a style or script does, so a browser never mixes a new page with old files.
pub fn html(page: &Page, version: &str) -> String {
    let root = root(page);
    let home_page = page.path.is_empty();
    let title = if home_page { "Anudeep Rao Perala".to_string() } else { format!("{}, Anudeep Rao Perala", page.name) };
    let links = ALL.iter().map(|p| {
        let href = if p.path.is_empty() { root.to_string() } else { format!("{root}{}/", p.path) };
        view! { <a href=href aria-current=(p.path == page.path).then_some("page")>{p.name}</a> }
    }).collect_view();
    let content = match page.path {
        "projects" => projects().into_any(),
        "work" => work().into_any(),
        "games" => games().into_any(),
        "blog" => blog().into_any(),
        _ => home().into_any(),
    };
    let (moves, drawn) = (matches!(page.path, "projects" | "work"), matches!(page.path, "projects" | "work" | "games"));

    let doc = view! {
        <html lang="en">
            <head>
                <meta charset="utf-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <title>{title}</title>
                <meta name="description" content=page.about/>
                <meta name="theme-color" content="#0e0f11"/>
                <script inner_html=THEME></script>
                <link rel="icon" href=format!("{root}assets/icon.svg?v={version}")/>
                <link rel="preload" href=format!("{root}assets/jetbrains-mono.woff2") r#as="font" r#type="font/woff2" crossorigin="anonymous"/>
                <link rel="stylesheet" href=format!("{root}assets/site.css?v={version}")/>
                {drawn.then(|| view! {
                    <link rel="stylesheet" href=format!("{root}assets/figures.css?v={version}")/>
                })}
                <script r#type="module" src=format!("{root}assets/pages.js?v={version}")></script>
                {moves.then(|| view! { <script r#type="module" src=format!("{root}assets/figures.js?v={version}")></script> })}
                {(page.path == "games").then(|| view! { <script r#type="module" src=format!("{root}assets/turn.js?v={version}")></script> })}
            </head>
            <body>
                <header>
                    <nav aria-label="Sections">{links}</nav>
                    <button r#type="button" class="theme" aria-label="Switch to light mode">
                        <svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>
                        <svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a8.7 8.7 0 1 0 10.7 10.7z"/></svg>
                    </button>
                </header>
                <main>{content}</main>
            </body>
        </html>
    };
    format!("<!DOCTYPE html>{}\n", doc.to_html())
}

/// About is part of Home now. Old links to it still work.
pub const ABOUT: &str = "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Anudeep Rao Perala</title><meta http-equiv=\"refresh\" content=\"0;url=../\"><link rel=\"canonical\" href=\"../\"></head><body><p><a href=\"../\">About is on the home page</a></p></body></html>\n";
