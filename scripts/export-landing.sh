#!/bin/sh
# Copy Koala's landing page from GitHub Pages into a folder, for a site served
# at / (koala.zorvumi.dev):
#
#   sh export-landing.sh [OUT]        (default OUT: ./koala-landing)
#
# OUT gets index.html and landing/ (styles, script, images). The page's
# /guide/ and /how-it-works/ links stay site-relative: koala.zorvumi.dev
# redirects them to the docs on GitHub Pages. Needs only sh, curl and sed.
set -eu
SRC=${KOALA_PAGES:-https://kunalkushwaha.github.io/homebrew-koala}
OUT=${1:-koala-landing}
FILES="koala.css site.css koala.js favicon.svg og.png img/macbook.svg img/macmini.svg img/server.svg"

mkdir -p "$OUT/landing/img"
# The page: /homebrew-koala/ becomes /, and Astro's link prefetcher is left out.
# Downloaded first, so a failed download stops the script (a pipe would hide it).
curl -fsSL -o "$OUT/index.src.html" "$SRC/"
sed -e 's#<script type="module" src="/homebrew-koala/_astro/[^"]*"></script>##g' \
    -e 's#/homebrew-koala/#/#g' "$OUT/index.src.html" >"$OUT/index.html"
rm -f "$OUT/index.src.html"
grep -q 'id="tested"' "$OUT/index.html" || { echo "export-landing: $SRC/ is not the landing page" >&2; exit 1; }
for f in $FILES; do
  curl -fsSL -o "$OUT/landing/$f" "$SRC/landing/$f"
done
if grep -q 'homebrew-koala/_astro\|"/homebrew-koala/' "$OUT/index.html"; then
  echo "export-landing: index.html still names /homebrew-koala/ paths" >&2
  exit 1
fi
echo "Wrote $OUT/index.html and $OUT/landing/ ($(echo $FILES | wc -w | tr -d ' ') files) from $SRC/"
