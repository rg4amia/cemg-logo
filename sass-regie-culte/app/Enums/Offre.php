<?php

namespace App\Enums;

enum Offre: string
{
    case Licence = 'licence';
    case Pack = 'pack';
    case Abonnement = 'abonnement';

    /** Prix en francs CFA. */
    public function prix(): int
    {
        return match ($this) {
            self::Licence => 5000,
            self::Pack => 6000,
            self::Abonnement => 1000,
        };
    }

    public function libelle(): string
    {
        return match ($this) {
            self::Licence => 'Licence Régie Culte',
            self::Pack => 'Licence + 1 mois de mises à jour',
            self::Abonnement => 'Abonnement 1 mois (déjà client)',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::Licence => 'Le logiciel complet, payé une seule fois.',
            self::Pack => 'Le logiciel et les nouveautés pendant 30 jours.',
            self::Abonnement => '30 jours de mises à jour pour une église équipée.',
        };
    }

    public function donneLeLogiciel(): bool
    {
        return $this !== self::Abonnement;
    }

    public function donneUnAbonnement(): bool
    {
        return $this !== self::Licence;
    }

    /** @return list<array{valeur: string, libelle: string, description: string, prix: int}> */
    public static function catalogue(): array
    {
        return array_map(fn (self $offre): array => [
            'valeur' => $offre->value,
            'libelle' => $offre->libelle(),
            'description' => $offre->description(),
            'prix' => $offre->prix(),
        ], self::cases());
    }
}
