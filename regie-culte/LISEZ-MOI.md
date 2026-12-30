# Régie Culte : dossier du vendeur

| Dossier | Contenu |
|---|---|
| `a-livrer/` | le zip à envoyer à une église après paiement |
| `vente/` | vidéo, fiche A4, message WhatsApp |
| `produit/` | le logiciel ; c'est ici qu'on le modifie |
| `serveur/` | abonnements et mises à jour, à mettre en ligne |
| `vente.json` | version, prix, période de l'abonnement, contact, adresse du serveur |

Ne donnez jamais ce dossier entier à un client, seulement le zip.

## Avant la première vente
1. Remplissez `vente.json` : `contact` et `serveur` (par exemple `https://maj.mondomaine.com`).
2. Mettez le contenu de `serveur/` en ligne sur un hébergement PHP 8.1 ou plus avec SQLite, en HTTPS. Le dossier `donnees` doit être inscriptible.
3. Dans `config.php`, collez l'empreinte de votre mot de passe (la commande est dans le fichier), la durée ouverte par un paiement et votre contact.
4. Ouvrez `https://…/donnees/abonnes.sqlite` et `https://…/versions/version.json` : les deux doivent être **refusés**. Sinon l'hébergeur ignore `.htaccess` ; demandez-lui de bloquer ces deux dossiers.
5. Lancez `python3 fabriquer.py`. **Un zip vendu avec `serveur` vide ne pourra pas se mettre à jour tout seul.**
6. Essayez le zip sur un vrai PC Windows et sur un autre Mac que le vôtre.

## Vendre
1. L'église paie 5 000 F (Wave, Orange Money, espèces) ; envoyez-lui le zip.
2. Si elle prend l'abonnement, ajoutez-la dans `admin.php` et envoyez-lui le code affiché.
3. Chaque mois, à la réception des 1 000 F, cliquez sur « Paiement reçu » : l'abonnement est prolongé de 30 jours.

Le paiement n'est pas automatique, et rien n'empêche techniquement une église de copier son dossier : la licence l'interdit, et seules les mises à jour demandent un code.

## Publier une mise à jour
1. Modifiez `produit/`, puis `version` (1.1, 1.2…) et `nouveautes` dans `vente.json`.
2. Lancez `python3 fabriquer.py`.
3. Envoyez en ligne le contenu de `serveur/versions/`. N'écrasez jamais `serveur/donnees/` : ce dossier contient vos abonnés.

Pour actualiser les chants YouTube : `python3 ../obs/installation/catalogue-youtube.py` (il faut `yt-dlp` et Internet), puis `python3 fabriquer.py`.

## Refaire la vidéo et la fiche
`bash vente/refaire.sh` reprend les prix et le contact de `vente.json`. Il faut ffmpeg, Node, Python avec numpy, et `npm install playwright-core` dans `vente/film`. Changez aussi `message-whatsapp.txt` à la main.
