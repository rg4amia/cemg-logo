<x-mail::message>
# Commande enregistrée

Bonjour {{ $commande->nom }}, votre commande **{{ $commande->reference }}** ({{ $commande->offre->libelle() }}) est enregistrée pour un montant de **{{ number_format($commande->montant, 0, ',', ' ') }} F CFA**.

@if ($commande->moyen === \App\Enums\MoyenPaiement::Transfert)
1. Envoyez le montant au **{{ config('regie.numero') }}** ({{ config('regie.moyens_transfert') }}).
2. Faites une capture d'écran du reçu.
3. Déposez-la sur la page de votre commande.
@else
Appelez le **{{ config('regie.numero') }}** pour convenir de la remise des espèces. Vos fichiers vous seront envoyés dès l'encaissement.
@endif

<x-mail::button :url="route('commandes.show', $commande)">
Suivre ma commande
</x-mail::button>
</x-mail::message>
