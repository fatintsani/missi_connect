<?php

namespace App\Services;

use App\Models\PrayerSchedule;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class PrayerScheduleService
{
    public const MAJALENGKA_CITY_ID = '1212';

    /**
     * Fetch today's prayer schedule for Kab. Majalengka from MyQuran (Kemenag RI) API,
     * merged with mosque-configured notes from PostgreSQL, with DB fallback if offline.
     *
     * @return array{
     *     prayers: Collection<int, array<string, mixed>>,
     *     meta: array{source: string, location: string, date_label: string}
     * }
     */
    public function getTodaySchedule(): array
    {
        return $this->buildSchedule(includeTerbit: false);
    }

    /**
     * Build today's schedule tailored for the Mosque TV Display (includes Terbit,
     * Friday Jumat labeling, and custom iqamah minutes per prayer).
     *
     * @param  array<string, mixed>  $options
     * @return array{
     *     prayers: Collection<int, array<string, mixed>>,
     *     meta: array{source: string, location: string, date_label: string}
     * }
     */
    public function getTvSchedule(array $options = []): array
    {
        return $this->buildSchedule(
            includeTerbit: (bool) ($options['show_terbit'] ?? true),
            fridayJumatMode: (bool) ($options['friday_jumat_mode'] ?? true),
            iqamahMinutes: $options['iqamah_minutes'] ?? [],
            timezone: (string) ($options['timezone'] ?? 'Asia/Jakarta'),
            terbitFallback: (string) ($options['terbit_fallback'] ?? '05:30'),
        );
    }

    /**
     * @param  array<string, int>  $iqamahMinutes
     * @return array{
     *     prayers: Collection<int, array<string, mixed>>,
     *     meta: array{source: string, location: string, date_label: string}
     * }
     */
    protected function buildSchedule(
        bool $includeTerbit = false,
        bool $fridayJumatMode = false,
        array $iqamahMinutes = [],
        string $timezone = 'Asia/Jakarta',
        string $terbitFallback = '05:30',
    ): array {
        $now = Carbon::now($timezone);
        $date = $now->format('Y-m-d');
        $cacheKey = "prayer_schedule_majalengka_{$date}";

        $apiData = Cache::get($cacheKey);

        if (! $apiData) {
            try {
                $response = Http::timeout(4)->get(
                    'https://api.myquran.com/v2/sholat/jadwal/'.self::MAJALENGKA_CITY_ID."/{$date}"
                );

                if ($response->successful() && $response->json('status') === true) {
                    $apiData = $response->json('data');
                    Cache::put($cacheKey, $apiData, $now->copy()->endOfDay());
                }
            } catch (\Throwable) {
                $apiData = null;
            }
        }

        $dbPrayers = PrayerSchedule::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->keyBy(fn (PrayerSchedule $p) => strtolower($p->prayer_name));

        $isFriday = $now->isFriday() && $fridayJumatMode;

        $mapping = [
            ['key' => 'subuh', 'label' => 'Subuh', 'iqamah_minutes' => (int) ($iqamahMinutes['subuh'] ?? 10), 'is_prayer' => true],
        ];

        if ($includeTerbit) {
            $mapping[] = ['key' => 'terbit', 'label' => 'Terbit', 'iqamah_minutes' => 0, 'is_prayer' => false];
        }

        $mapping[] = [
            'key' => 'dzuhur',
            'label' => $isFriday ? 'Jumat' : 'Dzuhur',
            'iqamah_minutes' => (int) ($iqamahMinutes['dzuhur'] ?? 10),
            'is_prayer' => true,
        ];
        $mapping[] = ['key' => 'ashar', 'label' => 'Ashar', 'iqamah_minutes' => (int) ($iqamahMinutes['ashar'] ?? 10), 'is_prayer' => true];
        $mapping[] = ['key' => 'maghrib', 'label' => 'Maghrib', 'iqamah_minutes' => (int) ($iqamahMinutes['maghrib'] ?? 8), 'is_prayer' => true];
        $mapping[] = ['key' => 'isya', 'label' => 'Isya', 'iqamah_minutes' => (int) ($iqamahMinutes['isya'] ?? 10), 'is_prayer' => true];

        $jadwal = $apiData['jadwal'] ?? null;

        if (is_array($jadwal)) {
            $prayers = collect($mapping)->map(function (array $item, int $index) use ($jadwal, $dbPrayers, $terbitFallback, $timezone) {
                $adhan = $jadwal[$item['key']] ?? null;
                $dbItem = $dbPrayers->get($item['key']);

                $adhanTime = is_string($adhan) && $adhan !== ''
                    ? $adhan
                    : ($item['key'] === 'terbit' ? $terbitFallback : ($dbItem?->adhan_time ?? '--:--'));

                $iqamahTime = $item['is_prayer'] && $item['iqamah_minutes'] > 0
                    ? ($this->calculateIqamah($adhanTime, $item['iqamah_minutes'], $timezone) ?? $dbItem?->iqamah_time)
                    : null;

                return [
                    'id' => $dbItem?->id ?? ($index + 1),
                    'key' => $item['key'],
                    'prayer_name' => $item['label'],
                    'adhan_time' => $adhanTime,
                    'iqamah_time' => $iqamahTime,
                    'iqamah_minutes' => $item['iqamah_minutes'],
                    'is_prayer' => $item['is_prayer'],
                    'notes' => $dbItem?->notes,
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ];
            });

            return [
                'prayers' => $prayers,
                'meta' => [
                    'source' => 'api',
                    'location' => 'Kab. Majalengka, Jawa Barat',
                    'date_label' => (string) ($jadwal['tanggal'] ?? $now->format('d/m/Y')),
                ],
            ];
        }

        $fallbackPrayers = collect($mapping)->map(function (array $item, int $index) use ($dbPrayers, $terbitFallback, $timezone) {
            $dbItem = $dbPrayers->get($item['key']);
            $adhanTime = $item['key'] === 'terbit'
                ? ($dbItem?->adhan_time ?? $terbitFallback)
                : ($dbItem?->adhan_time ?? '--:--');

            $iqamahTime = $item['is_prayer'] && $item['iqamah_minutes'] > 0
                ? ($this->calculateIqamah($adhanTime, $item['iqamah_minutes'], $timezone) ?? $dbItem?->iqamah_time)
                : null;

            return [
                'id' => $dbItem?->id ?? ($index + 1),
                'key' => $item['key'],
                'prayer_name' => $item['label'],
                'adhan_time' => $adhanTime,
                'iqamah_time' => $iqamahTime,
                'iqamah_minutes' => $item['iqamah_minutes'],
                'is_prayer' => $item['is_prayer'],
                'notes' => $dbItem?->notes,
                'sort_order' => $index + 1,
                'is_active' => true,
            ];
        });

        return [
            'prayers' => $fallbackPrayers,
            'meta' => [
                'source' => 'fallback',
                'location' => 'Kab. Majalengka, Jawa Barat',
                'date_label' => $now->format('d/m/Y'),
            ],
        ];
    }

    protected function calculateIqamah(string $adhanTime, int $minutes, string $timezone = 'Asia/Jakarta'): ?string
    {
        if (! preg_match('/^\d{2}:\d{2}$/', $adhanTime)) {
            return null;
        }

        return Carbon::createFromFormat('H:i', $adhanTime, $timezone)
            ->addMinutes($minutes)
            ->format('H:i');
    }
}
