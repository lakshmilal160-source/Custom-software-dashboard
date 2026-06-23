<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('sitedetails', function (Blueprint $table) {
            $table->string('twitter')->nullable()->after('facebook');
            $table->string('youtube')->nullable()->after('twitter');
            $table->string('linkedin')->nullable()->after('youtube');
            $table->string('country_code_phone_1')->nullable()->after('phone1');
            $table->string('country_code_phone_2')->nullable()->after('phone2');
            $table->string('street')->nullable()->after('address');
            $table->string('state')->nullable()->after('street');
            $table->string('country')->nullable()->after('state');
            $table->string('pin_code')->nullable()->after('country');
            $table->string('phone_nos')->nullable()->after('country_code_phone_2');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sitedetails',function (Blueprint $table){
            $table->dropColumn(['twitter','youtube','linkedin','country_code_phone_1','country_code_phone_2','street','state','country','pin_code','phone_nos']);
        });
    }
};
