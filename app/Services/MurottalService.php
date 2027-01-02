<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class MurottalService
{
    public const QARI_OPTIONS = [
        '01' => 'Abdullah Al-Juhany',
        '02' => 'Abdul Muhsin Al-Qasim',
        '03' => 'Abdurrahman As-Sudais',
        '04' => 'Ibrahim Al-Dossari',
        '05' => 'Misyari Rasyid Al-Afasi',
        '06' => 'Muhammad Jibreel',
    ];

    /**
     * Fetch the full list of 114 surahs with audioFull URLs from EQuran.id v2 (cached 24h),
     * with a minimal offline fallback if unreachable.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getSurahList(): array
    {
        return Cache::remember('equran_v2_surah_list', now()->addHours(24), function () {
            try {
                $response = Http::timeout(6)->get('https://equran.id/api/v2/surat');
                if ($response->successful() && is_array($response->json('data'))) {
                    return collect($response->json('data'))
                        ->map(fn (array $item) => [
                            'nomor' => (int) ($item['nomor'] ?? 0),
                            'nama' => (string) ($item['nama'] ?? ''),
                            'namaLatin' => (string) ($item['namaLatin'] ?? ''),
                            'jumlahAyat' => (int) ($item['jumlahAyat'] ?? 0),
                            'arti' => (string) ($item['arti'] ?? ''),
                            'audioFull' => is_array($item['audioFull'] ?? null) ? $item['audioFull'] : [],
                        ])
                        ->filter(fn (array $item) => $item['nomor'] > 0)
                        ->values()
                        ->all();
                }
            } catch (\Throwable) {
                // Fall back to curated offline surah list below
            }

            return $this->getFallbackSurahs();
        });
    }

    /**
     * Build the resolved playlist for TV Display based on selected Qari and Surah numbers.
     *
     * @param  array<int, int>  $selectedSurahs
     * @return array<int, array<string, mixed>>
     */
    public function buildPlaylist(string $qariId, array $selectedSurahs = []): array
    {
        $qariCode = array_key_exists($qariId, self::QARI_OPTIONS) ? $qariId : '05';
        $qariName = self::QARI_OPTIONS[$qariCode];
        $surahs = $this->getSurahList();

        if ($selectedSurahs !== []) {
            $lookup = array_flip(array_map('intval', $selectedSurahs));
            $surahs = array_values(array_filter(
                $surahs,
                fn (array $s) => isset($lookup[(int) $s['nomor']]),
            ));
        }

        return collect($surahs)
            ->map(function (array $surah) use ($qariCode, $qariName) {
                $url = $surah['audioFull'][$qariCode] ?? $this->buildDirectUrl($qariCode, (int) $surah['nomor']);

                return [
                    'nomor' => (int) $surah['nomor'],
                    'namaLatin' => (string) $surah['namaLatin'],
                    'arti' => (string) $surah['arti'],
                    'qari' => $qariName,
                    'url' => $url,
                ];
            })
            ->values()
            ->all();
    }

    protected function buildDirectUrl(string $qariCode, int $surahNumber): string
    {
        $slugMap = [
            '01' => 'abdullah-al-juhany',
            '02' => 'abdul-muhsin-al-qasim',
            '03' => 'abdurrahman-as-sudais',
            '04' => 'ibrahim-al-dossari',
            '05' => 'misyari-rasyid-al-afasi',
            '06' => 'muhammad-jibreel',
        ];
        $slug = $slugMap[$qariCode] ?? 'misyari-rasyid-al-afasi';
        $padded = str_pad((string) $surahNumber, 3, '0', STR_PAD_LEFT);

        return "https://equran.id/public/audio/full/{$slug}/{$padded}.mp3";
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function getFallbackSurahs(): array
    {
        $defaults = [
            ['nomor' => 1, 'nama' => 'الفاتحة', 'namaLatin' => 'Al-Fatihah', 'jumlahAyat' => 7, 'arti' => 'Pembukaan'],
            ['nomor' => 18, 'nama' => 'الكهف', 'namaLatin' => 'Al-Kahfi', 'jumlahAyat' => 110, 'arti' => 'Gua'],
            ['nomor' => 36, 'nama' => 'يس', 'namaLatin' => 'Yasin', 'jumlahAyat' => 83, 'arti' => 'Yasin'],
            ['nomor' => 55, 'nama' => 'الرحمن', 'namaLatin' => 'Ar-Rahman', 'jumlahAyat' => 78, 'arti' => 'Yang Maha Pemurah'],
            ['nomor' => 56, 'nama' => 'الواقعة', 'namaLatin' => 'Al-Waqiah', 'jumlahAyat' => 96, 'arti' => 'Hari Kiamat'],
            ['nomor' => 67, 'nama' => 'الملك', 'namaLatin' => 'Al-Mulk', 'jumlahAyat' => 30, 'arti' => 'Kerajaan'],
            ['nomor' => 78, 'nama' => 'النبإ', 'namaLatin' => 'An-Naba', 'jumlahAyat' => 40, 'arti' => 'Berita Besar'],
            ['nomor' => 112, 'nama' => 'الإخلاص', 'namaLatin' => 'Al-Ikhlas', 'jumlahAyat' => 4, 'arti' => 'Ikhlas'],
            ['nomor' => 113, 'nama' => 'الفلق', 'namaLatin' => 'Al-Falaq', 'jumlahAyat' => 5, 'arti' => 'Subuh'],
            ['nomor' => 114, 'nama' => 'الناس', 'namaLatin' => 'An-Nas', 'jumlahAyat' => 6, 'arti' => 'Manusia'],
        ];

        return array_map(fn (array $s) => [
            ...$s,
            'audioFull' => [],
        ], $defaults);
    }
}
