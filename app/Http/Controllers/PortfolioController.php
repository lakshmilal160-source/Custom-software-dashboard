<?php

namespace App\Http\Controllers;

use App\Models\Portfolio;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;

class PortfolioController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 10);
        return response()->json(Portfolio::latest()->paginate($perPage));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'project_link' => 'nullable|url',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageName = uniqid() . '.webp';
            $imagePath = 'uploads/portfolios/' . $imageName;

            $manager = new ImageManager(new GdDriver());
            $webpImage = $manager->read($image)->toWebp(85);
            Storage::disk('public')->put($imagePath, (string) $webpImage);

            $validated['image'] = "storage/$imagePath";
        }

        $portfolio = Portfolio::create($validated);

        return response()->json([
            'id' => $portfolio->id,
            'message' => 'Portfolio created',
            'success' => 200,
        ]);
    }

    public function update(Request $request, $id)
    {
        $portfolio = Portfolio::findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'project_link' => 'nullable|url',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($portfolio->image) {
                $relativePath = str_replace('storage/', '', $portfolio->image);
                if (Storage::disk('public')->exists($relativePath)) {
                    Storage::disk('public')->delete($relativePath);
                }
            }

            $image = $request->file('image');
            $imageName = uniqid() . '.webp';
            $imagePath = 'uploads/portfolios/' . $imageName;

            $manager = new ImageManager(new GdDriver());
            $webpImage = $manager->read($image)->toWebp(85);
            Storage::disk('public')->put($imagePath, (string) $webpImage);

            $validated['image'] = "storage/$imagePath";
        }

        $portfolio->update($validated);

        return response()->json([
            'message' => 'Portfolio updated',
            'success' => 200,
        ]);
    }

    public function destroy($id)
    {
        $portfolio = Portfolio::findOrFail($id);

        if ($portfolio->image) {
            $relativePath = str_replace('storage/', '', $portfolio->image);
            if (Storage::disk('public')->exists($relativePath)) {
                Storage::disk('public')->delete($relativePath);
            }
        }

        $portfolio->delete();

        return response()->json([
            'message' => 'Portfolio deleted',
            'status' => 200,
        ]);
    }

    public function show($id)
    {
        return response()->json(Portfolio::findOrFail($id));
    }

    public function publicList()
    {
        return response()->json(Portfolio::orderBy('created_at', 'desc')->get());
    }
}
