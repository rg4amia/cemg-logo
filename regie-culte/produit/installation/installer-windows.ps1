# Installation sur Windows (PowerShell 5.1, fourni avec Windows 10 et 11). -Config : autre dossier de configuration OBS (essais)
param([string]$Config = "")
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$essai = $Config -ne ""
if (-not $essai) { $Config = Join-Path $env:APPDATA 'obs-studio' }
$dossier = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object Text.UTF8Encoding($false)
function Lire($f) { [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8) }
function Ecrire($f, $t) { [IO.File]::WriteAllText($f, $t, $utf8) }
function Copier($f) { Copy-Item -LiteralPath $f -Destination ($f + '.avant-regie-culte-' + (Get-Date -Format 'yyyyMMdd-HHmmss')) }
function Texte($s) { if ($null -eq $s) { '""' } else { (ConvertTo-Json -InputObject ([string]$s) -Compress).Replace('\u0026', '&').Replace('\u0027', "'") } }

$ini = @('user.ini', 'global.ini') | ForEach-Object { Join-Path $Config $_ } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $ini) { Write-Host "OBS n'a jamais été ouvert sur cet ordinateur. Installez OBS, ouvrez-le, fermez-le, puis recommencez."; exit 1 }
if (-not $essai -and (Get-Process -Name obs64, obs32 -ErrorAction SilentlyContinue)) { Write-Host "OBS est ouvert. Fermez-le, puis recommencez. Rien n'a été modifié."; exit 1 }

function Adresse($d) { 'file:///' + ((($d -replace '\\', '/').Trim('/') -split '/' | ForEach-Object { if ($_ -match '^[A-Za-z]:$') { $_ } else { [Uri]::EscapeDataString($_) } }) -join '/') }
$base = Adresse $dossier
$scenes = Join-Path (Join-Path $Config 'basic') 'scenes'
$dest = Join-Path $scenes 'Regie_Culte.json'
if (Test-Path -LiteralPath $dest) {
  Copier $dest
  $t = [regex]::Replace((Lire $dest), '"file:[^"]*/(scene-[a-z0-9-]+\.html)"', { param($m) '"' + $base + '/' + $m.Groups[1].Value + '"' })
  Ecrire $dest $t
  $bilan = "Scènes mises à jour. Vos réglages sont conservés."
} else {
  # Reprend la premiere camera deja reglee dans OBS, en commencant par la collection active
  $reglages = '{}'; $nom = ''
  $actif = ''; if ((Lire $ini) -match '(?m)^SceneCollectionFile=(.+?)\r?$') { $actif = ($Matches[1].Trim() -replace '\.json$', '') + '.json' }
  if (Test-Path -LiteralPath $scenes) {
    foreach ($f in (Get-ChildItem -LiteralPath $scenes -Filter *.json | Sort-Object { $_.Name -ne $actif })) {
      try { $c = (Lire $f.FullName) | ConvertFrom-Json } catch { continue }
      $cam = $c.sources | Where-Object { $_.id -eq 'dshow_input' -and $_.settings.video_device_id -and $_.settings.video_device_id -notmatch 'OBS Virtual' } | Select-Object -First 1
      if ($cam) { $reglages = ConvertTo-Json -InputObject $cam.settings -Depth 30 -Compress; $nom = ($cam.settings.video_device_id -split ':')[0]; break }
    }
  }
  New-Item -ItemType Directory -Force -Path $scenes | Out-Null
  $t = Lire (Join-Path $PSScriptRoot 'scenes-modele.json')
  Ecrire $dest ($t.Replace('__BASE__', $base).Replace('__CAMERA_ID__', 'dshow_input').Replace('"__CAMERA__"', $reglages))
  if (-not $nom) { $nom = "à choisir dans OBS, en double-cliquant sur la source « Caméra »" }
  $bilan = "Scènes ajoutées. Caméra : $nom."
}

# Panneau de la regie, a cote des panneaux deja presents
$url = $base + '/regie.html'
$t = Lire $ini
$m = [regex]::Match($t, '(?m)^ExtraBrowserDocks=([^\r\n]*)')
$docks = @()
if ($m.Success -and $m.Groups[1].Value.Trim()) {
  try { $lu = $m.Groups[1].Value | ConvertFrom-Json; $docks = @($lu | ForEach-Object { $_ }) }
  catch { Write-Host "$bilan`nLe panneau n'a pas pu être ajouté. Dans OBS, menu Docks > Docks de navigateur personnalisés, ajoutez « Régie Culte » avec l'adresse`n$url"; exit 1 }
}
$la = $docks | Where-Object { $_.title -eq 'Régie Culte' } | Select-Object -First 1
if (-not $la -or $la.url -ne $url) {
  $sortie = @(); foreach ($d in $docks) { if ($d.title -ne 'Régie Culte') { $sortie += '{"title": ' + (Texte $d.title) + ', "url": ' + (Texte $d.url) + ', "uuid": ' + (Texte $d.uuid) + '}' } }
  $sortie += '{"title": "Régie Culte", "url": ' + (Texte $url) + ', "uuid": "c17e0b5e5a4d4c0f9b1e7e61c0de0225"}'
  $ligne = 'ExtraBrowserDocks=[' + ($sortie -join ', ') + ']'
  Copier $ini
  if ($m.Success) { $t = $t.Substring(0, $m.Index) + $ligne + $t.Substring($m.Index + $m.Length) }
  elseif ($t -match '(?m)^\[BasicWindow\]') { $i = $t.IndexOf('[BasicWindow]') + 13; $t = $t.Substring(0, $i) + "`r`n" + $ligne + $t.Substring($i) }
  else { $t = $t.TrimEnd() + "`r`n`r`n[BasicWindow]`r`n" + $ligne + "`r`n" }
  Ecrire $ini $t
}
Write-Host "$bilan`n`nOuvrez OBS, puis :`n  1. menu Collection de scènes > Régie Culte`n  2. menu Docks > Régie Culte`n  3. dans la régie, onglet Église : écrivez le nom et choisissez le logo"
