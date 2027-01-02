<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\TvDisplaySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TvDisplayTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_tv_display_and_data_endpoints_render_successfully(): void
    {
        $this->seed(TvDisplaySeeder::class);

        $this->get('/tv')
            ->assertOk();

        $this->getJson('/tv/data')
            ->assertOk()
            ->assertJsonStructure([
                'config' => ['theme', 'mosque_name', 'timezone', 'show_terbit', 'friday_jumat_mode'],
                'prayers',
                'slides',
                'infaqCards',
                'tickers',
                'serverTime' => ['iso', 'hijri_label', 'timezone_label'],
            ]);
    }

    public function test_admin_can_access_tv_display_studio_and_update_config(): void
    {
        $role = Role::query()->firstOrCreate(
            ['slug' => 'super-admin'],
            ['name' => 'Super Administrator', 'description' => 'Admin']
        );

        $admin = User::factory()->create();
        $admin->roles()->attach($role->id);

        $this->actingAs($admin)
            ->get('/admin/tv-display')
            ->assertOk();

        $this->actingAs($admin)
            ->post('/admin/tv-display/config', [
                'enabled' => true,
                'theme' => 'missi-emerald',
                'mosque_name' => 'Masjid Missi Islam',
                'tagline' => 'DZIKIR · FIKIR · IKHTIAR',
                'logo_url' => '/images/logo/logo_main_white.svg',
                'timezone' => 'Asia/Jakarta',
                'hijri_offset' => 0,
                'show_seconds' => true,
                'show_hijri' => true,
                'show_terbit' => true,
                'show_qris' => true,
                'show_ticker' => true,
                'friday_jumat_mode' => true,
                'slide_duration' => 12,
                'slide_transition' => 'fade',
                'video_muted' => true,
                'qris_rotate_seconds' => 10,
                'ticker_badge' => 'INFO',
                'ticker_speed' => 'normal',
                'refresh_interval' => 60,
                'iqamah_countdown_enabled' => true,
                'iqamah_subuh' => 10,
                'iqamah_dzuhur' => 10,
                'iqamah_ashar' => 10,
                'iqamah_maghrib' => 8,
                'iqamah_isya' => 10,
                'quiet_mode_enabled' => true,
                'quiet_mode_minutes' => 12,
                'quiet_mode_message' => 'Luruskan dan rapatkan shaf.',
                'terbit_fallback' => '05:30',
            ])
            ->assertRedirect();
    }
}
