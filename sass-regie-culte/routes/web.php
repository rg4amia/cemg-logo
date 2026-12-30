<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\CommandeController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PaystackController;
use Illuminate\Support\Facades\Route;

Route::get('/', [CommandeController::class, 'accueil'])->name('home');

Route::get('commander', [CommandeController::class, 'create'])->name('commandes.create');
Route::post('commander', [CommandeController::class, 'store'])->middleware('throttle:10,10')->name('commandes.store');
Route::get('commandes/{commande}', [CommandeController::class, 'show'])->name('commandes.show');
Route::post('commandes/{commande}/preuve', [CommandeController::class, 'preuve'])->middleware('throttle:5,10')->name('commandes.preuve');
Route::post('commandes/{commande}/payer', [CommandeController::class, 'payer'])->middleware('throttle:10,10')->name('commandes.payer');
Route::get('commandes/{commande}/telecharger', [CommandeController::class, 'telecharger'])->middleware('throttle:20,10')->name('commandes.telecharger');
Route::get('paiement/retour', [PaystackController::class, 'retour'])->name('paystack.retour');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::middleware('can:gerer commandes')->controller(Admin\CommandeController::class)->group(function () {
            Route::get('commandes', 'index')->name('commandes.index');
            Route::get('commandes/{commande}', 'show')->name('commandes.show');
            Route::get('commandes/{commande}/preuve', 'preuve')->name('commandes.preuve');
            Route::post('commandes/{commande}/valider', 'valider')->name('commandes.valider');
            Route::post('commandes/{commande}/rejeter', 'rejeter')->name('commandes.rejeter');
            Route::post('commandes/{commande}/renvoyer', 'renvoyer')->name('commandes.renvoyer');
        });

        Route::middleware('can:gerer abonnes')->controller(Admin\AbonneController::class)->group(function () {
            Route::get('abonnes', 'index')->name('abonnes.index');
            Route::post('abonnes/{abonne}/basculer', 'basculer')->name('abonnes.basculer');
        });
    });
});

require __DIR__.'/settings.php';
