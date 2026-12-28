/* =====================================================================
   TOUT LE CONTENU DU SITE SE MODIFIE ICI.
   Un champ laisse vide ('') n'affiche jamais « à préciser » : le site
   propose a la place une action utile (demander l'horaire, appeler...).
   Les lignes marquees  >>> A FOURNIR  attendent une information du Centre.
   ===================================================================== */

export const centre = {
  nom: 'Centre d’Évangélisation La Moisson Glorieuse',
  ville: 'Bonoua, Côte d’Ivoire',
  adresse: 'Bonoua Barrage, tout droit après Lantene',
  telephone: '+225 01 41 57 31 76',
  whatsapp: '2250141573176',      // >>> A CONFIRMER : ce numero est-il bien sur WhatsApp ?
  carte: 'Bonoua, Côte d’Ivoire', // >>> A FOURNIR : position exacte, par exemple '5.2712,-3.5953'
  carteExacte: false,             // mettre true quand la position exacte est renseignee
  reseaux: {
    facebook: '',                 // >>> A FOURNIR : adresse de la page Facebook
    youtube: '',                  // >>> A FOURNIR : adresse de la chaine YouTube
  },
}

export const direct = {
  enCours: false,                 // true pendant le culte : affiche « En direct »
  video: '',                      // >>> A FOURNIR : identifiant de la video YouTube (apres « v= »)
  chaine: '',                     // ou identifiant de la chaine (commence par « UC ») : le direct s'affiche tout seul
  quand: '',                      // >>> A FOURNIR : 'Dimanche à 9 h'
  type: 'Culte',
  titre: 'La moisson est grande',
  orateur: 'Papa Kouassi',
  verset: 'La moisson est grande, mais il y a peu d’ouvriers.',
  reference: 'Matthieu 9:37',
}

/* quand : 'Dimanche, 9 h à 12 h'  >>> A FOURNIR pour chaque programme */
export const programmes = [
  { id: 'culte', type: 'Culte', filtre: 'Culte', titre: 'Culte de louange et de prédication', court: 'Louange, prière et prédication', note: 'Ouvert à tous, diffusé en direct', quand: '',
    details: 'Nous chantons, nous prions, puis nous écoutons un message tiré de la Bible. Vous venez pour la première fois ? Entrez, installez-vous, et faites-vous connaître à la fin si vous le souhaitez.' },
  { id: 'seminaire', type: 'Séminaire', filtre: 'Séminaire', titre: 'Séminaire avec un orateur invité', court: 'Thème et orateur invité', note: 'Sur inscription', quand: '',
    details: 'Un thème, un orateur invité et du temps pour l’étudier à fond. Prenez votre Bible et de quoi écrire. L’inscription nous aide à prévoir les places.', inscription: true },
  { id: 'veillee', type: 'Veillée', filtre: 'Veillée de prière', titre: 'Nuit de prière', court: 'Nuit de prière', note: 'Au Centre', quand: '',
    details: 'Une nuit mise à part pour louer Dieu, intercéder et lui confier les besoins de chacun. Vous pouvez nous envoyer votre sujet de prière à l’avance.' },
  { id: 'evangelisation', type: 'Évangélisation', filtre: 'Évangélisation', titre: 'Sortie Gaou de Jésus', court: 'Sortie Gaou de Jésus', note: 'Dans les rues de Bonoua', quand: '',
    details: 'Nous allons à la rencontre des habitants de Bonoua pour parler de Jésus. L’équipe vous prépare avant le départ : aucune expérience n’est demandée.' },
  { id: 'etude', type: 'Étude biblique', filtre: 'Étude biblique', titre: 'Lire et comprendre la Parole ensemble', court: 'Lire et comprendre la Parole ensemble', note: 'Apportez votre Bible', quand: '',
    details: 'Nous lisons un passage, nous posons nos questions et nous cherchons ensemble comment le vivre. Débutants bienvenus.' },
]

export const seminaire = {
  theme: '',                      // >>> A FOURNIR
  orateur: '',                    // >>> A FOURNIR
  dates: '',                      // >>> A FOURNIR
  lieu: 'Bonoua Barrage',
  participation: '',              // >>> A FOURNIR : 'Gratuit' ou le montant
}

export const fondateur = {
  nom: 'Papa Kouassi',
  titre: 'Président fondateur',
  photo: '',                      // >>> A FOURNIR : deposer la photo dans public/photos puis '/photos/papa-kouassi.jpg'
  /* Texte d'attente : uniquement ce qui figure deja dans les documents du Centre.
     >>> A FOURNIR : parcours, appel, annee de fondation, famille (80 a 120 mots) */
  biographie: [
    'Papa Kouassi est le président fondateur du Centre d’Évangélisation La Moisson Glorieuse, à Bonoua.',
    'Le verset de Matthieu 28:19 accompagne le Centre depuis son premier logo. Il en donne le programme : aller, faire des disciples, baptiser.',
  ],
}

export const mission = 'Annoncer l’Évangile, former des disciples et baptiser les croyants.'

