<p align="center">
  <img src="assets/spotify-you-256.png?v=1" width="112" alt="Spotify You icon">
</p>

<h1 align="center">Spotify You</h1>

<p align="center">
  A Spicetify theme that mixes Spotify's desktop layout with Material You-style
  rounded surfaces, and takes its colours from the album cover you are playing.
</p>

<p align="center">
  <img alt="CSS" src="https://emblem.xdan.cc/badge.svg?label=css&amp;message=3&amp;look=connected&amp;labelColor=%233D3D3D&amp;color=%23F2A49B&amp;icon=css">
  <img alt="JavaScript" src="https://emblem.xdan.cc/badge.svg?label=javascript&amp;message=ES2020&amp;look=connected&amp;labelColor=%233D3D3D&amp;color=%23F2A49B&amp;icon=javascript">
  <img alt="Platform: Linux and Windows" src="https://emblem.xdan.cc/badge.svg?label=platform&amp;message=Linux%20%7C%20Windows&amp;look=connected&amp;labelColor=%233D3D3D&amp;color=%23F2A49B&amp;icon=linux">
  <img alt="License" src="https://emblem.xdan.cc/badge.svg?label=license&amp;message=MIT&amp;look=connected&amp;labelColor=%233D3D3D&amp;color=%23F2A49B&amp;icon=material-symbols:license">
</p>

<p align="center">
  <img src="docs/screenshot-red.jpg?v=1" alt="Spotify You playing a red album cover, with the interface tinted red" width="32%">
  <img src="docs/screenshot-green.jpg?v=1" alt="Spotify You playing a green album cover, with the interface tinted green" width="32%">
  <img src="docs/screenshot-blue.jpg?v=1" alt="Spotify You playing a blue album cover, with the interface tinted blue" width="32%">
</p>

---

Spotify You keeps Spotify's own layout and changes how it looks. A small
Spicetify extension reads the playing album cover and recolours the
backgrounds, cards, player bar, buttons and text to match it.

## Features

- Album colours follow the playing track. The screenshots above show red
  (*Cheetah World 3* by yuke), green (*Minecraft - Volume Alpha* by C418) and
  blue (*HIT ME HARD AND SOFT* by Billie Eilish).
- White, black and grey covers give a near-black, colourless interface.
  Backgrounds are capped at dark values, so the theme never turns light.
- The sidebar, main view and player bar sit on separate rounded surfaces, with
  pill-shaped controls.
- Play buttons use the album accent instead of Spotify green.
- Canvas videos show the full 9:16 frame.
- The search dropdown stays above the playlist bar when you scroll.

![Spotify You playing a white album cover, with a near-black neutral interface](docs/screenshot-white.jpg?v=1)

## Use it with Spotify Theme Studio

