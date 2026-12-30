<x-mail::message>
# {{ $commande->moyen->libelle() }} : à vérifier

**{{ $commande->reference }}**, {{ number_format($commande->montant, 0, ',', ' ') }} F CFA, {{ $commande->eglise }} ({{ $commande->nom }}, {{ $commande->telephone }}).

@if ($commande->moyen === \App\Enums\MoyenPaiement::Transfert)
@if ($commande->livree_le)
Les fichiers ont été envoyés automatiquement. **Vérifiez que l'argent est bien arrivé**, sinon rejetez la commande pour couper le téléchargement.
@else
Rien n'a été envoyé. Vérifiez la réception de l'argent puis validez.
@endif
@else
Validez la commande après avoir reçu les espèces.
@endif

<x-mail::button :url="route('admin.commandes.show', $commande)">
Ouvrir la commande
</x-mail::button>
</x-mail::message>
