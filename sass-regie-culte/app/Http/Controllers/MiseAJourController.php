<?php

namespace App\Http\Controllers;

use App\Models\Abonne;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Mêmes adresses et mêmes réponses que l'ancien serveur/api.php :
 * les scripts de mise à jour déjà livrés aux églises continuent de fonctionner.
 */
class MiseAJourController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $action = (string) $request->query('action');

        if ($action === 'version') {
            return response()->json(['version' => config('regie.version'), 'nouveautes' => config('regie.nouveautes')])
                ->header('Access-Control-Allow-Origin', '*');
        }

        abort_unless($request->isMethod('post') && in_array($action, ['verifier', 'telecharger'], true), 404);

        $abonne = Abonne::parCode((string) $request->input('code'));
        $refus = $abonne
            ? $abonne->refus()
            : 'Code inconnu. Vérifiez les lettres et les chiffres.';

        if ($refus !== null) {
            $refus .= ' Contact : '.config('regie.numero').'.';
        }

        if ($action === 'telecharger') {
            if ($refus !== null || ! is_file(config('regie.zip'))) {
                return $this->texte($refus ?? 'Fichier indisponible.', 403);
            }

            return response()->download(config('regie.zip'), null, ['Content-Type' => 'application/zip']);
        }

        if ($refus !== null) {
            return $this->texte("REFUS\n$refus\n");
        }

        $installee = substr((string) $request->input('version'), 0, 20);
        $abonne->update(['version_installee' => $installee, 'vu_le' => now()]);

        if (! is_file(config('regie.zip')) || version_compare($installee, config('regie.version'), '>=')) {
            return $this->texte("A_JOUR\nVous avez déjà la dernière version. Abonnement valable jusqu’au ".$abonne->fin->format('d/m/Y').".\n");
        }

        return $this->texte("NOUVELLE\n".config('regie.version')."\n".hash_file('sha256', config('regie.zip'))."\n");
    }

    private function texte(string $contenu, int $statut = 200): Response
    {
        return response($contenu, $statut, ['Content-Type' => 'text/plain; charset=utf-8', 'Cache-Control' => 'no-store']);
    }
}
