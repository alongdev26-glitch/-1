#!/bin/bash
# usage: bash new_project.sh <workdir>   -> copies the engine into <workdir> and installs three.js
set -e; SRC="$(cd "$(dirname "$0")" && pwd)"; D="$1"; mkdir -p "$D"
cp -r "$SRC"/* "$D"/; rm -f "$D/new_project.sh"
cd "$D"; [ -d node_modules/three ] || npm i --silent --no-save three@0.170.0 >/dev/null 2>&1 || npm i --silent --no-save three
cp "$SRC/../characters/cast_blocky.js" ./_cast.js; cp "$SRC/../assets/school.fbx" .
echo "ready: $D"
