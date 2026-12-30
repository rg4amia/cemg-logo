<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class TokenController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'appareil' => ['required', 'string', 'max:100'],
        ]);

        $user = User::firstWhere('email', strtolower($donnees['email']));

        // Un compte protégé par la double authentification ne passe pas par le seul mot de passe.
        if (! $user || ! Hash::check($donnees['password'], $user->password) || $user->two_factor_confirmed_at !== null) {
            throw ValidationException::withMessages(['email' => 'Identifiants refusés.']);
        }

        return response()->json(['token' => $user->createToken($donnees['appareil'], expiresAt: now()->addDays(30))->plainTextToken], 201);
    }

    public function destroy(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
