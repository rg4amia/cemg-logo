# Repérage : BibleCast, paramétrage de l'affichage des versets

Périmètre : uniquement les réglages d'affichage (styles, dispositions, animation, partage). Relevé le 30/12/2026 sur les pages publiques. Aucun code, visuel ni texte de BibleCast n'est repris.

| Source | Ce qu'elle donne |
|---|---|
| https://biblecast.app/docs/themes/ | tous les contrôles de l'éditeur, dispositions, import et export |
| https://biblecast.app/docs/multi-display/ | un thème et une disposition par sortie, fondu ou coupe avec durée |
| https://biblecast.app/docs/profiles/ | profils complets, enregistrement automatique |
| https://biblecast.app/changelog/ | voile sur image, référence soulignée, duplication |

## Principes repris
1. Le **style** (couleurs, polices, fond) est séparé de la **disposition** (place, taille).
2. Chaque sortie a son style et sa disposition. Ici, les sorties sont les deux positions : « En bas » et « Panneau à droite ».
3. Un style fourni ne se modifie pas : on en fait une copie.
4. Aperçu en direct, enregistrement automatique, pas de bouton « Enregistrer ».
5. La taille du texte est calculée ; le réglage ne fait que la corriger.

## Écrans
| ID | Écran | États |
|---|---|---|
| S01 | Bibliothèque de styles | fourni, personnel, choisi, importé |
| S02 | Éditeur de style : fond, texte, référence | fourni (verrouillé), personnel, contraste faible |
| S03 | Disposition par position | modèle prêt, réglage à la main |
| S04 | Aperçu | en bas, à droite |

## Parcours
- F01 Changer de style : S01, un clic.
- F02 Créer le sien : S01 > Personnaliser > S02, deux clics.
- F03 Transmettre un style : S01 > Exporter, puis Importer sur l'autre ordinateur.

## Non trouvé dans la documentation
Bornes des curseurs, valeurs par défaut, formats vidéo : les bornes de la régie sont les nôtres.
