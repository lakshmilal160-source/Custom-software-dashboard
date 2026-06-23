<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Illuminate\Support\Facades\Storage;



class ClientController extends Controller
{
     /**
     * Display a listing of clients.
     */
    public function index()
    {
        $clients = Client::latest()->paginate(5);

        return response()->json($clients);
       ;
    }

    /**
     * Store a newly created client.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'   => 'required|string|max:255',
            'logo'   => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $image = $request->file('logo');
        $imageName = uniqid() . '.webp';
        $imagePath = 'uploads/clients/' . $imageName;

        $manager = new ImageManager(new GdDriver());
        $webpImage = $manager->read($image)->toWebp(85);

        Storage::disk('public')->put($imagePath, (string) $webpImage);

        $client = Client::create([
            'name'   => $validated['name'],
            'logo'   => "storage/$imagePath",
        ]);

        return response()->json([
            'message' => 'Client created successfully',
            'status'  => 200,
            'data'    => $client
        ]);
    }

    /**
     * Display the specified client.
     */
    public function show(string $id)
    {
        $client = Client::findOrFail($id);

        return response()->json([
            'status' => 200,
            'data'   => $client
        ]);
    }

    /**
     * Update the specified client.
     */
    public function update(Request $request, string $id)
    {
        $client = Client::findOrFail($id);

        $validated = $request->validate([
            'name'   => 'sometimes|string|max:255',
            'logo'   => 'sometimes|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        // If new logo uploaded
        if ($request->hasFile('logo')) {

            // Delete old logo
            if ($client->logo) {
                $oldPath = str_replace('storage/', '', $client->logo);

                if (Storage::disk('public')->exists($oldPath)) {
                    Storage::disk('public')->delete($oldPath);
                }
            }

            $image = $request->file('logo');
            $imageName = uniqid() . '.webp';
            $imagePath = 'uploads/clients/' . $imageName;

            $manager = new ImageManager(new GdDriver());
            $webpImage = $manager->read($image)->toWebp(85);

            Storage::disk('public')->put($imagePath, (string) $webpImage);

            $validated['logo'] = "storage/$imagePath";
        }

        $client->update($validated);

        return response()->json([
            'message' => 'Client updated successfully',
            'status'  => 200,
            'data'    => $client
        ]);
    }

    /**
     * Remove the specified client.
     */
    public function destroy(string $id)
    {
        $client = Client::findOrFail($id);

        // Delete logo from storage
        if ($client->logo) {
            $oldPath = str_replace('storage/', '', $client->logo);

            if (Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }
        }

        $client->delete();

        return response()->json([
            'message' => 'Client deleted successfully',
            'status'  => 200
        ]);
    }
       public function toggleStatus($id)
    {
        $client = Client::findOrFail($id);
        $client->status = !$client->status;
        $client->save();

        return response()->json([
            'id' => $client->id,
            'status' => $client->status,
            'message' => 'Client status updated successfully'
        ]);
    }
    public function publicList()
    {
        return response()->json(
            Client::where('status', 1)
            ->orderBy('created_at', 'asc')
            ->get()
        );
    }
}
