#!/usr/bin/env bash
# prettier: tabWidth 2, singleQuote true, semi true
set -euo pipefail

# Usage:
#   ./build.sh            -> default: obfuscate + pkg (fast)
#   BYTENODE=1 ./build.sh -> use bytenode flow (compile .jsc + loader)
# Env:
#   TARGETS  optional space-separated pkg targets (overrides defaults)
#            example: "node18-linux-x64 node18-win-x64 node18-macos-x64"

BYTENODE="${BYTENODE:-0}"
# default targets; change if you want different node versions/architectures
DEFAULT_TARGETS=(node18-linux-x64 node18-macos-x64 node18-win-x64)

if [ -n "${TARGETS:-}" ]; then
  # split TARGETS into array
  IFS=' ' read -r -a TARGET_ARRAY <<<"$TARGETS"
else
  TARGET_ARRAY=("${DEFAULT_TARGETS[@]}")
fi

echo "build start; bytenode=${BYTENODE}; targets=${TARGET_ARRAY[*]}"

# 1) clean & prepare
rm -rf dist build || true
mkdir -p dist build

# 2) compile TypeScript
echo "=> tsc"
pnpm tsc -p tsconfig.json

# Expect your entry at dist/src/entry.js (adjust if different)
ENTRY_SRC="dist/index.js"
if [ ! -f "$ENTRY_SRC" ]; then
  echo "ERROR: expected compiled entry at $ENTRY_SRC"
  exit 1
fi

# 3) bundle single-file for Node
BUNDLE_JS="dist/bundle.js"
echo "=> esbuild bundle -> $BUNDLE_JS"
pnpm esbuild "$ENTRY_SRC" \
  --bundle \
  --platform=node \
  --target=node18 \
  --outfile="$BUNDLE_JS" \
  --minify

# 4) obfuscate (produces entry.obf.js)
OBF_JS="dist/bundle.obf.js"
echo "=> javascript-obfuscator -> $OBF_JS"
pnpm javascript-obfuscator "$BUNDLE_JS" \
  --compact true \
  --config ./javascript-obfuscator.config.json \
  --output "$OBF_JS"

if [ "$BYTENODE" = "1" ]; then
  echo "=== BYTENODE FLOW ==="
  # 5a) compile to bytenode bytecode (.jsc)
  JSC_FILE="dist/bundle.jsc"
  echo "=> bytenode compile -> $JSC_FILE"
  node -e "require('bytenode').compileFile({ filename: '$OBF_JS', output: '$JSC_FILE' })"

  # 5b) write loader that runs the bytecode
  LOADER="dist/loader.js"
  cat >"$LOADER" <<'LOADER_EOF'
// prettier: tabWidth 2, singleQuote true, semi true
const path = require('path');
const bytenode = require('bytenode');

try {
  const jscPath = path.join(__dirname, 'entry.jsc');
  bytenode.runBytecodeFile(jscPath);
} catch (err) {
  console.error('failed to run bytecode', err);
  process.exit(1);
}
LOADER_EOF

  # 6) package per-target using @yao-pkg/pkg
  for T in "${TARGET_ARRAY[@]}"; do
    OUT="build/mycli-${T}"
    echo "=> packaging loader for target ${T} -> ${OUT}"
    pnpm exec pkg "$LOADER" --targets "$T" --output "$OUT"
  done

else
  echo "=== STANDARD FLOW (no bytenode) ==="
  # 5) package obfuscated bundle with @yao-pkg/pkg per-target
  for T in "${TARGET_ARRAY[@]}"; do
    OUT="build/mycli-${T}"
    echo "=> packaging obfuscated bundle for target ${T} -> ${OUT}"
    pnpm exec pkg "$OBF_JS" --targets "$T" --output "$OUT"
  done
fi

echo "Build complete. Artifacts in build/ — remember to test each binary on matching OS/arch."
echo "Code-signing (macOS/Windows) not performed here; sign before release."

