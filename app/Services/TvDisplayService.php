<?php

namespace App\Services;

use App\Models\Setting;
use App\Models\TvInfaqCard;
use App\Models\TvSlide;
use App\Models\TvTicker;
use Carbon\Carbon;

class TvDisplayService
{
    public function __construct(
        protected PrayerScheduleService $prayerService,
        protected MurottalService $murottalService,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function getConfig(): array
    {
        $allSettings = Setting::query()->pluck('value', 'key')->all();

        $mosqueName = ($allSettings['tv_mosque_name'] ?? '') !== ''
            ? $allSettings['tv_mosque_name']
            : ($allSettings['mosque_name'] ?? 'Masjid Missi Islam');

        $tagline = ($allSettings['tv_tagline'] ?? '') !== ''
            ? $allSettings['tv_tagline']
            : ($allSettings['tagline'] ?? 'DZIKIR · FIKIR · IKHTIAR');

        $theme = $allSettings['tv_theme'] ?? 'missi-emerald';
        $defaultLogo = $theme === 'missi-ivory'
            ? '/images/logo/logo_main.svg'
            : '/images/logo/logo_main_white.svg';

        return [
            'enabled' => ($allSettings['tv_enabled'] ?? '1') === '1',
            'theme' => $theme,
            'mosque_name' => $mosqueName,
            'tagline' => strtoupper($tagline),
            'logo_url' => ($allSettings['tv_logo_url'] ?? '') !== ''
                ? $allSettings['tv_logo_url']
                : $defaultLogo,
            'timezone' => $allSettings['tv_timezone'] ?? 'Asia/Jakarta',
            'hijri_offset' => (int) ($allSettings['tv_hijri_offset'] ?? 0),
            'show_seconds' => ($allSettings['tv_show_seconds'] ?? '1') === '1',
            'show_hijri' => ($allSettings['tv_show_hijri'] ?? '1') === '1',
            'show_terbit' => ($allSettings['tv_show_terbit'] ?? '1') === '1',
            'show_qris' => ($allSettings['tv_show_qris'] ?? '1') === '1',
            'show_ticker' => ($allSettings['tv_show_ticker'] ?? '1') === '1',
            'friday_jumat_mode' => ($allSettings['tv_friday_jumat_mode'] ?? '1') === '1',
            'slide_duration' => max(3, (int) ($allSettings['tv_slide_duration'] ?? 10)),
            'slide_transition' => $allSettings['tv_slide_transition'] ?? 'fade',
            'video_muted' => ($allSettings['tv_video_muted'] ?? '1') === '1',
            'qris_rotate_seconds' => max(5, (int) ($allSettings['tv_qris_rotate_seconds'] ?? 12)),
            'ticker_badge' => $allSettings['tv_ticker_badge'] ?? 'INFO',
            'ticker_speed' => $allSettings['tv_ticker_speed'] ?? 'normal',
            'refresh_interval' => max(15, (int) ($allSettings['tv_refresh_interval'] ?? 60)),
            'iqamah_countdown_enabled' => ($allSettings['tv_iqamah_countdown_enabled'] ?? '1') === '1',
            'iqamah_minutes' => [
                'subuh' => max(1, (int) ($allSettings['tv_iqamah_subuh'] ?? 10)),
                'dzuhur' => max(1, (int) ($allSettings['tv_iqamah_dzuhur'] ?? 10)),
                'ashar' => max(1, (int) ($allSettings['tv_iqamah_ashar'] ?? 10)),
                'maghrib' => max(1, (int) ($allSettings['tv_iqamah_maghrib'] ?? 8)),
                'isya' => max(1, (int) ($allSettings['tv_iqamah_isya'] ?? 10)),
            ],
            'quiet_mode_enabled' => ($allSettings['tv_quiet_mode_enabled'] ?? '1') === '1',
            'quiet_mode_minutes' => max(1, (int) ($allSettings['tv_quiet_mode_minutes'] ?? 12)),
            'quiet_mode_message' => $allSettings['tv_quiet_mode_message']
                ?? 'Luruskan dan rapatkan shaf. Mohon senyapkan ponsel selama berada di dalam masjid.',
            'terbit_fallback' => $allSettings['tv_terbit_fallback'] ?? '05:30',
            'audio_adhan_enabled' => ($allSettings['tv_audio_adhan_enabled'] ?? '1') === '1',
            'audio_adhan_preset' => $allSettings['tv_audio_adhan_preset'] ?? 'soft-chime',
            'audio_adhan_url' => $allSettings['tv_audio_adhan_url'] ?? '',
            'audio_iqamah_enabled' => ($allSettings['tv_audio_iqamah_enabled'] ?? '1') === '1',
            'audio_iqamah_preset' => $allSettings['tv_audio_iqamah_preset'] ?? 'iqamah-beep',
            'audio_iqamah_url' => $allSettings['tv_audio_iqamah_url'] ?? '',
            'audio_volume' => max(0, min(100, (int) ($allSettings['tv_audio_volume'] ?? 80))),
            'audio_bg_enabled' => ($allSettings['tv_audio_bg_enabled'] ?? '0') === '1',
            'audio_bg_source' => ($allSettings['tv_audio_bg_source'] ?? 'api') === 'custom' ? 'custom' : 'api',
            'audio_bg_qari' => $allSettings['tv_audio_bg_qari'] ?? '05',
            'audio_bg_surahs' => $this->decodeIntList($allSettings['tv_audio_bg_surahs'] ?? '[1,18,36,55,67]'),
            'audio_bg_play_mode' => ($allSettings['tv_audio_bg_play_mode'] ?? 'sequential') === 'shuffle' ? 'shuffle' : 'sequential',
            'audio_bg_url' => $allSettings['tv_audio_bg_url'] ?? '',
            'audio_bg_volume' => max(0, min(100, (int) ($allSettings['tv_audio_bg_volume'] ?? 35))),
            'audio_bg_pause_quiet' => ($allSettings['tv_audio_bg_pause_quiet'] ?? '1') === '1',
        ];
    }

    /**
     * @return array<int, int>
     */
    protected function decodeIntList(string $raw): array
    {
        $decoded = json_decode($raw, true);
        if (! is_array($decoded)) {
            return [1, 18, 36, 55, 67];
        }

        return array_values(array_unique(array_filter(
            array_map('intval', $decoded),
            fn (int $n) => $n >= 1 && $n <= 114,
        )));
    }

    /**
     * Build the complete live payload for the TV Display page and polling endpoint.
     *
     * @return array<string, mixed>
     */
    public function getDisplayPayload(): array
    {
        $config = $this->getConfig();
        $timezone = $config['timezone'];
        $now = Carbon::now($timezone);

        $schedule = $this->prayerService->getTvSchedule([
            'show_terbit' => $config['show_terbit'],
            'friday_jumat_mode' => $config['friday_jumat_mode'],
            'iqamah_minutes' => $config['iqamah_minutes'],
            'timezone' => $timezone,
            'terbit_fallback' => $config['terbit_fallback'],
        ]);

        $slides = TvSlide::query()
            ->with('campaign:id,title,slug,summary,target_amount,verified_amount,cover_image,qris_image,bank_info')
            ->currentlyVisible()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function (TvSlide $slide) {
                $campaign = $slide->campaign;

                return [
                    'id' => $slide->id,
                    'title' => $slide->title,
                    'subtitle' => $slide->subtitle,
                    'show_caption' => (bool) $slide->show_caption,
                    'media_type' => $slide->media_type,
                    'media_url' => $slide->media_url,
                    'quote_text' => $slide->quote_text,
                    'quote_source' => $slide->quote_source,
                    'duration_seconds' => $slide->duration_seconds,
                    'campaign' => $campaign ? [
                        'id' => $campaign->id,
                        'title' => $campaign->title,
                        'slug' => $campaign->slug,
                        'summary' => $campaign->summary,
                        'target_amount' => $campaign->target_amount,
                        'verified_amount' => $campaign->verified_amount,
                        'cover_image' => $campaign->cover_image,
                    ] : null,
                ];
            })
            ->values();

        $infaqCards = TvInfaqCard::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->values();

        $tickers = TvTicker::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->values();

        $murottalPlaylist = $config['audio_bg_source'] === 'api'
            ? $this->murottalService->buildPlaylist(
                $config['audio_bg_qari'],
                $config['audio_bg_surahs'],
            )
            : ($config['audio_bg_url'] !== ''
                ? [[
                    'nomor' => 0,
                    'namaLatin' => 'Audio Custom Masjid',
                    'arti' => 'Audio Latar',
                    'qari' => 'Custom',
                    'url' => $config['audio_bg_url'],
                ]]
                : []);

        return [
            'config' => $config,
            'prayers' => $schedule['prayers']->values(),
            'prayerMeta' => $schedule['meta'],
            'slides' => $slides,
            'infaqCards' => $infaqCards,
            'tickers' => $tickers,
            'murottalPlaylist' => $murottalPlaylist,
            'serverTime' => [
                'iso' => $now->toIso8601String(),
                'hijri_label' => $this->formatHijriDate($now, $config['hijri_offset']),
                'timezone_label' => match ($timezone) {
                    'Asia/Makassar' => 'WITA',
                    'Asia/Jayapura' => 'WIT',
                    default => 'WIB',
                },
            ],
        ];
    }

