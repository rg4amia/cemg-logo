#!/bin/bash
# Mise a jour reservee aux abonnes. Vos reglages sont dans OBS : ce script ne remplace que les fichiers du dossier.
cd "$(dirname "$0")/.." || exit 1
SERVEUR=$(sed -n "s/.*serveur:'\([^']*\)'.*/\1/p" assets/version.js); SERVEUR=${SERVEUR%/}
VERSION=$(sed -n "s/.*version:'\([^']*\)'.*/\1/p" assets/version.js)
CODE_FICHIER=installation/code-abonne.txt
[ -z "$SERVEUR" ] && { echo "Les mises à jour en ligne ne sont pas encore ouvertes pour cette version."; exit 1; }
pgrep -x OBS >/dev/null && [ -z "$REGIE_ESSAI" ] && { echo "OBS est ouvert. Quittez-le (Cmd+Q), puis recommencez."; exit 1; }
CODE=$(cat "$CODE_FICHIER" 2>/dev/null)
[ -z "$CODE" ] && read -r -p "Votre code d'abonné : " CODE
R=$(curl -sS --max-time 30 --data-urlencode "code=$CODE" --data-urlencode "version=$VERSION" "$SERVEUR/api.php?action=verifier") || { echo "Pas de réponse. Vérifiez la connexion Internet."; exit 1; }
ETAT=$(sed -n 1p <<<"$R"); INFO=$(sed -n 2p <<<"$R"); SOMME=$(sed -n 3p <<<"$R")
case "$ETAT" in
  A_JOUR) echo "$CODE" >"$CODE_FICHIER"; echo "$INFO"; exit 0;;
  NOUVELLE) echo "$CODE" >"$CODE_FICHIER"; echo "Téléchargement de la version ${INFO}...";;
  REFUS) rm -f "$CODE_FICHIER"; echo "$INFO"; exit 1;;
  *) echo "Le serveur a donné une réponse inattendue. Réessayez plus tard."; exit 1;;
esac
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
curl -sS --fail --max-time 900 --data-urlencode "code=$CODE" -o "$T/maj.zip" "$SERVEUR/api.php?action=telecharger" || { echo "Le téléchargement a échoué. Rien n'a été modifié."; exit 1; }
[ "$(shasum -a 256 "$T/maj.zip" | cut -d' ' -f1)" = "$SOMME" ] || { echo "Le fichier reçu est incomplet. Rien n'a été modifié. Recommencez."; exit 1; }
unzip -q "$T/maj.zip" -d "$T/neuf" && [ -f "$T/neuf/Regie-Culte/regie.html" ] || { echo "Le fichier reçu n'est pas valable. Rien n'a été modifié."; exit 1; }
# Copie par-dessus : vos musiques et votre code d'abonne restent en place
ditto "$T/neuf/Regie-Culte" "$PWD" || { echo "La copie a échoué. Relancez la mise à jour."; exit 1; }
echo "Version ${INFO} installée. Vos réglages sont conservés."
[ -z "$REGIE_ESSAI" ] && osascript -l JavaScript installation/installer-mac.js "$PWD"
