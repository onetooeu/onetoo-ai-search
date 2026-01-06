#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "== Schema sanity check (jq optional) =="
if command -v jq >/dev/null 2>&1; then
  jq . "$ROOT/schemas/contribution.schema.json" >/dev/null
  jq . "$ROOT/schemas/search-response.schema.json" >/dev/null
  echo "OK: JSON schemas parse"
else
  echo "SKIP: jq not installed"
fi

echo "== Python indexer run =="
python3 "$ROOT/indexer/ai_indexer.py"

echo "== Worker tests (if npm is available) =="
if command -v npm >/dev/null 2>&1; then
  (cd "$ROOT/worker" && npm test)
else
  echo "SKIP: npm not installed"
fi

echo "DONE"
