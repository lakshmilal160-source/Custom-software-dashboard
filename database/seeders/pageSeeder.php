<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\Page;

class PageSeeder extends Seeder
{
    public function run(): void
    {
        $pages = ['Home', 'About', 'Terms', 'Privacy'];

        foreach ($pages as $page) {
            Page::create([
                'name' => $page,
                'slug' => Str::slug($page),
            ]);
        }
    }
}
