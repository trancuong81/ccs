#!/usr/bin/env bash
#
# Build CCS (CLI + dashboard) from source and install it globally.
#
# Unlike dev-install.sh (CLI only), this installs UI dependencies and runs
# build:all so the bundled dashboard is included in the global install.
#
# Usage:
#   bash scripts/install-all.sh            # build everything, install globally
#   bash scripts/install-all.sh --npm      # force npm as global package manager
#   bash scripts/install-all.sh --bun      # force bun as global package manager
#   bash scripts/install-all.sh --frozen   # install deps with --frozen-lockfile

set -euo pipefail

FORCE_NPM=false
FORCE_BUN=false
FROZEN=false

for arg in "$@"; do
    case $arg in
        --npm) FORCE_NPM=true ;;
        --bun) FORCE_BUN=true ;;
        --frozen) FROZEN=true ;;
        -h|--help)
            echo "Usage: $0 [--npm|--bun] [--frozen]"
            echo ""
            echo "Build CCS CLI + dashboard from source and install globally."
            echo "  --npm     Force npm for the global install"
            echo "  --bun     Force bun for the global install"
            echo "  --frozen  Install deps with --frozen-lockfile (CI-style)"
            exit 0
            ;;
        *)
            echo "[X] Unknown option: $arg"
            echo "Use --help for usage"
            exit 1
            ;;
    esac
done

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
UI_DIR="$ROOT_DIR/ui"
cd "$ROOT_DIR"

echo "[i] CCS full install (CLI + dashboard) - starting..."

detect_pkg_manager() {
    if [ "$FORCE_NPM" = true ]; then echo "npm"; return; fi
    if [ "$FORCE_BUN" = true ]; then echo "bun"; return; fi

    CCS_PATH=$(which ccs 2>/dev/null || true)
    if [ -n "$CCS_PATH" ]; then
        if [[ "$CCS_PATH" == *".bun"* ]]; then echo "bun"; return; fi
        if [[ "$CCS_PATH" == *"npm"* ]] || [[ "$CCS_PATH" == *"node_modules"* ]]; then echo "npm"; return; fi
    fi
    echo "bun"
}

PKG_MANAGER=$(detect_pkg_manager)
echo "[i] Global package manager: $PKG_MANAGER"

INSTALL_FLAG=""
if [ "$FROZEN" = true ]; then
    INSTALL_FLAG="--frozen-lockfile"
fi

echo "[i] Installing root dependencies..."
(cd "$ROOT_DIR" && bun install $INSTALL_FLAG)

echo "[i] Installing dashboard dependencies..."
(cd "$UI_DIR" && bun install $INSTALL_FLAG)

echo "[i] Building CLI + dashboard (build:all)..."
bun run build:all

echo "[i] Packing tarball..."
# Skip lifecycle scripts so prepack does not rebuild what we just built.
npm pack --ignore-scripts >/dev/null 2>&1 || bun pm pack --ignore-scripts >/dev/null 2>&1

TARBALL=$(ls -t kaitranntt-ccs-*.tgz 2>/dev/null | head -1)
if [ -z "$TARBALL" ]; then
    echo "[X] ERROR: No tarball produced by pack step"
    exit 1
fi
echo "[i] Tarball: $TARBALL"

echo "[i] Installing globally with $PKG_MANAGER..."
if [ "$PKG_MANAGER" = "bun" ]; then
    bun remove -g @kaitranntt/ccs 2>/dev/null || true
    bun add -g "file:$ROOT_DIR/$TARBALL"
else
    npm install -g "$TARBALL"
fi

echo "[i] Cleaning up..."
rm -f "$TARBALL"

echo "[OK] CCS (CLI + dashboard) installed globally."
echo ""
echo "Verify with:"
echo "  ccs --version"
echo "  ccs doctor"
