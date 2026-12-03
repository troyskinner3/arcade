#!/bin/bash
# Copies only the Noodle web app's files into noodle-web/dist for the noodle-web Worker (noodle/WEB.md).
# Never the notes, tests, training data or .md files: the repo is going private and only the app is published.
set -euo pipefail
cd "$(dirname "$0")"
SRC=../noodle
rm -rf dist && mkdir -p dist
for f in index.html app.css sw.js reader.json musical.json harmony.json genre.json; do cp "$SRC/$f" dist/; done
for d in js samples vendor privacy terms support; do cp -R "$SRC/$d" dist/; done
find dist -name '*.md' -delete
find dist -name '*.py' -delete
n=$(find dist -type f | wc -l); s=$(du -sh dist | cut -f1)
echo "noodle-web/dist: $n files, $s"
