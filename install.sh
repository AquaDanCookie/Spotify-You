#!/usr/bin/env bash
# Installs Spotify You into Spicetify and applies it.
# Usage: ./install.sh ["Spotify You Vibrant"]
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
scheme="${1:-Spotify You}"

spicetify="$(command -v spicetify || true)"
[ -n "$spicetify" ] || spicetify="$HOME/.spicetify/spicetify"
if [ ! -x "$spicetify" ]; then
    echo "Spicetify was not found. Install it from https://spicetify.app first." >&2
    exit 1
fi

if ! grep -qxF "[$scheme]" "$here/SpotifyYou/color.ini"; then
    echo "Unknown colour scheme: $scheme" >&2
    grep -o '^\[.*\]' "$here/SpotifyYou/color.ini" >&2
    exit 1
fi

config_dir="$(dirname "$("$spicetify" -c)")"
mkdir -p "$config_dir/Themes/SpotifyYou" "$config_dir/Extensions"
cp "$here/SpotifyYou/user.css" "$here/SpotifyYou/color.ini" "$config_dir/Themes/SpotifyYou/"
cp "$here/Extensions/spotifyYouDynamic.js" "$config_dir/Extensions/"

"$spicetify" config current_theme SpotifyYou color_scheme "$scheme" inject_css 1 replace_colors 1
"$spicetify" config extensions spotifyYouDynamic.js
# A first-time Spicetify setup needs a backup before it can apply.
"$spicetify" apply || "$spicetify" backup apply

echo "Spotify You ($scheme) is installed. Restart Spotify if it was already open."
