<?php

use App\Http\Controllers\Api\V1\CommandeController;
use App\Http\Controllers\Api\V1\TokenController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.')->group(function () {
    Route::get('offres', [CommandeController::class, 'offres'])->name('offres');
    Route::post('commandes', [CommandeController::class, 'store'])->middleware('throttle:10,10')->name('commandes.store');
    Route::post('tokens', [TokenController::class, 'store'])->middleware('throttle:6,1')->name('tokens.store');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('moi', fn (Request $request) => $request->user()->only('id', 'name', 'email'))->name('moi');
        Route::delete('tokens', [TokenController::class, 'destroy'])->name('tokens.destroy');
        Route::get('commandes', [CommandeController::class, 'index'])->name('commandes.index');

        Route::middleware('can:gerer commandes')->prefix('admin')->name('admin.')->group(function () {
            Route::post('commandes/{commande}/valider', [CommandeController::class, 'valider'])->name('commandes.valider');
            Route::post('commandes/{commande}/rejeter', [CommandeController::class, 'rejeter'])->name('commandes.rejeter');
        });
    });
});
