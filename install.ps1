# Installs Spotify You into Spicetify and applies it.
# Usage: .\install.cmd ["Spotify You Blur"]
param([string]$Scheme = 'Spotify You')

$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot

function Stop-Install([string]$Message) {
    [Console]::Error.WriteLine($Message)
    exit 1
}

function Find-Spicetify {
    $command = Get-Command spicetify -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($command) { return $command.Source }
    $default = Join-Path $env:LOCALAPPDATA 'spicetify\spicetify.exe'
    if (Test-Path -LiteralPath $default -PathType Leaf) { return $default }
    return $null
}

function Get-SpicetifyConfig {
    # Spicetify prints UTF-8; the default console encoding breaks accented user names.
    $previous = [Console]::OutputEncoding
    try {
        [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
        return (& $spicetify -c | Select-Object -Last 1).Trim()
    } finally {
        [Console]::OutputEncoding = $previous
    }
}

function Test-StoreSpotify([string]$Config) {
    $folders = @(Join-Path $env:APPDATA 'Spotify')
    if (Test-Path -LiteralPath $Config) {
        foreach ($line in Get-Content -LiteralPath $Config -Encoding UTF8) {
            if ($line -match '^\s*spotify_path\s*=\s*(.+?)\s*$' -and $Matches[1] -notmatch 'SpotifyAB\.SpotifyMusic') { $folders += $Matches[1] }
        }
    }
    foreach ($folder in $folders) {
        if (Test-Path -LiteralPath (Join-Path $folder 'Spotify.exe')) { return $false }
    }
    try { return [bool](Get-AppxPackage -Name 'SpotifyAB.SpotifyMusic') } catch { return $false }
}

$spicetify = Find-Spicetify
if (-not $spicetify) { Stop-Install 'Spicetify was not found. Install it from https://spicetify.app first.' }

$schemes = @(Get-Content -LiteralPath "$here\SpotifyYou\color.ini" | Where-Object { $_ -match '^\[.*\]$' })
if ($schemes -cnotcontains "[$Scheme]") {
    Stop-Install ("Unknown colour scheme: $Scheme`n" + ($schemes -join "`n"))
}

$config = Get-SpicetifyConfig
if (Test-StoreSpotify $config) {
    Stop-Install ("Spotify is installed from the Microsoft Store, which Spicetify does not fully support.`n" +
        'Uninstall it, install Spotify from https://www.spotify.com/download/windows/ and run this again.')
}

$configDir = Split-Path -Parent $config
New-Item -ItemType Directory -Force -Path "$configDir\Themes\SpotifyYou", "$configDir\Extensions" | Out-Null
Copy-Item -LiteralPath "$here\SpotifyYou\user.css", "$here\SpotifyYou\color.ini" -Destination "$configDir\Themes\SpotifyYou" -Force
Copy-Item -LiteralPath "$here\Extensions\spotifyYouDynamic.js" -Destination "$configDir\Extensions" -Force

& $spicetify config current_theme SpotifyYou color_scheme $Scheme inject_css 1 replace_colors 1
if ($LASTEXITCODE -ne 0) { Stop-Install 'Spicetify could not save its settings. See its message above.' }
& $spicetify config extensions spotifyYouDynamic.js
if ($LASTEXITCODE -ne 0) { Stop-Install 'Spicetify could not enable the extension. See its message above.' }

& $spicetify apply
if ($LASTEXITCODE -ne 0) {
    # A first-time Spicetify setup needs a backup before it can apply.
    & $spicetify backup apply
    if ($LASTEXITCODE -ne 0) { Stop-Install 'The theme was copied, but Spicetify could not apply it. See its message above.' }
}

Write-Host "Spotify You ($Scheme) is installed. Restart Spotify if it was already open."
