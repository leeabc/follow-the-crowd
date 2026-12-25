#!/usr/bin/env bash
# Rebuilds assets/*.woff2 with only the characters the game uses.
# Run after adding text with new characters: scripts/fonts.sh
set -euo pipefail
cd "$(dirname "$0")/.."
cache="${TMPDIR:-/tmp}/crowdfonts"
base=https://raw.githubusercontent.com/google/fonts/main/ofl
mkdir -p "$cache" assets
fetch() { [ -f "$1" ] || curl -fsSL -o "$1" "$2"; }
fetch "$cache/serif.ttf" "$base/notoseriftc/NotoSerifTC%5Bwght%5D.ttf"
fetch "$cache/sans.ttf" "$base/notosanstc/NotoSansTC%5Bwght%5D.ttf"
fetch "$cache/rubik.ttf" "$base/rubik/Rubik%5Bwght%5D.ttf"
fetch assets/serif-OFL.txt "$base/notoseriftc/OFL.txt"
fetch assets/sans-OFL.txt "$base/notosanstc/OFL.txt"
fetch assets/digits-OFL.txt "$base/rubik/OFL.txt"
[ -x "$cache/venv/bin/pyftsubset" ] || { python3 -m venv "$cache/venv" && "$cache/venv/bin/pip" -q install fonttools brotli; }

cat src/*.ts src/view/*.ts src/index.html > "$cache/used.txt"
printf '0123456789+-−×,.%%！？，。：、「」《》　／→萬億兆京' >> "$cache/used.txt"
bake() { # source, weight, characters file, output
  "$cache/venv/bin/pyftsubset" "$cache/$1.ttf" --text-file="$3" --output-file="$cache/part.ttf"
  "$cache/venv/bin/fonttools" varLib.instancer "$cache/part.ttf" wght="$2" -q -o "$cache/fixed.ttf"
  "$cache/venv/bin/pyftsubset" "$cache/fixed.ttf" --text-file="$3" --flavor=woff2 --output-file="assets/$4.woff2"
}
printf '0123456789−+-.,×／' > "$cache/digits.txt"
bake serif 900 "$cache/used.txt" serif
bake sans 500 "$cache/used.txt" sans
bake rubik 800 "$cache/digits.txt" digits
ls -l assets
