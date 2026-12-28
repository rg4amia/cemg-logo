# Site internet du CEMG

Site React (Vite) : six pages, versions ordinateur et mobile, d'après `maquette-site-cemg.pdf`.

## Voir le site sur cet ordinateur

```
npm install
npm run dev
```

Puis ouvrir l'adresse affichée (http://localhost:5173).

## Modifier le contenu

Tout est dans **`src/contenu.js`** : horaires, séminaire, biographie, réseaux, vidéos, prix. Les lignes `>>> A FOURNIR` attendent une information. Dès qu'un champ est rempli, le site l'affiche à la place du lien « Demander l'horaire ».

- **Photos** : déposer le fichier dans `public/photos`, puis écrire par exemple `photo: '/photos/louange.jpg'`.
- **Direct** : `video` est l'identifiant YouTube, la partie après `v=` dans l'adresse. Pendant le culte, mettre `enCours: true`.
- **Prédications** : remplir `orateur`, `date`, `duree` et `video` sur une carte. Dès qu'une vidéo existe, la page s'intitule « Revoir les prédications ».

## Animation de l'accueil

En faisant défiler l'accueil, la Bible s'ouvre, les épis poussent, le globe se dessine et la croix s'élève : c'est le logo du Centre, raconté en 3D. Le défilement fait avancer une suite d'images rangées dans `public/moisson` (121 pour ordinateur, 91 pour téléphone).

- **Textes** : ceux de la liste `logo` dans `src/contenu.js`, partagés avec la page Le Centre. Garder les quatre titres tels quels.
- **Moment d'apparition des textes et durée** : `ETAPES` dans `src/composants/Recit.jsx`, hauteur de `.recit` dans `src/style.css`.
- **Image fixe** : affichée à la place du film si la personne a demandé moins de mouvement ou l'économie de données, ou si le réseau est en 2G.
- **Refaire les images** : la scène Blender est dans `animation/scene.py` (Blender 5.3, Mac). Lancer `python3 page.py`, puis `blender -b --factory-startup -P scene.py -- ordi <dossier> 121` et `-- mobile <dossier> 91`, puis `python3 convertir.py <dossier ordi> <dossier mobile>`. Le dossier `animation` n'est pas à mettre en ligne.

## Mettre en ligne

`npm run build` crée le dossier `dist`. Envoyer tout son contenu à la racine de l'hébergement, y compris le fichier caché `.htaccess`. Le site doit être à la racine du domaine ou d'un sous-domaine.
Quand le nom de domaine est connu, mettre l'adresse complète de `partage.jpg` dans `index.html`, pour l'aperçu sur WhatsApp et Facebook.

## Formulaires

Il n'y a pas de serveur : l'inscription, les messages et les commandes ouvrent WhatsApp avec un texte prêt, que la personne envoie elle-même au numéro indiqué dans `contenu.js`. Rien n'est enregistré sur le site.
