<?php

namespace Database\Seeders;

use App\Models\Campaign;
use App\Models\Setting;
use App\Models\TvInfaqCard;
use App\Models\TvSlide;
use App\Models\TvTicker;
use Illuminate\Database\Seeder;

class TvDisplaySeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            'tv_enabled' => '1',
            'tv_theme' => 'missi-emerald',
            'tv_tagline' => 'IMAM · ILMU · AMAL · UKHUWAH',
            'tv_timezone' => 'Asia/Jakarta',
            'tv_hijri_offset' => '0',
            'tv_show_seconds' => '1',
            'tv_show_hijri' => '1',
            'tv_show_terbit' => '1',
            'tv_show_qris' => '1',
            'tv_show_ticker' => '1',
            'tv_friday_jumat_mode' => '1',
            'tv_slide_duration' => '10',
            'tv_slide_transition' => 'fade',
            'tv_video_muted' => '1',
            'tv_qris_rotate_seconds' => '12',
            'tv_ticker_badge' => 'INFO',
            'tv_ticker_speed' => 'normal',
            'tv_refresh_interval' => '60',
            'tv_iqamah_countdown_enabled' => '1',
            'tv_iqamah_subuh' => '10',
            'tv_iqamah_dzuhur' => '10',
            'tv_iqamah_ashar' => '10',
            'tv_iqamah_maghrib' => '8',
            'tv_iqamah_isya' => '10',
            'tv_quiet_mode_enabled' => '1',
            'tv_quiet_mode_minutes' => '12',
            'tv_quiet_mode_message' => 'Luruskan dan rapatkan shaf. Mohon senyapkan ponsel selama berada di dalam masjid.',
            'tv_terbit_fallback' => '05:30',
            'tv_audio_adhan_enabled' => '1',
            'tv_audio_adhan_preset' => 'soft-chime',
            'tv_audio_iqamah_enabled' => '1',
            'tv_audio_iqamah_preset' => 'iqamah-beep',
            'tv_audio_volume' => '80',
            'tv_audio_bg_enabled' => '0',
            'tv_audio_bg_source' => 'api',
            'tv_audio_bg_qari' => '05',
            'tv_audio_bg_surahs' => '[1,18,36,55,67]',
            'tv_audio_bg_play_mode' => 'sequential',
            'tv_audio_bg_volume' => '35',
            'tv_audio_bg_pause_quiet' => '1',
        ];

        foreach ($defaults as $key => $value) {
            if (Setting::getValue($key) === null) {
                Setting::setValue($key, $value, 'tv_display');
            }
        }

        if (TvSlide::query()->count() === 0) {
            TvSlide::query()->create([
                'title' => 'Selamat Datang di Masjid Missi Islam',
                'subtitle' => 'More Than a Mosque, A Place to Grow',
                'media_type' => 'image',
                'media_url' => '/images/main.jpeg',
                'duration_seconds' => 10,
                'sort_order' => 1,
                'is_active' => true,
            ]);

            TvSlide::query()->create([
                'title' => 'Keutamaan Memakmurkan Masjid',
                'subtitle' => 'Pesan Harian Jamaah',
                'media_type' => 'quote',
                'quote_text' => 'Hanyalah yang memakmurkan masjid-masjid Allah ialah orang-orang yang beriman kepada Allah dan hari kemudian, serta tetap mendirikan shalat dan menunaikan zakat.',
                'quote_source' => 'QS. At-Taubah: 18',
                'duration_seconds' => 12,
                'sort_order' => 2,
                'is_active' => true,
            ]);

            $featuredCampaign = Campaign::query()->active()->first();
            if ($featuredCampaign) {
                TvSlide::query()->create([
                    'title' => $featuredCampaign->title,
                    'subtitle' => 'Program Kebaikan Masjid',
                    'media_type' => 'campaign',
                    'campaign_id' => $featuredCampaign->id,
                    'duration_seconds' => 12,
                    'sort_order' => 3,
                    'is_active' => true,
                ]);
            }
        }

        if (TvInfaqCard::query()->count() === 0) {
            TvInfaqCard::query()->create([
                'title' => 'INFAQ CINTA MASJID',
                'subtitle' => 'Pindai QRIS atau transfer ke:',
                'bank_name' => 'Bank Syariah Indonesia',
                'account_number' => '3333 2228 88',
                'account_name' => 'a.n. Masjid Missi Islam',
                'accent_label' => 'Operasional & Dakwah',
                'sort_order' => 1,
                'is_active' => true,
            ]);

            TvInfaqCard::query()->create([
                'title' => 'SEDEKAH TPQ & PENDIDIKAN',
                'subtitle' => 'Dukung generasi Qur\'ani bersama kami:',
                'bank_name' => 'Bank Syariah Indonesia',
                'account_number' => '7771 8899 00',
                'account_name' => 'a.n. TPQ Missi Islam',
                'accent_label' => 'Pendidikan Anak',
                'sort_order' => 2,
                'is_active' => true,
            ]);
        }

        if (TvTicker::query()->count() === 0) {
            $tickers = [
                'Mohon senyapkan ponsel selama berada di dalam masjid',
                'Luruskan dan rapatkan shaf karena lurusnya shaf termasuk kesempurnaan shalat',
                'Kajian Rutin Ba\'da Maghrib setiap Selasa & Kamis terbuka untuk seluruh jamaah',
                'Salurkan infaq & sedekah terbaik Anda melalui kotak infaq atau QRIS masjid',
            ];

            foreach ($tickers as $index => $content) {
                TvTicker::query()->create([
                    'content' => $content,
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ]);
            }
        }
    }
}
