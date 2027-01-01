<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $superAdminRole = Role::query()->firstOrCreate(
            ['slug' => 'super-admin'],
            ['name' => 'Super Administrator', 'description' => 'Full access to MissiConnect Management System']
        );
        $cmsAdminRole = Role::query()->firstOrCreate(
            ['slug' => 'cms-admin'],
            ['name' => 'CMS Administrator', 'description' => 'Manage website content, programs, events, and galleries']
        );
        Role::query()->firstOrCreate(
            ['slug' => 'tpq-teacher'],
            ['name' => 'TPQ Teacher', 'description' => 'Manage assigned TPQ classes and learning records']
        );
        Role::query()->firstOrCreate(
            ['slug' => 'parent'],
            ['name' => 'TPQ Parent', 'description' => 'View linked student attendance and learning records']
        );

        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@missiconnect.id'],
            [
                'name' => 'Pengurus Masjid Missi Islam',
                'username' => 'admin',
                'password' => Hash::make('MissiConnect2026!'),
                'email_verified_at' => now(),
            ]
        );
        if (! $admin->username) {
            $admin->update(['username' => 'admin']);
        }
        $admin->roles()->syncWithoutDetaching([$superAdminRole->id, $cmsAdminRole->id]);
    }
}
