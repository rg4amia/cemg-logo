<?php

namespace App\Services;

use App\Enums\StatutCommande;
use App\Models\Commande;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class Paystack
{
    public function __construct(private Livraison $livraison) {}

    public function estConfigure(): bool
    {
        return filled(config('services.paystack.secret'));
    }

    /** Retourne l'adresse de la page de paiement. */
    public function initialiser(Commande $commande): string
    {
        $reponse = $this->http()->post('/transaction/initialize', [
            'email' => $commande->email,
            // Paystack attend le montant multiplié par 100, y compris en francs CFA.
            'amount' => $commande->montant * 100,
            'currency' => 'XOF',
            'reference' => $commande->reference,
            'channels' => ['mobile_money'],
            'callback_url' => route('paystack.retour'),
        ])->throw();

        return $reponse->json('data.authorization_url')
            ?? throw new RuntimeException('Paystack : adresse de paiement absente.');
    }

    /** Interroge Paystack et livre seulement si le montant et la devise correspondent. */
    public function confirmer(Commande $commande): bool
    {
        if ($commande->statut === StatutCommande::Payee) {
            $this->livraison->livrer($commande);

            return true;
        }

        $donnees = $this->http()->get('/transaction/verify/'.rawurlencode($commande->reference))->throw()->json('data');

        if (($donnees['status'] ?? null) !== 'success'
            || (int) ($donnees['amount'] ?? 0) !== $commande->montant * 100
            || ($donnees['currency'] ?? null) !== 'XOF'
            || $commande->statut === StatutCommande::Rejetee) {
            return false;
        }

        $commande->update(['statut' => StatutCommande::Payee, 'payee_le' => now()]);
        $this->livraison->livrer($commande);

        return true;
    }

    public function signatureValide(string $corps, ?string $signature): bool
    {
        return $this->estConfigure()
            && hash_equals(hash_hmac('sha512', $corps, config('services.paystack.secret')), (string) $signature);
    }

    private function http(): PendingRequest
    {
        return Http::baseUrl('https://api.paystack.co')
            ->withToken(config('services.paystack.secret'))
            ->acceptJson()
            ->timeout(20);
    }
}
