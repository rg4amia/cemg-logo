#!/bin/sh
# Régénère le PNG, le JPG et le PDF après modification de affiche.html
cd "$(dirname "$0")"
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
U="file://$(pwd | sed 's/ /%20/g')/affiche.html"
"$C" --headless --disable-gpu --hide-scrollbars --window-size=2480,3508 --screenshot="$(pwd)/../affiche-A4.png" "$U"
"$C" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="$(pwd)/../affiche-A4.pdf" "$U"
magick ../affiche-A4.png -quality 90 ../affiche-reseaux.jpg
