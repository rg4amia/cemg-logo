<?php

use App\Http\Controllers\MiseAJourController;
use App\Http\Controllers\PaystackController;
use Illuminate\Support\Facades\Route;

/* Appels de serveurs et de scripts : ni session ni jeton CSRF. */
Route::post('paystack/webhook', [PaystackController::class, 'webhook'])->name('paystack.webhook');
Route::match(['get', 'post'], 'api.php', MiseAJourController::class)->middleware('throttle:30,1')->name('mises-a-jour');
