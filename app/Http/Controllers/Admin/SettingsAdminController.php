<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsAdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Index', [
            'settings' => Setting::query()->pluck('value', 'key')->all(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'mosque_name' => ['required', 'string', 'max:180'],
            'tagline' => ['required', 'string', 'max:180'],
            'address' => ['required', 'string', 'max:500'],
            'city' => ['required', 'string', 'max:120'],
            'whatsapp' => ['required', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:160'],
            'instagram' => ['nullable', 'string', 'max:255'],
            'maps_url' => ['nullable', 'string', 'max:500'],
            'demo_notice' => ['nullable', 'string', 'max:500'],
        ]);

        $groups = [
            'mosque_name' => 'brand',
            'tagline' => 'brand',
            'address' => 'contact',
            'city' => 'contact',
            'whatsapp' => 'contact',
            'email' => 'contact',
            'instagram' => 'social',
            'maps_url' => 'contact',
            'demo_notice' => 'general',
        ];

        foreach ($validated as $key => $value) {
            Setting::setValue($key, $value, $groups[$key] ?? 'general');
        }

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'settings.updated',
            'description' => 'Memperbarui pengaturan profil & kontak masjid',
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.settings_updated'));
    }
}