[Spotify Theme Studio](https://github.com/AquaDanCookie/Spotify-Theme-Studio)
is the recommended companion. It previews each scheme, lets you edit colours,
applies themes with one button, and has a switch for Apple Music animated album
covers. Its README also explains how to install the other Spicetify themes.

## Colour schemes

All three start from the same dark neutral colours and follow the album cover.

| Scheme | Look |
| --- | --- |
| Spotify You | Saturated surfaces and accent, with a soft glow from the cover colour |
| Spotify You Gradient | Diagonal gradient from up to three cover colours |
| Spotify You Blur | The blurred cover behind the main view, dimmed for bright covers |

The same green cover in each scheme:

| Spotify You | Gradient | Blur |
| --- | --- | --- |
| ![Spotify You scheme](docs/schemes/spotify-you.jpg?v=2) | ![Gradient scheme](docs/schemes/gradient.jpg?v=2) | ![Blur scheme](docs/schemes/blur.jpg?v=2) |

## Requirements

- Linux, or Windows 10 or 11, with the Spotify desktop client.
- [Spicetify](https://spicetify.app). Tested with Spicetify 2.46.7 and Spotify
  1.3.8 installed through `spotify-launcher` on CachyOS.
- Flatpak and Snap installs of Spotify have not been tested.
- On Windows, Spotify from the
  [installer on spotify.com](https://www.spotify.com/download/windows/). Spicetify
  does not fully support the Microsoft Store version, so `install.cmd` stops when
  it finds only that one.
- The theme uses the Inter font if it is installed.

## Install

### Linux

Download `Spotify-You-<version>-linux.tar.gz` from
[Releases](https://github.com/AquaDanCookie/Spotify-You/releases), unpack it and
run `./install.sh`, or clone the repository:

```bash
git clone https://github.com/AquaDanCookie/Spotify-You.git
cd Spotify-You
./install.sh
```

Pass a scheme name to start on another one, for example
`./install.sh "Spotify You Blur"`.

### Windows

1. Install [Spicetify](https://spicetify.app/docs/getting-started) if you do not
   have it yet, and start Spotify once so it can sign in.
2. Download `Spotify-You-<version>-windows.zip` from
   [Releases](https://github.com/AquaDanCookie/Spotify-You/releases) and extract
   it.
3. Double-click `install.cmd`. Windows may ask you to confirm because the file
   came from the internet.

To start on another scheme, open a terminal in the extracted folder:

```powershell
.\install.cmd "Spotify You Blur"
```

Use a normal terminal, not one opened as administrator. Spicetify refuses to run
with administrator rights.

### Manual install

Linux:

```bash
CONFIG="$(dirname "$(spicetify -c)")"
mkdir -p "$CONFIG/Themes/SpotifyYou" "$CONFIG/Extensions"
cp SpotifyYou/user.css SpotifyYou/color.ini "$CONFIG/Themes/SpotifyYou/"
cp Extensions/spotifyYouDynamic.js "$CONFIG/Extensions/"
spicetify config current_theme SpotifyYou color_scheme "Spotify You" inject_css 1 replace_colors 1
spicetify config extensions spotifyYouDynamic.js
spicetify apply
```

Windows, in PowerShell:

```powershell
$config = "$env:APPDATA\spicetify"
New-Item -ItemType Directory -Force "$config\Themes\SpotifyYou", "$config\Extensions"
Copy-Item SpotifyYou\user.css, SpotifyYou\color.ini "$config\Themes\SpotifyYou"
Copy-Item Extensions\spotifyYouDynamic.js "$config\Extensions"
spicetify config current_theme SpotifyYou color_scheme "Spotify You" inject_css 1 replace_colors 1
spicetify config extensions spotifyYouDynamic.js
spicetify apply
```

If this is your first Spicetify theme, run `spicetify backup apply` instead of
`spicetify apply`.

## Switch schemes

These commands are the same on Linux and Windows.

```bash
spicetify config color_scheme "Spotify You Blur"
spicetify apply
```

Version 0.1.0 had a separate `Spotify You Vibrant` scheme. Its colours are now
the main `Spotify You` scheme. If you had Vibrant selected, switch to
`Spotify You` with the same two commands after updating.

## Uninstall

```bash
spicetify config current_theme " " color_scheme " "
spicetify config extensions spotifyYouDynamic.js-
spicetify apply
```

To delete the copied files as well, on Linux:

```bash
CONFIG="$(dirname "$(spicetify -c)")"
rm -r "$CONFIG/Themes/SpotifyYou" "$CONFIG/Extensions/spotifyYouDynamic.js"
```

On Windows, in PowerShell:

```powershell
Remove-Item -Recurse "$env:APPDATA\spicetify\Themes\SpotifyYou"
Remove-Item "$env:APPDATA\spicetify\Extensions\spotifyYouDynamic.js"
```

## Known limitations

- The look on Windows has not been checked with a running Spotify client. GitHub's
  Windows runner tests the installer and the Spicetify settings, with
  `spicetify apply` replaced by a stand-in. The theme leaves the space Spotify
  reserves for the Windows minimise, maximise and close buttons untouched.
- Colours follow the playing track, not the page you are viewing. Album and
  playlist headers keep Spotify's own gradient.
- Editing colours in Theme Studio creates a `SpotifyYou Custom` copy. The album
  colours stay off in that copy, so your edited colours apply.
- The theme targets Spotify's current class names. A Spotify update can break
  parts of it until the CSS is updated.

## Credits

The rounded look started from
[ArchiveTune](https://github.com/rukamori/ArchiveTune), an Android music player
by rukamori. Spotify You is a separate CSS theme and does not include its code.

## License

MIT. See [LICENSE](LICENSE).

Spotify is a trademark of Spotify AB, and Material You is part of Google's
Material Design. This project is not affiliated with Spotify or Google.
