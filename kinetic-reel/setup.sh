#!/usr/bin/env bash
# Fetch the engine's third-party files (kept out of git): Poppins, Outfit, Oswald (OFL) and GSAP 3.12.5.
set -e
cd "$(dirname "$0")"
mkdir -p fonts vendor
for w in Light Regular SemiBold Bold ExtraBold; do
  [ -f fonts/Poppins-$w.ttf ] || curl -sSL -o fonts/Poppins-$w.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-$w.ttf"
done
# glow style: Outfit (rounded geometric, hero and small words) and Oswald (condensed titles), both OFL variable fonts
[ -f fonts/Outfit.ttf ] || curl -sSL -o fonts/Outfit.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/outfit/Outfit%5Bwght%5D.ttf"
[ -f fonts/Oswald.ttf ] || curl -sSL -o fonts/Oswald.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/oswald/Oswald%5Bwght%5D.ttf"
[ -f fonts/Nunito.ttf ] || curl -sSL -o fonts/Nunito.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/nunito/Nunito%5Bwght%5D.ttf"
[ -f vendor/gsap.min.js ] || curl -sSL -o vendor/gsap.min.js "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"
echo ready
