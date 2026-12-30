<?php

namespace App\Services;

use App\Enums\StatutCommande;
use App\Mail\CommandeLivree;
use App\Models\Abonne;
use App\Models\Commande;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Throwable;

class Livraison
{
    /** Ouvre les droits d'une commande une seule fois, puis envoie le mail. */
    public function livrer(Commande $commande): void
    {
        $nouvelle = DB::transaction(function () use ($commande): bool {
            $verrou = Commande::lockForUpdate()->findOrFail($commande->id);

            if ($verrou->livree_le !== null) {
                return false;
            }

            if ($verrou->offre->donneUnAbonnement()) {
                $verrou->abonne_id = $this->prolonger($verrou)->id;
            }

            $verrou->livree_le = now();
            $verrou->save();

            return true;
        });

        $commande->refresh();

        if ($nouvelle) {
            $this->envoyer($commande);
        }
    }

    /** Une panne du serveur de mail ne doit pas perdre la commande : l'admin peut renvoyer. */
    public function envoyer(Commande $commande): bool
    {
        try {
            Mail::to($commande->email)->send(new CommandeLivree($commande));
        } catch (Throwable $e) {
            report($e);

            return false;
        }

        $commande->update(['mail_envoye_le' => now()]);

        return true;
    }

    /** Rejette la commande et reprend ce qui avait été ouvert. */
    public function rejeter(Commande $commande): void
    {
        DB::transaction(function () use ($commande): void {
            $verrou = Commande::lockForUpdate()->findOrFail($commande->id);

            if ($verrou->livree_le !== null && $verrou->offre->donneUnAbonnement() && $verrou->abonne) {
                $verrou->abonne->update(['fin' => $verrou->abonne->fin->subDays(config('regie.jours_par_paiement'))]);
            }

            $verrou->update(['statut' => StatutCommande::Rejetee, 'livree_le' => null, 'payee_le' => null]);
        });

        $commande->refresh();
    }

    private function prolonger(Commande $commande): Abonne
    {
        $abonne = Abonne::lockForUpdate()->firstWhere('email', $commande->email)
            ?? new Abonne(['code' => Abonne::nouveauCode(), 'email' => $commande->email, 'fin' => today()]);

        $depart = $abonne->fin->max(today());

        $abonne->fill([
            'eglise' => $commande->eglise,
            'telephone' => $commande->telephone,
            'fin' => $depart->copy()->addDays(config('regie.jours_par_paiement')),
        ])->save();

        return $abonne;
    }
}
