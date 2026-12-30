<?php

namespace App\Models;

use Database\Factories\AbonneFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $code
 * @property string $eglise
 * @property string $email
 * @property string $telephone
 * @property Carbon $fin
 * @property bool $actif
 * @property string|null $version_installee
 * @property Carbon|null $vu_le
 */
#[Fillable(['code', 'eglise', 'email', 'telephone', 'fin', 'actif', 'version_installee', 'vu_le'])]
class Abonne extends Model
{
    /** @use HasFactory<AbonneFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['fin' => 'date', 'actif' => 'boolean', 'vu_le' => 'datetime'];
    }

    /** Sans lettres ni chiffres qui se confondent (I, L, O, 0, 1). */
    public static function nouveauCode(): string
    {
        $alphabet = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';

        do {
            $code = '';
            for ($i = 0; $i < 12; $i++) {
                $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
        } while (self::where('code', $code)->exists());

        return $code;
    }

    /** Le code se recopie avec ou sans espaces et tirets. */
    public static function parCode(string $code): ?self
    {
        return self::where('code', preg_replace('/[^A-Z0-9]/', '', strtoupper($code)))->first();
    }

    public function codeLisible(): string
    {
        return implode('-', str_split($this->code, 4));
    }

    /** Null si l'abonnement est valable, sinon la raison à afficher. */
    public function refus(): ?string
    {
        if (! $this->actif) {
            return 'Cet abonnement est suspendu.';
        }

        if ($this->fin->lt(today())) {
            return 'Votre abonnement a pris fin le '.$this->fin->format('d/m/Y').'. Votre version continue de marcher ; réabonnez-vous pour recevoir les nouveautés.';
        }

        return null;
    }
}
