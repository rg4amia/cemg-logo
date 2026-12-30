<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = collect(['gerer commandes', 'gerer abonnes'])
            ->map(fn (string $nom) => Permission::findOrCreate($nom, 'web'));

        Role::findOrCreate('admin', 'web')->syncPermissions($permissions);
        Role::findOrCreate('client', 'web');

        ['email' => $email, 'password' => $motDePasse] = config('regie.admin');

        if (! $email || ! $motDePasse) {
            $this->command?->warn('ADMIN_EMAIL ou ADMIN_PASSWORD vide : aucun administrateur créé.');

            return;
        }

        $admin = User::firstOrCreate(['email' => strtolower($email)], ['name' => 'Vendeur', 'password' => $motDePasse]);
        $admin->forceFill(['email_verified_at' => $admin->email_verified_at ?? now()])->save();
        $admin->assignRole('admin');
    }
}
