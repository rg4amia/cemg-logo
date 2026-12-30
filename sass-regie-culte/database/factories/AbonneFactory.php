<?php

namespace Database\Factories;

use App\Models\Abonne;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Abonne> */
class AbonneFactory extends Factory
{
    public function definition(): array
    {
        return [
            'code' => Abonne::nouveauCode(),
            'eglise' => 'Église '.fake()->city(),
            'email' => fake()->unique()->safeEmail(),
            'telephone' => '+225 07 00 00 00 00',
            'fin' => today()->addDays(30),
            'actif' => true,
        ];
    }
}
