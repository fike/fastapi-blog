#!/usr/bin/env bash
# .agents/skills/verify_frontend.sh
# Verifies TypeScript types, Vite production build, and SolidJS hygiene.

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

echo "🔍 Verifying SolidJS frontend in $FRONTEND_DIR..."

cd "$FRONTEND_DIR"

if command -v bun >/dev/null 2>&1; then
  RUNNER="bun"
elif command -v npm >/dev/null 2>&1; then
  RUNNER="npm"
else
  echo "❌ Neither bun nor npm is installed."
  exit 1
fi

echo "1/4 Running TypeScript typecheck..."
$RUNNER run typecheck

echo "2/4 Running SolidJS test suite (Vitest)..."
$RUNNER run test

echo "3/4 Running Vite production build..."
$RUNNER run build

echo "4/4 Checking for legacy React/Next.js imports or raw innerHTML sinks..."
if grep -rnE "from ['\"](react|react-dom|next/|@chakra-ui)" src/ 2>/dev/null; then
  echo "❌ Found legacy React/Next.js/Chakra imports in src/"
  exit 1
fi

if grep -rn "innerHTML\s*=" src/ --exclude="sanitize.ts" 2>/dev/null; then
  echo "❌ Found raw innerHTML assignment outside src/lib/sanitize.ts"
  exit 1
fi

echo "✅ SolidJS frontend verification passed!"
