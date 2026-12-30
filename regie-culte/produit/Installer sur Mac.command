#!/bin/bash
cd "$(dirname "$0")" && osascript -l JavaScript installation/installer-mac.js "$PWD"
echo; read -n 1 -s -r -p "Appuyez sur une touche pour fermer."
