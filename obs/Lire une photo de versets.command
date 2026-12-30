#!/bin/bash
cd "$(dirname "$0")" && echo "Lecture des photos…" && osascript -l JavaScript installation/lire-photo.js "$PWD/assets/photo-versets.js" "$@"
echo; read -n 1 -s -r -p "Appuyez sur une touche pour fermer."
