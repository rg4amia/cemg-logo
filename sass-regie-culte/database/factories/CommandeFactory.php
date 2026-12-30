<?php

namespace Database\Factories;

use App\Enums\MoyenPaiement;
use App\Enums\Offre;
use App\Enums\StatutCommande;
use App\Models\Commande;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Commande> */
class CommandeFactory extends Factory
{
    public function definition(): array
    {
        return [
            'reference' => Commande::nouvelleReference(),
            'offre' => Offre::Licence,
            'montant' => Offre::Licence->prix(),
            'moyen' => MoyenPaiement::Transfert,
            'statut' => StatutCommande::EnAttente,
            'nom' => fake()->name(),
            'eglise' => 'Église '.fake()->city(),
            'email' => fake()->unique()->safeEmail(),
            'telephone' => '+225 07 00 00 00 00',
        ];
    }

    public function offre(Offre $offre): static
    {
        return $this->state(['offre' => $offre, 'montant' => $offre->prix()]);
    }
}
