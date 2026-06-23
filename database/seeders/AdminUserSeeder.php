<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Admin',
            'email' => 'admin@inc2solutions.com',
            'password' => Hash::make('Admin@123,.'),
            'role'=>'admin',
        ]);
        User::create([
            'name' => 'Staff',
            'email' => 'staff@inc2solutions.com',
            'password' => Hash::make('Staff@123,.'),
            'role'=>'staff',
        ]);
    }
}
