# Habillage OBS du CEMG

Tout fonctionne hors connexion. Gardez le dossier `obs` entier : les scènes ont besoin de `assets`.

## Installation (une seule fois)

Le dossier se trouve ici : `/Users/stephaneamia/Documents/PROJET PERSO/cemg-logo/obs`.
Si vous le déplacez ou changez d'ordinateur, adaptez les trois adresses ci-dessous.

**1. Scène « Caméra + habillage »**
- Créez la scène et ajoutez votre caméra (Périphérique de capture vidéo).
- Ajoutez au-dessus une source **Navigateur**, largeur **1920**, hauteur **1080**, avec cette URL :
  `file:///Users/stephaneamia/Documents/PROJET%20PERSO/cemg-logo/obs/scene-1-camera-habillage.html`

**2. Scène « Caméra + habillage + verset »**
- Créez la scène et ajoutez la même caméra (Ajouter une source existante).
- Ajoutez au-dessus une source **Navigateur**, 1920 × 1080 :
  `file:///Users/stephaneamia/Documents/PROJET%20PERSO/cemg-logo/obs/scene-2-camera-habillage-verset.html`

**3. Régie**
- Menu **Docks > Docks de navigateur personnalisés**, nom « Régie CEMG », URL :
  `file:///Users/stephaneamia/Documents/PROJET%20PERSO/cemg-logo/obs/regie.html`
- La régie affiche « 2 scènes reliées » quand tout est en place.

La régie doit être ouverte **dans OBS**. Ouverte dans Chrome ou Safari, elle ne commande pas les scènes d'OBS.
Dans les deux sources Navigateur, laissez décochée l'option « Désactiver la source quand elle n'est pas visible ».

## Pendant le direct

| Élément | Comment faire |
|---|---|
| Orateur | Saisir nom et titre, puis « Afficher l'orateur ». La liste garde les orateurs enregistrés. |
| Verset | Taper `jean 3:16`, `1 cor 4 10` ou `ps 91:1-2`, Entrée, puis « Afficher le verset ». |
| Passage long | Il est découpé en pages : « Page suivante » pour avancer. |
| Programme | Culte, séminaire, veillée ou texte libre, avec thème et date. |
| Bandeau | Une information par ligne, vitesse réglable. |
| Direct, logo, heure | Interrupteurs. |
| Couleurs | Six thèmes, ou trois couleurs personnalisées. |

L'orateur et le verset ne changent à l'écran qu'au clic. Les autres champs s'appliquent dès la saisie.
Avec le verset en « Panneau à droite », décalez la caméra vers la gauche dans la scène 2.

Texte biblique : Louis Segond 1910, domaine public.
