<x-mail::message>
# Merci {{ $commande->nom }} !

Commande **{{ $commande->reference }}** : {{ $commande->offre->libelle() }} pour {{ $commande->eglise }}.

@if ($commande->peutTelecharger())
<x-mail::button :url="route('commandes.telecharger', $commande)">
Télécharger Régie Culte (.zip)
</x-mail::button>

## Comment installer

1. Installez OBS (gratuit, sur **obsproject.com**), ouvrez-le une fois, puis quittez-le.
2. Décompressez le zip et mettez le dossier **Regie-Culte** à sa place définitive, par exemple dans Documents. Sur Windows : clic droit sur le zip, « Extraire tout ».
3. Double-cliquez sur **Installer sur Mac** ou **Installer sur Windows**. Vos autres scènes ne changent pas, et une copie de vos réglages OBS est faite avant.
4. Ouvrez OBS : menu **Collection de scènes > Régie Culte**, puis menu **Docks > Régie Culte**.
5. Si l’image de la caméra n’apparaît pas, double-cliquez sur la source **Caméra** et choisissez votre appareil.

**Le système bloque le fichier ?** Sur Mac : Réglages Système > Confidentialité et sécurité, puis « Ouvrir quand même ». Sur Windows : « Informations complémentaires », puis « Exécuter quand même ».

Le guide complet (**GUIDE.html**) est dans le dossier.
@endif

@if ($commande->abonne)
## Votre code d'abonné

<x-mail::panel>
**{{ $commande->abonne->codeLisible() }}** (valable jusqu’au {{ $commande->abonne->fin->format('d/m/Y') }})
</x-mail::panel>

Pour installer les nouveautés : quittez OBS, double-cliquez sur **Mettre à jour sur Mac** ou **Windows**, puis tapez ce code.
@endif

<x-mail::button :url="route('commandes.show', $commande)">
Voir ma commande
</x-mail::button>

Une question ? Appelez ou écrivez au {{ config('regie.numero') }}.
</x-mail::message>
