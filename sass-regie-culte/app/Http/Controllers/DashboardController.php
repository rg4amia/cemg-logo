<?php

namespace App\Http\Controllers;

use App\Models\Commande;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return Inertia::render('dashboard', [
            'commandes' => Commande::with('abonne')
                ->where('email', strtolower($request->user()->email))
                ->latest()
                ->get()
                ->map->resume(),
        ]);
    }
}
