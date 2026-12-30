#!/bin/bash
# Refait la video et la fiche d'apres vente.json.   MONTAGE=1 : garde les images deja rendues
set -e; cd "$(dirname "$0")"; export SORTIE="${SORTIE:-$PWD/film/rendu}"; [ -z "$PLAYWRIGHT" ] && export PLAYWRIGHT="$PWD/film/node_modules/playwright-core"
[ -z "$MONTAGE" ] && node film/rendre.js film 4
python3 film/musique.py "$SORTIE/sons.json" "$SORTIE/son.wav"
ffmpeg -v error -y -f concat -safe 0 -i "$SORTIE/liste.txt" -i "$SORTIE/son.wav" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest Regie-Culte-video.mp4
mkdir -p images; V=Regie-Culte-video.mp4
im(){ ffmpeg -v error -y -ss "$1" -i $V -frames:v 1 -vf "$3" -q:v 2 "images/$2.jpg"; }
im 44.9 verset "crop=1420:799:250:196" & im 28 generique "null" & im 62.5 infos "crop=1420:799:250:196" & im 35.6 regie "crop=890:501:60:236" & wait
node fiche.js; ls -lh Regie-Culte-video.mp4 Regie-Culte-fiche.pdf | awk '{print $5,$9}'
