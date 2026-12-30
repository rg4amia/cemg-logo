<?php

namespace App\Enums;

enum MoyenPaiement: string
{
    case Paystack = 'paystack';
    case Transfert = 'transfert';
    case Especes = 'especes';

    public function libelle(): string
    {
        return match ($this) {
            self::Paystack => 'Mobile money en ligne (Paystack)',
            self::Transfert => 'Transfert direct + capture',
            self::Especes => 'Espèces',
        };
    }
}
