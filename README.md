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
  <img alt="Platform" src="https://emblem.xdan.cc/badge.svg?label=platform&amp;message=Linux&amp;look=connected&amp;labelColor=%233D3D3D&amp;color=%23F2A49B&amp;icon=linux">
  <img alt="License" src="https://emblem.xdan.cc/badge.svg?label=license&amp;message=MIT&amp;look=connected&amp;labelColor=%233D3D3D&amp;color=%23F2A49B&amp;icon=material-symbols:license">
</p>

<p align="center">
  <img src="docs/screenshot-colour.jpg?v=1" alt="Spotify You on a green album cover, with the whole interface tinted green" width="49%">
  <img src="docs/screenshot-white.jpg?v=1" alt="Spotify You on a white album cover, with a near-black neutral interface" width="49%">
</p>

---

Spotify You keeps Spotify's own layout and changes how it looks. A small
Spicetify extension reads the playing album cover and recolours the
backgrounds, cards, player bar, buttons and text to match it.

## Features

- Album colours follow the playing track. A green cover gives a green
  interface, as in the first screenshot above.
- White, black and grey covers give a near-black, colourless interface.
  Backgrounds are capped at dark values, so the theme never turns light.
- The sidebar, main view and player bar sit on separate rounded surfaces, with
  pill-shaped controls.
- Play buttons use the album accent instead of Spotify green.
- Canvas videos show the full 9:16 frame.
- The search dropdown stays above the playlist bar when you scroll.

## Use it with Spotify Theme Studio

[Spotify Theme Studio](https://github.com/AquaDanCookie/Spotify-Theme-Studio)
is the recommended companion. It previews each scheme, lets you edit colours,
applies themes with one button, and has a switch for Apple Music animated album
covers. Its README also explains how to install the other Spicetify themes.

## Colour schemes

All four start from the same dark neutral colours and follow the album cover.

| Scheme | Look |
| --- | --- |
| Spotify You | Soft glow from the album accent |
| Spotify You Gradient | Diagonal gradient from up to three cover colours |
| Spotify You Blur | The blurred cover behind the main view, dimmed for bright covers |
| Spotify You Vibrant | Stronger saturation in surfaces and accent |

| Spotify You | Gradient |
| --- | --- |
| ![Spotify You scheme](docs/schemes/spotify-you.jpg?v=1) | ![Gradient scheme](docs/schemes/gradient.jpg?v=1) |
| **Blur** | **Vibrant** |
| ![Blur scheme](docs/schemes/blur.jpg?v=1) | ![Vibrant scheme](docs/schemes/vibrant.jpg?v=1) |

## Requirements

- Linux with the Spotify desktop client.
- [Spicetify](https://spicetify.app). Tested with Spicetify 2.46.7 and Spotify
  1.3.8 installed through `spotify-launcher` on CachyOS.
- Flatpak and Snap installs of Spotify have not been tested.
- The theme uses the Inter font if it is installed.

## Install

Download the latest archive from
[Releases](https://github.com/AquaDanCookie/Spotify-You/releases), or clone the
repository:

```bash
git clone https://github.com/AquaDanCookie/Spotify-You.git
cd Spotify-You
./install.sh "Spotify You Vibrant"
```

Run `./install.sh` with no argument for the base scheme.

### Manual install

```bash
CONFIG="$(dirname "$(spicetify -c)")"
mkdir -p "$CONFIG/Themes/SpotifyYou" "$CONFIG/Extensions"
cp SpotifyYou/user.css SpotifyYou/color.ini "$CONFIG/Themes/SpotifyYou/"
cp Extensions/spotifyYouDynamic.js "$CONFIG/Extensions/"
spicetify config current_theme SpotifyYou color_scheme "Spotify You" inject_css 1 replace_colors 1
spicetify config extensions spotifyYouDynamic.js
spicetify apply
```

## Switch schemes

```bash
spicetify config color_scheme "Spotify You Blur"
spicetify apply
```

## Uninstall

```bash
spicetify config current_theme " " color_scheme " "
spicetify config extensions spotifyYouDynamic.js-
spicetify apply
```

## Known limitations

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
