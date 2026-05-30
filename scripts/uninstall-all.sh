#!/usr/bin/env bash
#
# Fully uninstall CCS: remove the global package and (optionally) the ~/.ccs
# data directory. Companion to install-all.sh.
#
# The package's own postuninstall hook only removes a couple of hook files; it
# deliberately leaves ~/.ccs/ intact. Use --purge to remove it too.
#
# Usage:
#   bash scripts/uninstall-all.sh             # remove global package only
#   bash scripts/uninstall-all.sh --purge     # also remove ~/.ccs (asks first)
#   bash scripts/uninstall-all.sh --purge -y  # also remove ~/.ccs, no prompt
#   bash scripts/uninstall-all.sh --npm        # force npm as package manager
#   bash scripts/uninstall-all.sh --bun        # force bun as package manager

set -euo pipefail

FORCE_NPM=false
FORCE_BUN=false
PURGE=false
ASSUME_YES=false

for arg in "$@"; do
    case $arg in
        --npm) FORCE_NPM=true ;;
        --bun) FORCE_BUN=true ;;
        --purge) PURGE=true ;;
        -y|--yes) ASSUME_YES=true ;;
        -h|--help)
            echo "Usage: $0 [--npm|--bun] [--purge] [-y|--yes]"
            echo ""
            echo "Fully uninstall CCS (CLI + dashboard)."
            echo "  --npm     Force npm for the global uninstall"
            echo "  --bun     Force bun for the global uninstall"
            echo "  --purge   Also remove the ~/.ccs data directory"
            echo "  -y|--yes  Skip the confirmation prompt for --purge"
            exit 0
            ;;
        *)
            echo "[X] Unknown option: $arg"
            echo "Use --help for usage"
            exit 1
            ;;
    esac
done

CCS_DIR="$HOME/.ccs"

echo "[i] CCS uninstall - starting..."

# Warn if a dev:symlink is still active; uninstalling the package won't undo it.
CCS_PATH=$(which ccs 2>/dev/null || true)
if [ -n "$CCS_PATH" ] && [ -L "$CCS_PATH" ] && [ -f "${CCS_PATH}.backup-dev" ]; then
    echo "[!] '$CCS_PATH' is a dev symlink (dev:symlink active)."
    echo "    Run 'bun run dev:unlink' first to restore the real binary,"
    echo "    otherwise this uninstall may leave a dangling link."
fi

detect_pkg_manager() {
    if [ "$FORCE_NPM" = true ]; then echo "npm"; return; fi
    if [ "$FORCE_BUN" = true ]; then echo "bun"; return; fi

    if [ -n "$CCS_PATH" ]; then
        if [[ "$CCS_PATH" == *".bun"* ]]; then echo "bun"; return; fi
        if [[ "$CCS_PATH" == *"npm"* ]] || [[ "$CCS_PATH" == *"node_modules"* ]]; then echo "npm"; return; fi
    fi
    echo "bun"
}

PKG_MANAGER=$(detect_pkg_manager)
echo "[i] Package manager: $PKG_MANAGER"

echo "[i] Removing global package @kaitranntt/ccs..."
if [ "$PKG_MANAGER" = "bun" ]; then
    bun remove -g @kaitranntt/ccs 2>/dev/null || echo "[!] Package not found via bun (already removed?)"
else
    npm uninstall -g @kaitranntt/ccs 2>/dev/null || echo "[!] Package not found via npm (already removed?)"
fi

if [ "$PURGE" = true ]; then
    if [ -d "$CCS_DIR" ]; then
        if [ "$ASSUME_YES" != true ]; then
            printf "[?] Remove %s and ALL its contents (config, profiles, logs)? [y/N] " "$CCS_DIR"
            read -r reply
            case "$reply" in
                y|Y|yes|YES) ;;
                *) echo "[i] Skipped removing $CCS_DIR"; PURGE=false ;;
            esac
        fi
        if [ "$PURGE" = true ]; then
            rm -rf "$CCS_DIR"
            echo "[OK] Removed $CCS_DIR"
        fi
    else
        echo "[i] $CCS_DIR not found (nothing to purge)"
    fi
else
    echo "[i] Kept $CCS_DIR (config/profiles preserved). Use --purge to remove it."
fi

echo ""
echo "[OK] Uninstall complete."
echo ""
echo "Manual cleanup you may still want:"
echo "  - Remove the completion source line from ~/.bashrc or ~/.zshrc"
echo "    (added only if you ran 'ccs --shell-completion')."
echo "  - Delete ~/.claude/settings.json only if it is the empty {} CCS"
echo "    created and you do not otherwise use Claude Code."
echo ""
echo "Verify with:"
echo "  which ccs   # should print nothing"
