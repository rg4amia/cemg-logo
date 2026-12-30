<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Abonne;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AbonneController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/abonnes', [
            'abonnes' => Abonne::orderBy('fin')->paginate(25)->through(fn (Abonne $a) => [
                'id' => $a->id,
                'code' => $a->codeLisible(),
                'eglise' => $a->eglise,
                'email' => $a->email,
                'telephone' => $a->telephone,
                'fin' => $a->fin->format('d/m/Y'),
                'expire' => $a->fin->lt(today()),
                'actif' => $a->actif,
                'version' => $a->version_installee,
            ]),
        ]);
    }

    public function basculer(Abonne $abonne): RedirectResponse
    {
        $abonne->update(['actif' => ! $abonne->actif]);

        return back();
    }
}
