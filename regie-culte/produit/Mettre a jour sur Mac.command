#!/bin/bash
cd "$(dirname "$0")" && bash installation/mettre-a-jour.sh
echo; read -n 1 -s -r -p "Appuyez sur une touche pour fermer."
