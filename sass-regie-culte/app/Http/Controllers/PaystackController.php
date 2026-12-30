<?php

namespace App\Http\Controllers;

use App\Models\Commande;
use App\Services\Paystack;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Throwable;

class PaystackController extends Controller
{
    public function retour(Request $request, Paystack $paystack): RedirectResponse
    {
        $commande = Commande::where('reference', (string) $request->query('reference'))->firstOrFail();

        try {
            $paystack->confirmer($commande);
        } catch (Throwable $e) {
            // Le webhook reprendra la confirmation.
            report($e);
        }

        return to_route('commandes.show', $commande);
    }

    public function webhook(Request $request, Paystack $paystack): Response
    {
        abort_unless($paystack->signatureValide($request->getContent(), $request->header('x-paystack-signature')), 401);

        if ($request->input('event') === 'charge.success') {
            $commande = Commande::where('reference', (string) $request->input('data.reference'))->first();

            if ($commande) {
                $paystack->confirmer($commande);
            }
        }

        return response()->noContent();
    }
}
