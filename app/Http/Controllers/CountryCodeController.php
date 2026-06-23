<?php

namespace App\Http\Controllers;

use App\Models\CountryCode;
use Illuminate\Http\Request;

class CountryCodeController extends Controller
{
    public function index()
    {
        $countries = CountryCode::orderBy('nicename')
            ->get()
            ->map(function ($country) {
                return [
                    'id' => $country->id,
                    'name' => $country->nicename,
                    'code' => '+' . $country->phonecode,
                    'iso' => $country->iso,
                    'flag' => strtolower($country->iso)
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $countries
        ]);
    }
}
