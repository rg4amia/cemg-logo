# Architecture : style des versets dans la régie

**Pile** : celle du projet. HTML, CSS et JavaScript sans dépendance ni serveur, tout marche hors connexion dans OBS. Pas de base de données, de compte ni d'API : `schema.sql` et la table des routes ne s'appliquent pas.

## Données
Dans l'état partagé `cemg-obs-v1` (localStorage), clé `styleVerset` :

| Clé | Contenu |
|---|---|
| `bas`, `droite` | disposition de la position, et `style` : identifiant du style choisi |
| `perso[]` | styles créés ou importés : `id`, `nom`, fond, texte, référence |

Les champs, bornes et valeurs par défaut sont décrits une seule fois, dans `STYLE` et `DISPO` (`obs/assets/style-verset.js`). Une valeur vide laisse celle de la charte.

## Fichiers
| Fichier | Rôle |
|---|---|
| `obs/assets/style-verset.js` | modèle, styles fournis, validation, application à `#verset` |
| `obs/assets/regie-styles.js` | onglet « Style verset » |
| `obs/assets/habillage.js`, `habillage.css` | mesure du texte, rendu |

## Échanges
| Sens | Comment |
|---|---|
| régie vers scène | `BroadcastChannel`, comme le reste de l'état |
| fichier de style | `{app:'cemg-style-verset', format:1, style}` |
| aperçu | `scene-2…html?apercu&essai=bas` ou `droite` : verset toujours visible, sans toucher à l'antenne |

## Points délicats
- **Pendant le direct** : un changement de style s'applique sur place, sans rejouer l'entrée.
- **Fichiers importés** : chaque valeur est contrôlée avant d'entrer dans l'état ou dans une règle CSS.
- **Place** : localStorage est limité à environ 5 Mo. Les images sont réduites, et refusées si la place manque.
- **Droits** : une mention © ne peut pas être masquée.
- **Charte** : le style « Charte CEMG » n'écrit rien, donc l'affichage d'origine reste identique.
