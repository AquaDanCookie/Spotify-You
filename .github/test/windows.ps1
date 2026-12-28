# Runs install.cmd from $Folder with the real Spicetify CLI and a throwaway profile.
param([Parameter(Mandatory)][string]$Folder)

$ErrorActionPreference = 'Stop'
$Folder = (Resolve-Path -LiteralPath $Folder).Path
$base = Join-Path $env:RUNNER_TEMP ('you-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
$work = Join-Path $base ('Zo' + [char]0xEB + ' test')
New-Item -ItemType Directory -Force "$work\Roaming\Spotify", "$work\Local", "$work\home", "$work\bin", "$work\real" | Out-Null

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = 'SilentlyContinue'
$version = '2.46.7'
Invoke-WebRequest -UseBasicParsing "https://github.com/spicetify/cli/releases/download/v$version/spicetify-$version-windows-x64.zip" -OutFile "$work\spicetify.zip"
Expand-Archive -LiteralPath "$work\spicetify.zip" -DestinationPath "$work\real"
Add-Type -TypeDefinition (Get-Content -Raw "$PSScriptRoot\spicetify-shim.cs") -OutputAssembly "$work\bin\spicetify.exe" -OutputType ConsoleApplication -ReferencedAssemblies System, System.Core

# Spicetify only looks for these two files when it writes its first config.
Set-Content "$work\Roaming\Spotify\Spotify.exe" ''
Set-Content "$work\Roaming\Spotify\prefs" ''

$env:APPDATA = "$work\Roaming"
$env:LOCALAPPDATA = "$work\Local"
$env:USERPROFILE = "$work\home"
$env:REAL_SPICETIFY = "$work\real\spicetify.exe"
$env:SPICETIFY_LOG = "$work\apply.log"
$env:PATH = "$work\bin;$env:PATH"

function Assert($Condition, [string]$Name) {
    if (-not $Condition) { throw "FAILED: $Name" }
    Write-Host "ok  $Name"
}
function Install([string]$Arguments) {
    $process = Start-Process cmd.exe -ArgumentList "/d /c `"`"$Folder\install.cmd`" $Arguments <nul`"" -NoNewWindow -PassThru -Wait
    return $process.ExitCode
}

$config = "$work\Roaming\spicetify"
Assert ((Install '"No Such Scheme"') -ne 0) 'an unknown scheme is refused'
Assert (-not (Test-Path "$config\Themes\SpotifyYou")) 'nothing is copied for an unknown scheme'

New-Item -ItemType Directory "$work\Local\Packages\SpotifyAB.SpotifyMusic_test" | Out-Null
Rename-Item "$work\Roaming\Spotify" 'Spotify.off'
Assert ((Install '') -ne 0) 'a Microsoft Store only setup is refused'
Assert (-not (Test-Path "$config\Themes\SpotifyYou")) 'nothing is copied for the Microsoft Store version'
Rename-Item "$work\Roaming\Spotify.off" 'Spotify'

Assert ((Install '') -eq 0) 'install.cmd succeeds'
foreach ($pair in @(
        @('SpotifyYou\user.css', 'Themes\SpotifyYou\user.css'),
        @('SpotifyYou\color.ini', 'Themes\SpotifyYou\color.ini'),
        @('Extensions\spotifyYouDynamic.js', 'Extensions\spotifyYouDynamic.js'))) {
    Assert ((Get-FileHash "$Folder\$($pair[0])").Hash -eq (Get-FileHash "$config\$($pair[1])").Hash) "$($pair[1]) is copied"
}
$ini = Get-Content -Raw -Encoding UTF8 "$config\config-xpui.ini"
Assert ($ini -match '(?m)^current_theme\s*=\s*SpotifyYou\s*$') 'current_theme is set'
Assert ($ini -match '(?m)^color_scheme\s*=\s*Spotify You\s*$') 'color_scheme is set'
Assert ($ini -match '(?m)^inject_css\s*=\s*1\s*$') 'inject_css is on'
Assert ($ini -match '(?m)^replace_colors\s*=\s*1\s*$') 'replace_colors is on'
Assert ($ini -match '(?m)^extensions\s*=.*spotifyYouDynamic\.js') 'the extension is enabled'
Assert (((Get-Content $env:SPICETIFY_LOG) -join ',') -eq 'apply,backup apply') 'a first install falls back to backup apply'

Assert ((Install '"Spotify You Blur"') -eq 0) 'install.cmd accepts a scheme name'
$ini = Get-Content -Raw -Encoding UTF8 "$config\config-xpui.ini"
Assert ($ini -match '(?m)^color_scheme\s*=\s*Spotify You Blur\s*$') 'the chosen scheme is set'

# The uninstall commands from the README.
spicetify config current_theme " " color_scheme " "
spicetify config extensions spotifyYouDynamic.js-
$ini = Get-Content -Raw -Encoding UTF8 "$config\config-xpui.ini"
Assert ($ini -match '(?m)^current_theme\s*=\s*$') 'uninstall clears current_theme'
Assert ($ini -notmatch 'spotifyYouDynamic') 'uninstall disables the extension'
exit 0