    public function formatHijriDate(Carbon $date, int $offsetDays = 0): string
    {
        $adjusted = $date->copy()->addDays($offsetDays);

        if (class_exists(\IntlDateFormatter::class)) {
            $formatter = \IntlDateFormatter::create(
                'id_ID@calendar=islamic-umalqura',
                \IntlDateFormatter::LONG,
                \IntlDateFormatter::NONE,
                $adjusted->timezoneName,
                \IntlDateFormatter::TRADITIONAL,
                'd MMMM y'
            );

            if ($formatter !== false) {
                $formatted = $formatter->format($adjusted->getTimestamp());
                if (is_string($formatted) && $formatted !== '') {
                    return preg_replace('/\s*AH$/i', '', trim($formatted)).' H';
                }
            }
        }

        // Algorithmic Kuwaiti/Umm al-Qura approximation fallback
        $jd = gregoriantojd($adjusted->month, $adjusted->day, $adjusted->year);
        $l = $jd - 1948440 + 10632;
        $n = intdiv($l - 1, 10631);
        $l = $l - 10631 * $n + 354;
        $j = (intdiv(10985 - $l, 5316)) * (intdiv(50 * $l, 17719))
            + (intdiv($l, 5670)) * (intdiv(43 * $l, 15238));
        $l = $l - (intdiv(30 - $j, 15)) * (intdiv(17719 * $j, 50))
            - (intdiv($j, 16)) * (intdiv(15238 * $j, 43)) + 29;
        $m = intdiv(24 * $l, 709);
        $d = $l - intdiv(709 * $m, 24);
        $y = 30 * $n + $j - 30;

        $months = [
            1 => 'Muharram', 2 => 'Safar', 3 => 'Rabiul Awal', 4 => 'Rabiul Akhir',
            5 => 'Jumadil Awal', 6 => 'Jumadil Akhir', 7 => 'Rajab', 8 => 'Syaban',
            9 => 'Ramadhan', 10 => 'Syawal', 11 => 'Dzulqadah', 12 => 'Dzulhijjah',
        ];

        $monthName = $months[$m] ?? 'Rajab';

        return "{$d} {$monthName} {$y} H";
    }
}
