# Mise a jour reservee aux abonnes. Vos reglages sont dans OBS : ce script ne remplace que les fichiers du dossier.
param([switch]$Essai)
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$dossier = Split-Path -Parent $PSScriptRoot
$v = [IO.File]::ReadAllText((Join-Path $dossier 'assets/version.js'), [Text.Encoding]::UTF8)
$serveur = [regex]::Match($v, "serveur:'([^']*)'").Groups[1].Value.TrimEnd('/'); $version = [regex]::Match($v, "version:'([^']*)'").Groups[1].Value
if (-not $serveur) { Write-Host "Les mises à jour en ligne ne sont pas encore ouvertes pour cette version."; exit 1 }
if (-not $Essai -and (Get-Process -Name obs64, obs32 -ErrorAction SilentlyContinue)) { Write-Host "OBS est ouvert. Fermez-le, puis recommencez."; exit 1 }
$fichier = Join-Path $PSScriptRoot 'code-abonne.txt'
$code = ''; if (Test-Path -LiteralPath $fichier) { $code = ([IO.File]::ReadAllText($fichier)).Trim() }
if (-not $code) { $code = (Read-Host "Votre code d'abonné").Trim() }
$t = Join-Path ([IO.Path]::GetTempPath()) ('regie-culte-' + [Guid]::NewGuid().ToString('N')); New-Item -ItemType Directory -Path $t | Out-Null
try {
  $r = Join-Path $t 'reponse.txt'
  try { Invoke-WebRequest -UseBasicParsing -Method Post -Uri "$serveur/api.php?action=verifier" -Body @{ code = $code; version = $version } -OutFile $r -TimeoutSec 30 }
  catch { Write-Host "Pas de réponse. Vérifiez la connexion Internet."; exit 1 }
  $l = [IO.File]::ReadAllText($r, [Text.Encoding]::UTF8) -split "`n" | ForEach-Object { $_.Trim() }
  if ($l[0] -eq 'REFUS') { Remove-Item -LiteralPath $fichier -ErrorAction SilentlyContinue; Write-Host $l[1]; exit 1 }
  if ($l[0] -ne 'A_JOUR' -and $l[0] -ne 'NOUVELLE') { Write-Host "Le serveur a donné une réponse inattendue. Réessayez plus tard."; exit 1 }
  [IO.File]::WriteAllText($fichier, $code)
  if ($l[0] -eq 'A_JOUR') { Write-Host $l[1]; exit 0 }
  Write-Host "Téléchargement de la version $($l[1])…"
  $zip = Join-Path $t 'maj.zip'
  try { Invoke-WebRequest -UseBasicParsing -Method Post -Uri "$serveur/api.php?action=telecharger" -Body @{ code = $code } -OutFile $zip -TimeoutSec 900 }
  catch { Write-Host "Le téléchargement a échoué. Rien n'a été modifié."; exit 1 }
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash -ne $l[2]) { Write-Host "Le fichier reçu est incomplet. Rien n'a été modifié. Recommencez."; exit 1 }
  $neuf = Join-Path $t 'neuf'; Expand-Archive -LiteralPath $zip -DestinationPath $neuf
  $src = Join-Path $neuf 'Regie-Culte'
  if (-not (Test-Path -LiteralPath (Join-Path $src 'regie.html'))) { Write-Host "Le fichier reçu n'est pas valable. Rien n'a été modifié."; exit 1 }
  # Copie par-dessus : vos musiques et votre code d'abonne restent en place
  Get-ChildItem -LiteralPath $src -Force | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $dossier -Recurse -Force }
  Write-Host "Version $($l[1]) installée. Vos réglages sont conservés."
} finally { Remove-Item -LiteralPath $t -Recurse -Force -ErrorAction SilentlyContinue }
if (-not $Essai) { & (Join-Path $PSScriptRoot 'installer-windows.ps1') }
