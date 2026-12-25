#!/usr/bin/env bash
# Shrink raw.glb and bundle a site.   build.sh <site folder with src/main.js> [raw.glb]
# Packages go in a cache outside the repo. The .glb is inlined, so the page opens from a double click.
set -euo pipefail
KIT=$(cd "$(dirname "$0")" && pwd); SITE=$(cd "$1" && pwd); RAW=${2:+$(realpath "$2")}; C=${XDG_CACHE_HOME:-$HOME/.cache}/scroll-3d-story; mkdir -p "$C"; cd "$C"
[ -d node_modules/three ] && [ -d node_modules/esbuild ] && [ -d node_modules/@gltf-transform/cli ] || npm i --silent --no-audit --no-fund three@0.188.0 esbuild @gltf-transform/cli
if [ -n "$RAW" ]; then npx gltf-transform weld "$RAW" w.glb >/dev/null; npx gltf-transform meshopt w.glb "$SITE/src/model.glb" --level high >/dev/null; fi
NODE_PATH="$C/node_modules" npx esbuild "$SITE/src/main.js" --bundle --minify --format=iife --target=es2022 --loader:.glb=binary --legal-comments=inline --alias:stage="$KIT/stage.js" --outfile="$SITE/app.js" --log-level=warning
ls -l "$SITE/app.js" | awk '{printf "app.js %.2f MB\n",$5/1e6}'
