<?php

return [
    'numero' => env('REGIE_NUMERO', '+225 07 47 50 06 30'),
    'moyens_transfert' => env('REGIE_TRANSFERT_MOYENS', 'Wave ou Orange Money'),
    'livraison_auto' => (bool) env('REGIE_LIVRAISON_AUTO', true),

    'version' => env('REGIE_VERSION', '1.0'),
    'nouveautes' => env('REGIE_NOUVEAUTES', ''),
    'zip' => env('REGIE_ZIP') ?: storage_path('app/private/releases/Regie-Culte-'.env('REGIE_VERSION', '1.0').'.zip'),

    'jours_par_paiement' => 30,

    'admin' => [
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],
];
