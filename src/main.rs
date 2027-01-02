//! Writes every page as a plain HTML file. Run `tools/build.sh` rather than this directly.
mod games;
mod pages;

use std::{fs, hash::{DefaultHasher, Hash, Hasher}, io, path::Path};

fn main() -> io::Result<()> {
    let out = std::env::args().nth(1).unwrap_or_else(|| ".".into());
    let version = version(&Path::new(&out).join("assets"))?;
    for page in pages::ALL {
        let dir = Path::new(&out).join(page.path);
        fs::create_dir_all(&dir)?;
        fs::write(dir.join("index.html"), pages::html(page, &version))?;
    }
    let about = Path::new(&out).join("about");
    fs::create_dir_all(&about)?;
    fs::write(about.join("index.html"), pages::ABOUT)?;
    Ok(())
}

/// A short fingerprint of every style and script, and of the tab icon.
fn version(assets: &Path) -> io::Result<String> {
    let mut hash = DefaultHasher::new();
    for file in ["site.css", "figures.css", "figures.js", "data.js", "turn.js", "pages.js", "pc.json", "icon.svg"] {
        fs::read(assets.join(file))?.hash(&mut hash);
    }
    Ok(format!("{:08x}", hash.finish() as u32))
}

#[cfg(test)]
mod tests {
    use super::pages::*;

    #[test]
    fn every_page_links_to_every_other() {
        for page in ALL {
            let html = html(page, "7");
            for file in [".css\"", ".js\"", "icon.svg\""] { assert!(!html.contains(file), "{} loads a file without a version", page.name); }
            assert!(html.starts_with("<!DOCTYPE html>"));
            assert_eq!(html.matches("<h1").count(), 1, "{}", page.name);
            for other in ALL {
                let href = format!("<a href=\"{}{}\"", root(page), if other.path.is_empty() { "".into() } else { format!("{}/", other.path) });
                assert!(html.contains(&href), "{} lacks {href}", page.name);
            }
            assert_eq!(html.matches("aria-current=\"page\"").count(), 1, "{}", page.name);
        }
    }

    #[test]
    fn every_game_has_a_cover() {
        use crate::games::*;
        let big = TOP.iter().chain(PLAYING).map(|g| format!("large/{}", g.cover));
        for cover in COMPLETED.iter().map(|g| g.cover.to_string()).chain(big) {
            assert!(std::path::Path::new(&format!("assets/games/{cover}.webp")).exists(), "{cover}");
        }
    }
}
