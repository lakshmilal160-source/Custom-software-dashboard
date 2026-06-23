<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Sitedetails;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;

class SitedetailsController extends Controller
{
    public function index()
    {
        return response()->json(Sitedetails::first());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'instagram' => 'nullable|url|max:255',
            'facebook' => 'nullable|url|max:255',
            'twitter' => 'nullable|url|max:255',
            'youtube' => 'nullable|url|max:255',
            'linkedin' => 'nullable|url|max:255',

            'phone1' => 'required|regex:/^[0-9]+$/|max:20',
            'phone2' => 'nullable|regex:/^[0-9]+$/|max:20',
            'country_code_phone_1' => 'nullable|string|max:10',
            'country_code_phone_2' => 'nullable|string|max:10',
            'phone_nos' => 'nullable|string|max:255',

            'email' => 'required|email|max:255',

            'address' => 'required|string',
            'street' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:255',
            'pin_code' => 'nullable|string|max:20',

            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:1024',
            'favicon' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:1024',
        ]);

        $data = $validated;

        if (!Storage::disk('public')->exists('uploads')) {
            Storage::disk('public')->makeDirectory('uploads');
        }

        $manager = new ImageManager(new GdDriver());

        // Handle logo upload
        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            $filename = uniqid() . '_logo.webp';
            $path = 'uploads/' . $filename;

            $webp = $manager->read($file)->toWebp(80);
            Storage::disk('public')->put($path, (string) $webp);

            $data['logo'] = "storage/$path";
        }

        // Handle favicon upload
        if ($request->hasFile('favicon')) {
            $file = $request->file('favicon');
            $filename = uniqid() . '_favicon.webp';
            $path = 'uploads/' . $filename;

            $webp = $manager->read($file)->toWebp(80);
            Storage::disk('public')->put($path, (string) $webp);

            $data['favicon'] = "storage/$path";
        }

        $sitedetails = Sitedetails::updateOrCreate(['id' => 1], $data);

        return response()->json([
            'message' => 'Site details saved successfully.',
            'data' => $sitedetails
        ]);
    }

    public function publicView()
    {
        return response()->json(Sitedetails::first());
    }
}
