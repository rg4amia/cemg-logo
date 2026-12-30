<?php

namespace App\Models;

use App\Enums\MoyenPaiement;
use App\Enums\Offre;
use App\Enums\StatutCommande;
use Database\Factories\CommandeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasVersion4Uuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property string $id
 * @property string $reference
 * @property Offre $offre
 * @property int $montant
 * @property MoyenPaiement $moyen
 * @property StatutCommande $statut
 * @property string $nom
 * @property string $eglise
 * @property string $email
 * @property string $telephone
 * @property string|null $preuve
 * @property string|null $preuve_empreinte
 * @property int|null $abonne_id
 * @property Carbon|null $payee_le
 * @property Carbon|null $livree_le
 * @property Carbon|null $mail_envoye_le
 * @property Carbon $created_at
 * @property-read Abonne|null $abonne
 */
#[Fillable(['reference', 'offre', 'montant', 'moyen', 'statut', 'nom', 'eglise', 'email', 'telephone', 'preuve', 'preuve_empreinte', 'abonne_id', 'validee_par', 'payee_le', 'livree_le', 'mail_envoye_le'])]
class Commande extends Model
{
    /** @use HasFactory<CommandeFactory> */
    use HasFactory, HasVersion4Uuids;

    protected function casts(): array
    {
        return [
            'offre' => Offre::class,
            'moyen' => MoyenPaiement::class,
            'statut' => StatutCommande::class,
            'montant' => 'integer',
            'payee_le' => 'datetime',
            'livree_le' => 'datetime',
            'mail_envoye_le' => 'datetime',
        ];
    }

    /** @return BelongsTo<Abonne, $this> */
    public function abonne(): BelongsTo
    {
        return $this->belongsTo(Abonne::class);
    }

    public static function nouvelleReference(): string
    {
        return 'RC-'.Str::upper(Str::random(10));
    }

    public function peutTelecharger(): bool
    {
        return $this->livree_le !== null && $this->offre->donneLeLogiciel();
    }

    /** @return array<string, mixed> */
    public function resume(): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'offre' => $this->offre->libelle(),
            'montant' => $this->montant,
            'moyen' => $this->moyen->value,
            'moyen_libelle' => $this->moyen->libelle(),
            'statut' => $this->statut->value,
            'statut_libelle' => $this->statut->libelle(),
            'nom' => $this->nom,
            'eglise' => $this->eglise,
            'email' => $this->email,
            'telephone' => $this->telephone,
            'preuve' => $this->preuve !== null,
            'livree' => $this->livree_le !== null,
            'mail_envoye' => $this->mail_envoye_le !== null,
            'telechargeable' => $this->peutTelecharger(),
            'code' => $this->livree_le ? $this->abonne?->codeLisible() : null,
            'date' => $this->created_at->format('d/m/Y H:i'),
        ];
    }
}
