#!/bin/bash
set -e
script_dir="$(cd "$(dirname "$0")/.." && pwd)"
run() {
    git --version || return 1
    local packages=()
    node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)' 2>/dev/null || packages+=(node)
    command -v gh >/dev/null || packages+=(gh)
    if (( ${#packages[@]} )); then
        for brew_path in /opt/homebrew/bin/brew /usr/local/bin/brew; do
            if [[ -x "$brew_path" ]]; then eval "$("$brew_path" shellenv)"; break; fi
        done
        if ! command -v brew >/dev/null; then
            echo "Homebrew installeren voor Node.js en GitHub CLI."
            local installer
            installer="$(mktemp)" || return 1
            curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh -o "$installer" && /bin/bash "$installer" || return 1
            rm -f "$installer"
            brew_path=/usr/local/bin/brew
            if [[ -x /opt/homebrew/bin/brew ]]; then brew_path=/opt/homebrew/bin/brew; fi
            eval "$("$brew_path" shellenv)"
            local profile="$HOME/.zprofile"
            if [[ "${SHELL:-}" == */bash ]]; then profile="$HOME/.bash_profile"; fi
            local init="eval \"\$(${brew_path} shellenv)\""
            grep -Fqx "$init" "$profile" 2>/dev/null || printf '\n%s\n' "$init" >> "$profile" || return 1
        fi
        brew install "${packages[@]}" || return 1
    fi
    node "$script_dir/inleveren.mjs" "$@"
}
result=0
run "$@" || result=$?
if [[ -t 0 ]]; then read -r -p "Druk op Enter om af te sluiten." _ || true; fi
exit "$result"
