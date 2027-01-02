# Habillage OBS du CEMG

Tout fonctionne hors connexion, sauf la Bible du Semeur en ligne. Gardez le dossier `obs` entier.

## Installation (une seule fois)

1. Quittez OBS (Cmd+Q).
2. Double-cliquez sur **Installer dans OBS.command**.
3. Ouvrez OBS, menu **Collection de scènes > CEMG**.
4. Menu **Docks > Régie CEMG**, puis placez le dock où vous voulez.

L'installateur reprend la caméra et l'audio de votre collection actuelle. Vos autres collections ne sont pas modifiées, et une copie de sauvegarde est faite avant chaque changement.
Après une mise à jour du dossier, relancez l'installateur, OBS fermé : il ajoute les nouvelles scènes.
Si vous déplacez le dossier, relancez l'installateur : il remet les bonnes adresses et garde vos réglages.

**Sans quitter OBS** : menu Collection de scènes > Importer, fichier `installation/CEMG-scenes-obs.json`. Ajoutez ensuite la régie dans Docks > Docks de navigateur personnalisés, avec l'adresse
`file:///Users/stephaneamia/Documents/PROJET%20PERSO/cemg-logo/obs/regie.html`

## Pendant le culte

La régie affiche « À l'antenne : … » avec un point vert quand elle est reliée à OBS. Les huit boutons du haut changent la scène. Le petit numéro inscrit sur chaque bouton rappelle le raccourci : **Alt+1 à Alt+8** (Option+1 à 8 sur Mac) changent de scène sans quitter l'onglet ouvert.

- **Sous ces boutons**, la régie rappelle le verset, le chant et l'orateur affichés, quel que soit l'onglet ouvert. En rouge : la scène à l'antenne le montre. En simple contour : il attend sa scène. Un clic le retire.
- **Onglets** : à gauche ceux du culte, à droite ceux de la préparation. La régie rouvre le dernier onglet utilisé.
- **Aperçu** : il suit l'onglet ouvert et reste visible à droite dès que le dock fait 720 px de large. Un clic sur « Aperçu » le replie ou le rouvre ; la régie retient ce choix. « Passer … à l'antenne » envoie la scène montrée.
- **Affichage OBS** : pour agrandir l'image de contrôle, gardez un seul grand aperçu. Repliez l'Aperçu de la régie, ou fermez le mode Studio d'OBS si vous n'avez pas besoin de préparer une scène avant de la diffuser. Un dock étroit (régie, Multiple RTMP) laisse aussi plus de place au Programme.

| Scène | Contenu |
|---|---|
| Intro | Compte à rebours, générique du logo, puis passage automatique à la caméra |
| Caméra | Logo, direct, bande du programme (type, thème, orateur), bandeau, orateur |
| Louange | Le même habillage avec les paroles des chants |
| Verset | Le même habillage avec le verset |
| Infos | Cultes de la semaine, cellules, départements et nettoyage, en pages animées |
| Nouvel An | Décompte jusqu'à minuit, vœux et feu d'artifice, puis retour de la caméra |
| Pause, Fin | Écrans pleins, textes modifiables |

