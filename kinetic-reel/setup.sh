#!/usr/bin/env bash
# Fetch the engine's third-party files (kept out of git): Poppins (OFL) and GSAP 3.12.5.
set -e
cd "$(dirname "$0")"
mkdir -p fonts vendor
for w in Light Regular SemiBold Bold ExtraBold; do
  [ -f fonts/Poppins-$w.ttf ] || curl -sSL -o fonts/Poppins-$w.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-$w.ttf"
done
[ -f vendor/gsap.min.js ] || curl -sSL -o vendor/gsap.min.js "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"
echo ready
