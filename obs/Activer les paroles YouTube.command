#!/bin/bash
cd "$(dirname "$0")" && python3 installation/paroles.py --activer
echo; read -n 1 -s -r -p "Appuyez sur une touche pour fermer."
