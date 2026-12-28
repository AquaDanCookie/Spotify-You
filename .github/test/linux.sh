#!/usr/bin/env bash
# Runs install.sh from $1 with the real Spicetify CLI and a throwaway HOME.
set -euo pipefail

folder="$(cd "$1" && pwd)"
work="$(mktemp -d)"
export HOME="$work/home" XDG_CONFIG_HOME="$work/home/.config" XDG_STATE_HOME="$work/home/.state"
mkdir -p "$XDG_CONFIG_HOME" "$work/real" "$work/bin"
version=2.46.7
curl -fsSL "https://github.com/spicetify/cli/releases/download/v$version/spicetify-$version-linux-amd64.tar.gz" | tar -xz -C "$work/real"

# "apply" needs a signed-in Spotify client, so it is only logged.
cat > "$work/bin/spicetify" <<EOF
#!/usr/bin/env bash
case " \$* " in *" apply "*) echo "\$*" >> "$work/apply.log"; exit 0 ;; esac
exec "$work/real/spicetify" "\$@"
EOF
chmod +x "$work/bin/spicetify"
export PATH="$work/bin:$PATH"

"$folder/install.sh" "Spotify You Blur"
config="$XDG_CONFIG_HOME/spicetify"
cmp "$folder/SpotifyYou/user.css" "$config/Themes/SpotifyYou/user.css"
cmp "$folder/SpotifyYou/color.ini" "$config/Themes/SpotifyYou/color.ini"
cmp "$folder/Extensions/spotifyYouDynamic.js" "$config/Extensions/spotifyYouDynamic.js"
grep -Eq '^current_theme *= *SpotifyYou$' "$config/config-xpui.ini"
grep -Eq '^color_scheme *= *Spotify You Blur$' "$config/config-xpui.ini"
grep -Eq '^extensions *=.*spotifyYouDynamic\.js' "$config/config-xpui.ini"
grep -qx apply "$work/apply.log"
if "$folder/install.sh" "No Such Scheme"; then exit 1; fi
rm -rf "$work"
echo "install.sh works"
