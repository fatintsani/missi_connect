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
        $now = Carbon::now('Asia/Jakarta');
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

        $mapping = [
            ['key' => 'subuh', 'label' => 'Subuh', 'iqamah_minutes' => 10],
            ['key' => 'dzuhur', 'label' => 'Dzuhur', 'iqamah_minutes' => 10],
            ['key' => 'ashar', 'label' => 'Ashar', 'iqamah_minutes' => 10],
            ['key' => 'maghrib', 'label' => 'Maghrib', 'iqamah_minutes' => 8],
            ['key' => 'isya', 'label' => 'Isya', 'iqamah_minutes' => 10],
        ];

        $jadwal = $apiData['jadwal'] ?? null;

        if (is_array($jadwal)) {
            $prayers = collect($mapping)->map(function (array $item, int $index) use ($jadwal, $dbPrayers) {
                $adhan = $jadwal[$item['key']] ?? null;
                $dbItem = $dbPrayers->get($item['key']);

                $adhanTime = is_string($adhan) && $adhan !== '' ? $adhan : ($dbItem?->adhan_time ?? '--:--');
                $iqamahTime = $this->calculateIqamah($adhanTime, $item['iqamah_minutes'])
                    ?? $dbItem?->iqamah_time;

                return [
                    'id' => $dbItem?->id ?? ($index + 1),
                    'prayer_name' => $item['label'],
                    'adhan_time' => $adhanTime,
                    'iqamah_time' => $iqamahTime,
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

        $fallbackPrayers = $dbPrayers->values()->map(fn (PrayerSchedule $p) => [
            'id' => $p->id,
            'prayer_name' => $p->prayer_name,
            'adhan_time' => $p->adhan_time,
            'iqamah_time' => $p->iqamah_time,
            'notes' => $p->notes,
            'sort_order' => $p->sort_order,
            'is_active' => $p->is_active,
        ]);

        return [
            'prayers' => $fallbackPrayers,
            'meta' => [
                'source' => 'fallback',
                'location' => 'Kab. Majalengka, Jawa Barat',
                'date_label' => $now->format('d/m/Y'),
            ],
        ];
    }

    protected function calculateIqamah(string $adhanTime, int $minutes): ?string
    {
        if (! preg_match('/^\d{2}:\d{2}$/', $adhanTime)) {
            return null;
        }

        return Carbon::createFromFormat('H:i', $adhanTime, 'Asia/Jakarta')
            ->addMinutes($minutes)
            ->format('H:i');
    }
}
