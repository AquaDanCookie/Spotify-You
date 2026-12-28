# Changelog

## [0.2.0] (2026-12-28)

### Added

- Windows support: `install.cmd` copies the theme, sets the Spicetify options and applies it, with the same optional scheme name as `install.sh`. It stops with an explanation when only the Microsoft Store version of Spotify is installed.
- Windows commands in the README for a manual install and for removing the theme, and Linux commands for deleting the copied files.

### Changed

- Releases now have two downloads, one for Linux and one for Windows. Each contains the installer for that system. The theme itself is the same as in 0.1.3.

The installer and the Spicetify settings were tested in GitHub's Windows runner. The look has not been checked in a running Spotify client on Windows.

## [0.1.3] (2026-12-11)

### Fixed

- The album cover in the player bar no longer shows coloured wedges in its rounded corners.
- The full-size cover pop-up (click an album cover) is now a solid panel with the cover and Close button inside, instead of a see-through outline over the page.
- The library sidebar and the player bar no longer draw a double outline.
- Play buttons on the home page shortcuts are always shown with their icon, instead of an empty circle.

## [0.1.2] (2026-12-04)

### Fixed

- Spotify's filled primary buttons, such as the Liked Songs play button and its copy in the bar that appears when you scroll, no longer fade to Spotify green on hover or press.
- At rest they now use the exact album accent, the same as the play button in the player bar.

## [0.1.1] (2026-12-04)

### Changed

- The `Spotify You` scheme now has the colours of the former `Spotify You Vibrant` scheme, which is gone. The schemes are `Spotify You`, `Spotify You Gradient` and `Spotify You Blur`.
- If you had Vibrant selected, run `spicetify config color_scheme "Spotify You"` and `spicetify apply` after updating.
- New screenshots with red, green and blue album covers.

## [0.1.0] (2026-12-04)

### Added

- Album colours from the playing cover, with a near-black neutral palette for white, black and grey covers.
- Four colour schemes: Spotify You, Gradient, Blur and Vibrant.
- Rounded sidebar, main view and player bar, with play buttons in the album accent.
- Full 9:16 Canvas frame, and a search dropdown that stays above the playlist bar.
