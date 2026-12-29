#!/bin/sh
# Draws the machines and writes the pages. Needs Node and Rust, nothing else.
set -eu
cd "$(dirname "$0")/.."
node figures/build.mjs
cargo run -- .
