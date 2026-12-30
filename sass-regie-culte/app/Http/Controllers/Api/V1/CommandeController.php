<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\MoyenPaiement;
use App\Enums\Offre;
use App\Enums\StatutCommande;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommandeRequest;
use App\Models\Commande;
use App\Services\Commandes;
use App\Services\Livraison;
use App\Services\Paystack;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommandeController extends Controller
{
    public function offres(): JsonResponse
    {
        return response()->json(['data' => Offre::catalogue()]);
    }

    public function index(Request $request): JsonResponse
    {
        abort_unless($request->user()->hasVerifiedEmail(), 403, 'Adresse e-mail non vérifiée.');

        return response()->json(['data' => Commande::with('abonne')
            ->where('email', strtolower($request->user()->email))
            ->latest()
            ->get()
            ->map->resume()]);
    }

    public function store(StoreCommandeRequest $request, Commandes $commandes, Paystack $paystack): JsonResponse
    {
        $commande = $commandes->creer($request->validated());

        return response()->json([
            'data' => $commande->resume(),
            'suivi' => route('commandes.show', $commande),
            'paiement' => $commande->moyen === MoyenPaiement::Paystack ? $paystack->initialiser($commande) : null,
        ], 201);
    }

    public function valider(Request $request, Commande $commande, Livraison $livraison): JsonResponse
    {
        $commande->update(['statut' => StatutCommande::Payee, 'payee_le' => now(), 'validee_par' => $request->user()->id]);
        $livraison->livrer($commande);

        return response()->json(['data' => $commande->resume()]);
    }

    public function rejeter(Commande $commande, Livraison $livraison): JsonResponse
    {
        $livraison->rejeter($commande);

        return response()->json(['data' => $commande->resume()]);
    }
}
