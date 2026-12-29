//! Writes every page as a plain HTML file. Run `tools/build.sh` rather than this directly.
mod pages;

use std::{fs, io, path::Path};

fn main() -> io::Result<()> {
    let out = std::env::args().nth(1).unwrap_or_else(|| ".".into());
    for page in pages::ALL {
        let dir = Path::new(&out).join(page.path);
        fs::create_dir_all(&dir)?;
        fs::write(dir.join("index.html"), pages::html(page))?;
    }
    let about = Path::new(&out).join("about");
    fs::create_dir_all(&about)?;
    fs::write(about.join("index.html"), pages::ABOUT)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::pages::*;

    #[test]
    fn every_page_links_to_every_other() {
        for page in ALL {
            let html = html(page);
            assert!(html.starts_with("<!DOCTYPE html>"));
            assert_eq!(html.matches("<h1").count(), 1, "{}", page.name);
            for other in ALL {
                let href = format!("<a href=\"{}{}\"", root(page), if other.path.is_empty() { "".into() } else { format!("{}/", other.path) });
                assert!(html.contains(&href), "{} lacks {href}", page.name);
            }
            assert_eq!(html.matches("aria-current=\"page\"").count(), 1, "{}", page.name);
        }
    }
}
