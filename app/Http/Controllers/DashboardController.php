<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\Testimonial;
use App\Models\Contact;
use App\Models\Portfolio;
use App\Models\Slider;
use App\Models\Partner;

class DashboardController extends Controller
{
    public function stats()
    {
        return response()->json([
            'total_services'     => Service::count(),
            'total_testimonials' => Testimonial::count(),
            'total_portolios'     => Portfolio::count(),
            'total_contacts'     => Contact::count(),
            'total_sliders'     => Slider::count(),
            'total_partners'     => Partner::count(),
        ]);
    }
}
