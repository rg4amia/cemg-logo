<?php

namespace App\Http\Controllers;

use App\Enums\MoyenPaiement;
use App\Enums\Offre;
use App\Enums\StatutCommande;
use App\Http\Requests\StoreCommandeRequest;
use App\Models\Commande;
use App\Services\Commandes;
use App\Services\Paystack;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response as HttpResponse;
use Throwable;

class CommandeController extends Controller
{
    public function accueil(): Response
    {
        return Inertia::render('welcome', ['offres' => Offre::catalogue()]);
    }

    public function create(Request $request, Paystack $paystack): Response
    {
        return Inertia::render('commander', [
            'offres' => Offre::catalogue(),
            'offreChoisie' => Offre::tryFrom((string) $request->query('offre'))?->value ?? Offre::Licence->value,
            'paystackOuvert' => $paystack->estConfigure(),
        ]);
    }

    public function store(StoreCommandeRequest $request, Commandes $commandes, Paystack $paystack): HttpResponse
    {
        $commande = $commandes->creer($request->validated());

        if ($commande->moyen === MoyenPaiement::Paystack) {
            return $this->versPaystack($commande, $paystack);
        }

        return to_route('commandes.show', $commande);
    }

    /** Relance un paiement en ligne abandonné. */
    public function payer(Commande $commande, Paystack $paystack): HttpResponse
    {
        abort_unless($commande->moyen === MoyenPaiement::Paystack && $commande->statut === StatutCommande::EnAttente && $paystack->estConfigure(), 403);

        // Une référence Paystack ne sert qu'une fois : on vérifie l'ancienne avant d'en créer une nouvelle.
        try {
            if ($paystack->confirmer($commande)) {
                return to_route('commandes.show', $commande);
            }
        } catch (Throwable $e) {
            report($e);
        }

        $commande->update(['reference' => Commande::nouvelleReference()]);

        return $this->versPaystack($commande, $paystack);
    }

    public function show(Commande $commande): Response
    {
        return Inertia::render('commande', ['commande' => $commande->resume()]);
    }

    public function preuve(Request $request, Commande $commande, Commandes $commandes): RedirectResponse
    {
        abort_unless($commande->moyen === MoyenPaiement::Transfert, 403);
        abort_unless(in_array($commande->statut, [StatutCommande::EnAttente, StatutCommande::PreuveRecue], true), 403);

        $request->validate(['preuve' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']]);

        $commandes->recevoirPreuve($commande, $request->file('preuve'));

        return to_route('commandes.show', $commande);
    }

    public function telecharger(Commande $commande): BinaryFileResponse
    {
        abort_unless($commande->peutTelecharger(), 403);
        abort_unless(is_file(config('regie.zip')), 404);

        return response()->download(config('regie.zip'), basename(config('regie.zip')));
    }

    private function versPaystack(Commande $commande, Paystack $paystack): HttpResponse
    {
        try {
            return Inertia::location($paystack->initialiser($commande));
        } catch (Throwable $e) {
            report($e);
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Paystack ne répond pas. Réessayez ou choisissez le transfert.']);

            return to_route('commandes.show', $commande);
        }
    }
}
