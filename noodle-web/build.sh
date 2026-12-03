#!/bin/bash
# Copies the pages noodle-web publishes into noodle-web/dist (noodle/WEB.md).
# Never the notes, tests, training data or .md files: the repo is going private and only the app is published.
set -euo pipefail
cd "$(dirname "$0")"
SRC=../noodle
rm -rf dist && mkdir -p dist
# Owner, 3 Dec: only Noodle's privacy policy, terms and support pages for now. The full web app isn't published anywhere until the owner
# decides about a web version (maybe a small marketing demo instead); the bare address redirects to tuttii.app/noodle (src/index.js).
for d in privacy terms support; do cp -R "$SRC/$d" dist/; done
find dist -name '*.md' -delete
find dist -name '*.py' -delete
n=$(find dist -type f | wc -l); s=$(du -sh dist | cut -f1)
echo "noodle-web/dist: $n files, $s"
