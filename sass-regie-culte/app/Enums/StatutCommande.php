<?php

namespace App\Enums;

enum StatutCommande: string
{
    case EnAttente = 'en_attente';
    case PreuveRecue = 'preuve_recue';
    case Payee = 'payee';
    case Rejetee = 'rejetee';

    public function libelle(): string
    {
        return match ($this) {
            self::EnAttente => 'En attente de paiement',
            self::PreuveRecue => 'Capture reçue, à vérifier',
            self::Payee => 'Payée',
            self::Rejetee => 'Rejetée',
        };
    }
}