- **Verset** : tapez `jean 3:16`, `john 3 16`, `1 cor 4 10` ou `ps 91:1-2`, puis Entrée. `jean 3` montre tout le chapitre. Des mots, par exemple `moisson ouvriers`, lancent une recherche.
- **Suggestions** : dès les premières lettres, la régie propose le livre, puis le chapitre, puis le verset. Choisissez avec les flèches et Entrée, ou à la souris.
- **Livre, Chapitre, Verset** : ces trois boutons ouvrent chacun une grille. Pour un passage, activez « Plusieurs versets », puis cliquez sur le premier et le dernier.
- **Afficher le verset** passe sur la scène Verset ; **Retirer le verset**, à droite, revient à la caméra. Ce passage automatique se désactive.
- **Avant** et **Après, dans la Bible** montrent la référence voisine ; un clic remplace aussitôt le verset s'il est déjà à l'antenne.
- **Versets préparés** : enregistrez avant le culte les versets du message. Un clic sur un verset l'affiche à l'antenne. Les flèches haut et bas du clavier passent au précédent ou au suivant, quand le curseur n'est pas dans un champ. Un verset long montre d'abord ses pages.
- **Numéros des versets** : dans un passage de plusieurs versets, le numéro de chaque verset apparaît à l'écran devant son texte. Si une page commence au milieu d'un verset, son numéro est rappelé avec « … ». La régie indique aussi les versets du paragraphe affiché. Dans « Texte affiché », ce sont les petits chiffres (⁵) collés au premier mot : effacez-les pour les masquer.
- **Piloter le verset affiché** : le bloc en haut de la colonne de droite (en haut de l'onglet si le dock est étroit) reste toujours visible. « Précédent » et « Suivant » annoncent la référence du verset préparé qui viendra. Si le passage est long, ses paragraphes s'affichent dessous : cliquez sur l'un d'eux, ou utilisez ‹ et ›. Le grand bouton retire le verset ou le remet.
- **Supprimer un verset préparé** : la croix le retire de la liste ; « Annuler » le remet pendant dix secondes.
- **Position des versets préparés** : « Position de tous les versets préparés » les met tous en bas, ou tous en panneau à droite. Le bouton « Bas » ou « Droite » de chaque ligne change un seul verset. Si le verset est à l'antenne, il se déplace aussitôt. Le réglage pour tous sert aussi aux versets lus ensuite sur une photo.
- **Plusieurs traductions** (onglet Verset) : choisissez une « Deuxième traduction », puis une troisième si besoin. Elles s'affichent avec le verset, chacune avec le nom de sa version, et changent de page au même verset. « Aucune » revient à une seule. Dans l'onglet Style verset, « Plusieurs traductions » les met côte à côte ou l'une sous l'autre, pour chaque position. Dans le panneau à droite, des colonnes trop étroites passent d'elles-mêmes l'une sous l'autre.
- **Style verset** (onglet) : choisissez d'abord la position à régler, « En bas » ou « Panneau à droite ». Chacune a son style et sa disposition.
  - **Style** : huit styles fournis. « Personnaliser » en fait une copie à vous : fond (uni, dégradé, image, aucun), texte, contour, ombre, numéros, référence. Tout s'enregistre seul.
  - **Disposition** : un modèle tout prêt (Centré, Bande large, Compact…), ou « Régler à la main » pour la largeur, la hauteur, la place de la référence et la taille du texte.
  - **Apparition** : l'animation de la charte, un fondu dont vous réglez la durée, ou immédiate.
  - **Autre ordinateur** : « Exporter » écrit le style dans un fichier `.json`, image comprise ; « Importer des styles » le reprend. La police doit être installée sur les deux ordinateurs.
  - L'aperçu montre toujours un verset, même si rien n'est à l'antenne. Si un verset est à l'antenne, le changement s'y voit aussitôt.
- **Feuille du pasteur** (onglet Verset) : déposez la photo de la feuille dans la zone, ou cliquez pour la choisir. Les versets sont lus tout seuls et s'affichent sous la photo. Corrigez ou décochez, puis ajoutez-les aux versets préparés. Un trait orange signale une ligne à vérifier ; un chiffre peut être mal lu ou une ligne manquer, comparez toujours avec la photo. Tenez la feuille droite et bien éclairée. Une ligne marquée « Semeur » est ajoutée en Bible du Semeur si la clé YouVersion est enregistrée, sinon en Louis Segond.
- **Activer la lecture des photos** : une seule fois par Mac, double-cliquez sur `Activer la lecture des photos.command` (« Installer dans OBS » le fait aussi). La lecture se fait sur le Mac, sans Internet. Pour l'enlever : `python3 installation/photos.py --retirer`.
- **Sauvegarde** (onglet Réglages) : « Enregistrer les réglages dans un fichier » écrit un fichier `.json` avec les versets préparés, les chants, les textes (Infos, QR codes, écrans) et les réglages. « Restaurer depuis un fichier » les remet : choisissez le fichier, puis cliquez encore pour confirmer. Le mot de passe d'OBS, la clé YouVersion et les clés de diffusion ne sont pas dans le fichier. Si le fichier ne s'enregistre pas depuis OBS, ouvrez « Copier ou coller les réglages » : copiez le texte, mettez-le dans un fichier `.json`, et plus tard collez le contenu du fichier dans la seconde zone.
- **Louange** : collez les paroles, une ligne vide entre deux diapositives, puis enregistrez le chant. Un clic sur une diapositive l'affiche à l'antenne ; les flèches haut et bas passent à la précédente ou à la suivante. « Retirer les paroles » laisse la caméra seule pendant un passage instrumental, et « Suivante » reprend où vous en étiez.
- **Cantiques fournis** : « Choisir un chant », en haut de l'onglet Louange, cherche dans les titres et les paroles, d'abord dans vos chants enregistrés puis dans 23 cantiques anciens. Le choix remplit les champs sans rien mettre à l'antenne. Relisez les paroles avant le culte : elles viennent de recueils recopiés à la main. Une correction enregistrée remplace le cantique fourni. Les chants de louange récents, protégés, ne sont pas inclus : collez-les vous-même.
- **Cadencement** (onglet Louange) : les paroles défilent seules au rythme du chant. Collez les paroles, cliquez sur « Enregistrer le cadencement » au début du chant (par exemple avec la vidéo), puis sur chaque diapositive quand elle est chantée, refrains répétés compris ; « Retirer les paroles » marque un passage instrumental. Rien ne passe à l'antenne. « Terminer et enregistrer » garde le tout avec le chant. Pendant le culte, « Lancer le cadencement » au même moment du chant. « Suivante » en avance recale la suite, et tout autre clic vous rend la main. Le rythme convient surtout à une bande-son ; avec des musiciens, restez prêt à recaler.
- **Catalogue YouTube** : la même recherche propose aussi 3 427 chants de la chaîne Raynold Boudreau, par titre ou par artiste, dès la deuxième lettre. Le choix remplit le titre et l'artiste ; « Ouvrir la vidéo de ce chant sur YouTube » permet de retrouver le chant. Pour les paroles, voir la ligne suivante. Pour ajouter les nouvelles vidéos de la chaîne : `python3 installation/catalogue-youtube.py` (demande `yt-dlp` et Internet).
- **Paroles depuis YouTube** : une seule fois, double-cliquez sur **Activer les paroles YouTube.command**. Ensuite, choisir un chant marqué « YouTube » cherche ses paroles sous la vidéo, puis sous les autres versions du même titre, puis dans les sous-titres français de la vidéo, et remplit le champ Paroles sans rien mettre à l'antenne. Les sous-titres sont le plus souvent automatiques : des mots peuvent être faux, corrigez-les en écoutant le chant (ils demandent `yt-dlp` : `brew install yt-dlp`). Pour les chants qui n'ont ni l'un ni l'autre, voir la ligne suivante. Relisez toujours, surtout quand le texte vient d'une autre version, puis enregistrez le chant pour le retrouver sans Internet. La plupart de ces chants sont protégés : leur projection et leur diffusion en direct demandent l'accord des ayants droit ou une licence. Pour enlever le service : `python3 installation/paroles.py --retirer`.
- **Enregistrement automatique** : une jauge montre l'avancement, puis les paroles trouvées vont aussitôt dans « Chants enregistrés », avec la mention « à relire ». « Enregistrer ce chant », après relecture, enlève la mention et garde vos corrections. Un chant du même titre déjà enregistré n'est jamais remplacé tout seul.
- **Paroles à l'écoute** : une seule fois, double-cliquez sur **Activer l'écoute des chants.command** (640 Mo, Python 3.10 ou plus récent). Quand YouTube n'a pas les paroles, ce Mac écoute le chant et les écrit, en 30 secondes à une minute. « Écrire les paroles en écoutant le chant » le fait aussi à la demande, par exemple pour remplacer de mauvais sous-titres. Des mots peuvent être faux et les refrains ne sont pas nommés : relisez avec la vidéo. À faire avant le culte : l'écoute est bloquée pendant un direct, pour ne pas ralentir OBS. Si elle cesse de marcher, relancez l'activation, qui met l'outil à jour.
- **Bandes masquées pendant la lecture** : le programme et le bandeau défilant s'effacent tant qu'un verset ou des paroles sont affichés, puis reviennent. Réglage dans l'onglet Habillage.
- **QR code de l'appel** : le bouton en haut de la régie affiche le second QR code (« Je veux Jésus-Christ !!! ») par-dessus la caméra ou la louange, jusqu'à ce que vous le retiriez. Depuis une autre scène, il passe d'abord à la caméra.
- **Infos** (onglet Infos) : quatre pages tournent en boucle, ou une seule au choix. Chaque ligne se modifie avec des barres `|` entre les parties. Le rendez-vous du jour porte la mention « Aujourd'hui » et le dernier vendredi du mois est signalé tout seul. Choisissez chaque semaine la famille de nettoyage parmi les douze tribus d'Israël : elle disparaît le lundi suivant.
- **Fin d'année** (onglet Fin d'année) : un bouton habille toutes les scènes en bleu nuit et or, le même remet vos couleurs et vos textes d'avant. La scène Nouvel An suit l'horloge de l'ordinateur ; « Lancer … maintenant » prend le relais si le pasteur annonce la nouvelle année à un autre moment.
- **Musique du décompte** (onglet Fin d'année) : 20 s avant minuit, OBS passe seul sur Nouvel An et la musique part ; son moment fort tombe à minuit. Tout se règle : secondes, volume, morceau. Pour un autre morceau, placez un MP3 ou un WAV dans `musique` et indiquez à quelle seconde arrive son moment fort. `decompte-cemg.mp3` est une création originale, sans droits à payer.
- **Écran Fin** (onglet Écrans) : deux QR codes WhatsApp et le prochain culte. Le numéro, les titres et les messages se modifient dans la régie. Après un changement de numéro, scannez les deux codes avant le culte.
- **Rejouer l'entrée des éléments** (onglet Habillage) relance l'animation du logo, du programme et du bandeau.
- **Programmation** (onglet Habillage, sous Logo, Direct, Programme et Bandeau défilant) : pour chaque élément, choisissez
  - le **style d'affichage** : volet de couleur, fondu, glissement, zoom ou sans animation ;
  - le **délai** avant la première apparition, compté depuis l'entrée de l'habillage ;
  - la **cadence** : toujours affiché, en boucle (par exemple 30 s affiché, 60 s masqué) ou une seule fois.

  Un changement s'applique tout de suite, sans attendre le délai. Pour tester le délai, cliquez sur « Rejouer l'entrée des éléments ».
- **Polices** (onglet Réglages) : choisissez une police pour les titres, les textes et le verset. « Autre police installée… » accepte le nom de toute police présente sur l'ordinateur. Le logo et le compte à rebours gardent celles de la charte.

## Diffuser en direct

Onglet **Direct** de la régie.

1. Une seule fois, dans OBS : Outils > Paramètres du serveur WebSocket, cochez « Activer le serveur WebSocket » et copiez le mot de passe dans la régie, puis **Relier OBS**.
2. Dans **Réseaux**, collez la clé de diffusion de YouTube, Facebook, TikTok, Instagram ou d'une autre plateforme. TikTok et Instagram donnent une nouvelle clé à chaque direct.
3. Choisissez le réseau, puis cliquez deux fois sur **Lancer le direct**.

- **Basculer** : pendant un direct, choisissez un autre réseau puis « Basculer ». Le premier direct est coupé avant que le second démarre.
- **Plusieurs réseaux en même temps** : le réseau choisi dans la régie est le direct principal, les autres passent par le module Multiple RTMP d'OBS.
  1. Dans OBS, menu Docks, ouvrez le dock Multiple RTMP et ajoutez une fois les autres réseaux avec leur adresse et leur clé. N'y remettez pas le réseau principal.
  2. Dans la régie, activez « Diffuser aussi sur les réseaux du module Multiple RTMP ». Le même bouton lance ou arrête alors tous les directs.
  3. Votre connexion doit envoyer un flux par réseau : trois directs à 4,5 Mbit/s demandent environ 15 Mbit/s en envoi, avec une marge.
- **Réglage d'OBS** remet la destination qui était réglée dans OBS avant la régie.
- Le titre et la description du direct se règlent sur le site de chaque réseau.
- Les clés et le mot de passe sont enregistrés en clair dans le navigateur d'OBS, sur cet ordinateur, jamais dans ce dossier.

## Versions de la Bible

| Français | Anglais |
|---|---|
| Louis Segond 1910 | King James Version |
| Sainte Bible libre (français courant) | Berean Standard Bible (anglais courant) |
| Darby | World English Bible |
| Ostervald | American Standard Version |
| Martin 1744 | |

Ces textes sont libres de droits (sources : eBible.org et getbible.net). Segond 21, NIV ou ESV sont protégées et ne sont pas fournies : collez le texte à la main et écrivez le nom de la version.

**Bible du Semeur** : le texte appartient à Biblica, il n'est donc pas dans le dossier. Deux façons de l'utiliser :

- *En ligne* : créez un compte sur platform.youversion.com, enregistrez une application, acceptez la licence de la Bible du Semeur si elle vous est proposée, puis collez l'« App Key » dans Régie > Réglages. Il faut Internet pendant le culte.
- *À la main* : choisissez « Bible du Semeur », tapez la référence, collez le texte. Un verset collé puis ajouté aux versets préparés reste disponible sans Internet.

La numérotation des Psaumes change selon les versions : la régie la décale et le signale.

## En cas de problème

- **« OBS non relié »** : la régie doit être ouverte dans OBS, pas dans Chrome, et la collection CEMG doit être active.
- **« Sans droit de changer de scène »** : dans les propriétés d'une source « Page … », mettez les autorisations de la page sur « Accès avancé à OBS ».
- **Pas d'image, ou le logo d'OBS à la place de la caméra** : ouvrez les propriétés de la source caméra et choisissez votre appareil, pas « OBS Virtual Camera » (OBS se filmerait lui-même).
- **Page figée** : clic droit sur la source, Propriétés, « Actualiser le cache de la page actuelle ».
- Dans les sources « Page … », ne cochez pas « Fichier local » ni « Désactiver la source quand elle n'est pas visible » : la régie perdrait la liaison.

L'ancienne version est dans `archive-v1`.
