<?php

return [
    'required' => 'Le champ :attribute est obligatoire.',
    'email' => 'Saisissez une adresse e-mail valide.',
    'string' => 'Le champ :attribute doit être un texte.',
    'regex' => 'Le format du champ :attribute est invalide.',
    'enum' => 'Ce choix n’est pas valide.',
    'image' => 'Le fichier doit être une image.',
    'mimes' => 'Formats acceptés : :values.',
    'uploaded' => 'Le fichier n’a pas pu être envoyé. Il est peut-être trop lourd.',
    'max' => [
        'string' => 'Le champ :attribute ne doit pas dépasser :max caractères.',
        'file' => 'Le fichier ne doit pas dépasser :max Ko.',
    ],
    'min' => ['string' => 'Le champ :attribute doit contenir au moins :min caractères.'],
    'confirmed' => 'La confirmation ne correspond pas.',
    'unique' => 'Cette valeur est déjà utilisée.',
    'attributes' => [
        'nom' => 'nom', 'eglise' => 'église', 'email' => 'adresse e-mail', 'telephone' => 'téléphone',
        'preuve' => 'capture', 'password' => 'mot de passe', 'name' => 'nom',
    ],
];
