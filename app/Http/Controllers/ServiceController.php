<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;

class ServiceController extends Controller
{
    public function index()
    {
        $services = Service::paginate(5);
        return response()->json($services);
    }

    public function show($id)
    {
        $service = Service::find($id);
        if (!$service) {
            return response()->json(['message' => 'Not found'], 404);
        }
        return response()->json($service);
    }

    public function store(Request $request)
    {
        $validateData = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'icon'  => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:1024',
            'title' => 'nullable|string|max:255',
            'content' => 'nullable|string',
            'status' => 'nullable|boolean'
        ]);
        $manager = new ImageManager(new GdDriver());
        //image
        if ($request->hasFile('image')) {
            if (!Storage::disk('public')->exists('uploads')) {
                Storage::disk('public')->makeDirectory('uploads');
            }


            $image = $request->file('image');
            $imageName = uniqid() . '.webp';
            $imagePath = 'uploads/' . $imageName;


            $webpImage = $manager->read($image)->toWebp(80);
            Storage::disk('public')->put($imagePath, (string) $webpImage);

            $validateData['image_url'] = "storage/$imagePath";
        }
        // Handle Icon
        if ($request->hasFile('icon')) {
            if (!Storage::disk('public')->exists('uploads/icons')) {
                Storage::disk('public')->makeDirectory('uploads/icons');
            }
            $icon = $request->file('icon');
            $iconName = uniqid() . '.webp';
            $iconPath = 'uploads/icons/' . $iconName;

            $webpIcon = $manager->read($icon)
                ->resize(80, 80, function ($constraint) {
                    $constraint->aspectRatio();
                    $constraint->upsize();
                })
                ->toWebp(80);

            Storage::disk('public')->put($iconPath, (string) $webpIcon);

            $validateData['icon_url'] = "storage/$iconPath";
        }

        $service = Service::create([
            'image_url' => $validateData['image_url'] ?? null,
            'title' => $validateData['title'] ?? null,
            'content' => $validateData['content'] ?? null,
            'status' => $validateData['status'] ?? true,
            'icon_url'  => $validateData['icon_url'] ?? null,

        ]);

        return response()->json([
            'id' => $service->id,
            'image_url' => $service->image_url,
            'message' => 'Service created successfully',
            'success' => 200
        ]);
    }

    public function update(Request $request, $id)
    {
        $service = Service::findOrFail($id);

        $validateData = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'icon'  => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:1024',
            'title' => 'nullable|string|max:255',
            'content' => 'nullable|string',
            'status' => 'nullable|boolean'
        ]);

        $manager = new ImageManager(new GdDriver());

        // Update Main Image
        if ($request->hasFile('image')) {

            if ($service->image_url) {
                Storage::disk('public')->delete(str_replace('storage/', '', $service->image_url));
            }

            $image = $request->file('image');
            $imageName = uniqid() . '.webp';
            $imagePath = 'uploads/services/' . $imageName;

            $webpImage = $manager->read($image)->toWebp(80);
            Storage::disk('public')->put($imagePath, (string) $webpImage);

            $validateData['image_url'] = "storage/$imagePath";
        }

        // Update Icon
        if ($request->hasFile('icon')) {

            if ($service->icon_url) {
                Storage::disk('public')->delete(str_replace('storage/', '', $service->icon_url));
            }

            $icon = $request->file('icon');
            $iconName = uniqid() . '.webp';
            $iconPath = 'uploads/icons/' . $iconName;

            $webpIcon = $manager->read($icon)
                ->resize(80, 80, function ($constraint) {
                    $constraint->aspectRatio();
                    $constraint->upsize();
                })
                ->toWebp(80);

            Storage::disk('public')->put($iconPath, (string) $webpIcon);

            $validateData['icon_url'] = "storage/$iconPath";
        }

        $service->update([
            'image_url' => $validateData['image_url'] ?? $service->image_url,
            'icon_url'  => $validateData['icon_url'] ?? $service->icon_url,
            'title' => $validateData['title'] ?? $service->title,
            'content' => $validateData['content'] ?? $service->content,
            'status' => $validateData['status'] ?? $service->status,
        ]);

        return response()->json([
            'id' => $service->id,
            'image_url' => $service->image_url,
            'message' => 'Service updated successfully',
            'success' => 200
        ]);
    }

    public function destroy($id)
    {
        $service = Service::findOrFail($id);

        if ($service->image_url) {
            $relativePath = str_replace('storage/', '', $service->image_url);
            if (Storage::disk('public')->exists($relativePath)) {
                Storage::disk('public')->delete($relativePath);
            }
        }

        $service->delete();

        return response()->json([
            'id' => $service->id,
            'message' => 'Service deleted along with image',
            'status' => 200
        ]);
    }

    public function publicList()
    {
        return response()->json(
            Service::where('status', 1)
                ->orderBy('created_at', 'asc')
                ->get()
        );
    }


    public function toggleStatus($id)
    {
        $service = Service::findOrFail($id);
        $service->status = !$service->status;
        $service->save();

        return response()->json([
            'id' => $service->id,
            'status' => $service->status,
            'message' => 'Service status updated successfully'
        ]);
    }
}
