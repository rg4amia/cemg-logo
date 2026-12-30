<?php

namespace App\Http\Requests;

use App\Enums\MoyenPaiement;
use App\Enums\Offre;
use App\Services\Paystack;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCommandeRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'offre' => ['required', Rule::enum(Offre::class)],
            'moyen' => ['required', Rule::enum(MoyenPaiement::class), function (string $attribut, mixed $valeur, callable $echec): void {
                if ($valeur === MoyenPaiement::Paystack->value && ! app(Paystack::class)->estConfigure()) {
                    $echec('Le paiement en ligne n’est pas encore ouvert. Choisissez le transfert ou les espèces.');
                }
            }],
            'nom' => ['required', 'string', 'max:100'],
            'eglise' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:190'],
            'telephone' => ['required', 'string', 'regex:/^\+?[0-9 ]{8,20}$/'],
        ];
    }
}
