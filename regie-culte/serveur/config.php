<?php
// Mot de passe de admin.php. Pour le creer : php -r "echo password_hash('VOTRE MOT DE PASSE', PASSWORD_DEFAULT);" puis collez le resultat ici.
return [
    'admin_hash' => '',
    'prix_abonnement' => 1000,      // francs CFA par paiement
    'jours_par_paiement' => 30,     // 1 000 F par mois
    'contact' => '+225 07 47 50 06 30',                // numero montre aux abonnes expires, avec l'indicatif
];
