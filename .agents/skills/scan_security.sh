#!/bin/bash
# .agents/skills/scan_security.sh
# Runs Uirapia AppSec scan, pre-commit hooks, and security-focused tests.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

SYNC_ADVISORIES=false
SKIP_TESTS=false

for arg in "$@"; do
    case "$arg" in
        --sync-advisories)
            SYNC_ADVISORIES=true
            ;;
        --skip-tests)
            SKIP_TESTS=true
            ;;
        -h|--help)
            echo "Usage: $0 [--sync-advisories] [--skip-tests]"
            exit 0
            ;;
        *)
            echo "Unknown option: $arg" >&2
            exit 2
            ;;
    esac
done

echo "🔒 Running Security Scan..."

cd "$REPO_ROOT"

# 1. Optional live OSV advisory sync for SCA reachability
if [ "$SYNC_ADVISORIES" = true ]; then
    echo ""
    echo "📍 Syncing OSV.dev advisories with Uirapia..."
    uirapia advisories sync .
fi

# 2. Run Uirapia AppSec scan (SAST, Secrets, Reachable SCA, IaC/MCP)
echo ""
echo "📍 Running Uirapia AppSec scan..."
uirapia scan . --fail-on high
echo "✅ Uirapia scan passed."

# 3. Run pre-commit hooks on backend
echo ""
echo "📍 Running pre-commit hooks..."
(cd "${REPO_ROOT}/backend" && poetry run pre-commit run --all-files --show-diff-on-failure)
echo "✅ Pre-commit hooks passed."

# 4. Run tests unless skipped
if [ "$SKIP_TESTS" = false ]; then
    echo ""
    echo "📍 Running security tests..."
    make test-app
else
    echo ""
    echo "⏭️ Skipping test suite (--skip-tests)."
fi

echo ""
echo "🚀 Security scan completed successfully!"
