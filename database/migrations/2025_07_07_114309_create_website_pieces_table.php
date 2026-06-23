<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('website_pieces', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['about', 'welcome_note', 'mission', 'vision','value','description'])->unique();
            $table->string('heading')->nullable(); 
            $table->string('title');
            $table->text('description');
            $table->string('home_image')->nullable();
            $table->string('about_image')->nullable();
            $table->timestamps();
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('website_pieces');
    }
};
