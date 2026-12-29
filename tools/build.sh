#!/bin/sh
# Builds the renderer and writes the pages. Needs: rustup target add wasm32-unknown-unknown,
# cargo install wasm-bindgen-cli --version 0.2.131, and wasm-opt (npm install -g binaryen).
set -eu
cd "$(dirname "$0")/.."
cargo build -p drawing --profile wasm --target wasm32-unknown-unknown
wasm-bindgen --target web --no-typescript --out-dir assets target/wasm32-unknown-unknown/wasm/drawing.wasm
wasm-opt -Oz --enable-bulk-memory --enable-nontrapping-float-to-int --enable-sign-ext \
  --enable-mutable-globals --enable-reference-types --enable-multivalue --strip-producers assets/drawing_bg.wasm -o assets/drawing_bg.wasm
cargo run -p portfolio -- .
