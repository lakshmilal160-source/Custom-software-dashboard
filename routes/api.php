<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CareerController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\CountryCodeController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\TestimonialController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PortfolioController;
use App\Http\Controllers\SliderController;
use App\Http\Controllers\PartnersController;
use App\Http\Controllers\WebsitePieceController;
use App\Http\Controllers\SitedetailsController;
use Illuminate\Support\Facades\Artisan;


Route::post('/login', [AuthController::class, 'login']);
Route::get('/services-list', [ServiceController::class, 'publicList']);
Route::get('/testimonials-list', [TestimonialController::class, 'publicList']);
Route::post('/contact-submit', [ContactController::class, 'store']);
Route::get('/portfolios-list', [PortfolioController::class, 'index']); 
Route::get('/sliders-list', [SliderController::class, 'publicList']);
Route::get('/partners-list', [PartnersController::class, 'publicList']);
Route::get('/website-piece/{type}', [WebsitePieceController::class, 'show']);
Route::get('/websitepieces', [WebsitePieceController::class, 'index']); 
Route::get('/sitedetails', [SitedetailsController::class, 'publicView']);
Route::get('/clients-list', [ClientController::class, 'publicList']);
Route::get('/countries-code', [CountryCodeController::class, 'index']);
Route::get('/list-pages',[WebsitePieceController::class,'listPages']);

//Routes can be accessed by staff and admin

Route::middleware(['auth:sanctum'])->group(function () {
    
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('careers', CareerController::class);
    Route::apiResource('services', ServiceController::class);
    Route::apiResource('contacts', ContactController::class);
    Route::apiResource('testimonials', TestimonialController::class);
    Route::apiResource('portfolios', PortfolioController::class); 
    Route::get('/dashboard-stats', [DashboardController::class, 'stats']);
    Route::apiResource('sliders', SliderController::class);
    Route::apiResource('websitepieces', WebsitePieceController::class)->except(['index', 'show']);
    Route::apiResource('partners', PartnersController::class);
    Route::post('/sitedetails', [SitedetailsController::class, 'store']);
    Route::apiResource('clients', ClientController::class);
    Route::put('/clients/{id}/toggle-status', [ClientController::class, 'toggleStatus']);
    Route::put('/services/{id}/toggle-status', [ServiceController::class, 'toggleStatus']);
});

Route::get('/storage-link', function () {
    Artisan::call('storage:link');
    return 'Storage link created!';
});
//Routes can be accessed by only admin
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    // Route::put('/services/{id}/toggle-status', [ServiceController::class, 'toggleStatus']);
});
//Routes can be accessed by only staff
Route::middleware(['auth:sanctum', 'role:staff'])->group(function () {
});