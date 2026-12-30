<?php

namespace App\Services;

use App\Enums\MoyenPaiement;
use App\Enums\Offre;
use App\Enums\StatutCommande;
use App\Mail\AlerteVendeur;
use App\Mail\CommandeRecue;
use App\Models\Commande;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Throwable;

class Commandes
{
    public function __construct(private Livraison $livraison) {}

    /** @param array{offre: string, moyen: string, nom: string, eglise: string, email: string, telephone: string} $donnees */
    public function creer(array $donnees): Commande
    {
        $offre = Offre::from($donnees['offre']);

        $commande = Commande::create([
            ...$donnees,
            'email' => strtolower($donnees['email']),
            'reference' => Commande::nouvelleReference(),
            'montant' => $offre->prix(),
            'statut' => StatutCommande::EnAttente,
        ]);

        if ($commande->moyen !== MoyenPaiement::Paystack) {
            $this->tenter(fn () => Mail::to($commande->email)->send(new CommandeRecue($commande)));
        }

        if ($commande->moyen === MoyenPaiement::Especes) {
            $this->alerter($commande);
        }

        return $commande;
    }

    public function recevoirPreuve(Commande $commande, UploadedFile $fichier): void
    {
        $empreinte = hash_file('sha256', $fichier->getRealPath());

        // Une capture déjà utilisée pour une autre commande n'est jamais livrée seule.
        $dejaVue = Commande::where('preuve_empreinte', $empreinte)->whereKeyNot($commande->id)->exists();

        if ($commande->preuve) {
            Storage::disk('local')->delete($commande->preuve);
        }

        $commande->update([
            'preuve' => $fichier->store('preuves', 'local'),
            'preuve_empreinte' => $empreinte,
            'statut' => StatutCommande::PreuveRecue,
        ]);

        if (config('regie.livraison_auto') && ! $dejaVue) {
            $this->livraison->livrer($commande);
        }

        $this->alerter($commande);
    }

    private function alerter(Commande $commande): void
    {
        $vendeurs = User::whereHas('roles', fn ($q) => $q->where('name', 'admin'))->pluck('email');

        if ($vendeurs->isNotEmpty()) {
            $this->tenter(fn () => Mail::to($vendeurs->all())->send(new AlerteVendeur($commande)));
        }
    }

    private function tenter(callable $envoi): void
    {
        try {
            $envoi();
        } catch (Throwable $e) {
            report($e);
        }
    }
}