export const logo = [
  ['Le globe', 'Le monde entier, champ de la mission.'],
  ['Les épis', 'La moisson : des vies à rassembler.'],
  ['Le livre', 'La Bible, Parole de Dieu, qui porte tout le reste.'],
  ['La croix', 'Jésus-Christ, au centre et au-dessus de tout.'],
]

/* photo : '/photos/louange.jpg'  >>> A FOURNIR (photos du Centre, avec l'accord des personnes) */
export const galerie = [
  { titre: 'La louange', photo: '' },
  { titre: 'Le baptême', photo: '' },
  { titre: 'L’évangélisation', photo: '' },
]

/* Chaque carte est un court texte a mediter (Bible Louis Segond 1910).
   Pour en faire une predication filmee, remplir : orateur, date, duree, video (identifiant YouTube). */
export const predications = [
  { reference: 'Jean 3:16', titre: 'Aimés jusqu’au bout', orateur: '', date: '', duree: '', video: '',
    verset: 'Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu’il ait la vie éternelle.',
    texte: 'Dieu n’a pas attendu que nous soyons meilleurs pour nous aimer. Il a donné, et il a donné ce qu’il avait de plus cher. « Quiconque » ne laisse personne dehors : ce mot vous attend aussi.' },
  { reference: 'Actes 4:12', titre: 'Un seul nom', orateur: '', date: '', duree: '', video: '',
    verset: 'Il n’y a de salut en aucun autre ; car il n’y a sous le ciel aucun autre nom qui ait été donné parmi les hommes, par lequel nous devions être sauvés.',
    texte: 'Pierre parle devant ceux qui peuvent le condamner, et il ne change pas son message. Lui seul sauve : c’est le cœur de la campagne Gaou de Jésus.' },
  { reference: 'Matthieu 28:19', titre: 'Allez', orateur: '', date: '', duree: '', video: '',
    verset: 'Allez, faites de toutes les nations des disciples, les baptisant au nom du Père, du Fils et du Saint-Esprit.',
    texte: 'Jésus ne dit pas « attendez », il dit « allez ». Toutes les nations, cela commence par la rue d’à côté. Et le verset suivant ajoute sa promesse : « je suis avec vous tous les jours ».' },
  { reference: 'Psaume 91:2', titre: 'Mon refuge', orateur: '', date: '', duree: '', video: '',
    verset: 'Je dis à l’Éternel : Mon refuge et ma forteresse, Mon Dieu en qui je me confie !',
    texte: 'Un refuge ne sert que si l’on y entre. Le psalmiste le dit à voix haute, à Dieu lui-même. Quelle inquiétude pouvez-vous lui dire aujourd’hui ?' },
  { reference: '1 Corinthiens 4:10', titre: 'Fous à cause de Christ', orateur: '', date: '', duree: '', video: '',
    verset: 'Nous sommes fous à cause de Christ ; mais vous, vous êtes sages en Christ ; nous sommes faibles, mais vous êtes forts. Vous êtes honorés, et nous sommes méprisés !',
    texte: 'Paul préfère passer pour un fou plutôt que de taire Jésus. Le regard des autres pèse lourd, mais il ne décide pas de ce qui est vrai.' },
  { reference: 'Matthieu 9:37', titre: 'La moisson est grande', orateur: '', date: '', duree: '', video: '',
    verset: 'Alors il dit à ses disciples : La moisson est grande, mais il y a peu d’ouvriers.',
    texte: 'Jésus voit des foules et il est ému. Le problème n’est pas la moisson, elle est prête. Il manque des mains. Et si les vôtres étaient attendues ?' },
  { reference: 'Ézéchiel 36:26', titre: 'Un cœur nouveau', orateur: '', date: '', duree: '', video: '',
    verset: 'Je vous donnerai un cœur nouveau, et je mettrai en vous un esprit nouveau ; j’ôterai de votre corps le cœur de pierre, et je vous donnerai un cœur de chair.',
    texte: 'Dieu ne demande pas de réparer le vieux cœur, il en donne un neuf. C’est la scène dessinée sur le t-shirt de la campagne.' },
  { reference: 'Éphésiens 2:8', titre: 'Un cadeau, pas un salaire', orateur: '', date: '', duree: '', video: '',
    verset: 'Car c’est par la grâce que vous êtes sauvés, par le moyen de la foi. Et cela ne vient pas de vous, c’est le don de Dieu.',
    texte: 'Un salaire se gagne, un cadeau se reçoit. La grâce appartient à la deuxième catégorie : on tend les mains, et on dit merci.' },
  { reference: 'Romains 10:9', titre: 'De la bouche et du cœur', orateur: '', date: '', duree: '', video: '',
    verset: 'Si tu confesses de ta bouche le Seigneur Jésus, et si tu crois dans ton cœur que Dieu l’a ressuscité des morts, tu seras sauvé.',
    texte: 'Croire se vit au-dedans et se dit au-dehors. Si vous voulez faire ce pas, écrivez-nous : nous prierons avec vous.' },
]

export const tshirt = {
  prix: '',                       // >>> A FOURNIR : '5 000 F CFA'
  tailles: ['S', 'M', 'L', 'XL', 'XXL'],
}
