<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatutCommande;
use App\Http\Controllers\Controller;
use App\Models\Commande;
use App\Services\Livraison;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CommandeController extends Controller
{
    public function index(Request $request): Response
    {
        $statut = StatutCommande::tryFrom((string) $request->query('statut'));

        return Inertia::render('admin/commandes', [
            'commandes' => Commande::with('abonne')
                ->when($statut, fn ($q) => $q->where('statut', $statut))
                ->latest()
                ->paginate(25)
                ->withQueryString()
                ->through(fn (Commande $c) => $c->resume()),
            'statut' => $statut?->value,
            'totaux' => [
                'encaisse' => (int) Commande::where('statut', StatutCommande::Payee)->sum('montant'),
                'a_verifier' => Commande::where('statut', StatutCommande::PreuveRecue)->count(),
                'en_attente' => Commande::where('statut', StatutCommande::EnAttente)->count(),
            ],
        ]);
    }

    public function show(Commande $commande): Response
    {
        return Inertia::render('admin/commande', ['commande' => $commande->resume()]);
    }

    public function preuve(Commande $commande): StreamedResponse
    {
        abort_unless($commande->preuve && Storage::disk('local')->exists($commande->preuve), 404);

        return Storage::disk('local')->response($commande->preuve);
    }

    /** Confirme que l'argent est reçu (transfert vérifié ou espèces encaissées). */
    public function valider(Request $request, Commande $commande, Livraison $livraison): RedirectResponse
    {
        $commande->update(['statut' => StatutCommande::Payee, 'payee_le' => now(), 'validee_par' => $request->user()->id]);
        $livraison->livrer($commande);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Paiement validé.']);

        return back();
    }

    public function rejeter(Commande $commande, Livraison $livraison): RedirectResponse
    {
        $livraison->rejeter($commande);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Commande rejetée, accès coupé.']);

        return back();
    }

    public function renvoyer(Commande $commande, Livraison $livraison): RedirectResponse
    {
        abort_unless($commande->livree_le !== null, 403);

        Inertia::flash('toast', $livraison->envoyer($commande)
            ? ['type' => 'success', 'message' => 'Mail renvoyé.']
            : ['type' => 'error', 'message' => 'Le mail n’est pas parti. Vérifiez le serveur de mail.']);

        return back();
    }
}
