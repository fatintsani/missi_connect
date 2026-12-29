<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\FormField;
use App\Models\Program;
use App\Models\Registration;
use Illuminate\Database\Seeder;

class PhaseTwoSeeder extends Seeder
{
    public function run(): void
    {
        $kajian = Program::query()->where('slug', 'kajian-rutin-majelis-ilmu')->first();
        $youth = Program::query()->where('slug', 'missi-youth-circle')->first();
        $klinik = Program::query()->where('slug', 'klinik-usaha-pemberdayaan-jamaah')->first();

        if ($kajian) {
            $kajian->update([
                'quota' => 120,
                'registration_deadline' => now()->addMonths(2),
            ]);

            $fields = [
                [
                    'label' => 'Asal Kecamatan / Domisili',
                    'name' => 'domisili',
                    'type' => 'text',
                    'placeholder' => 'Contoh: Sindang, Majalengka',
                    'is_required' => true,
                    'sort_order' => 1,
                ],
                [
                    'label' => 'Sesi Kajian yang Diminati',
                    'name' => 'sesi_kajian',
                    'type' => 'select',
                    'options' => ['Ba\'da Maghrib (Rabu)', 'Ahad Pagi', 'Keduanya'],
                    'is_required' => true,
                    'sort_order' => 2,
                ],
                [
                    'label' => 'Butuh Akses Ramah Kursi Roda / Lansia?',
                    'name' => 'akses_khusus',
                    'type' => 'radio',
                    'options' => ['Tidak', 'Ya, mohon disiapkan'],
                    'is_required' => false,
                    'sort_order' => 3,
                ],
            ];

            foreach ($fields as $field) {
                FormField::query()->updateOrCreate(
                    ['program_id' => $kajian->id, 'name' => $field['name']],
                    [...$field, 'is_active' => true]
                );
            }

            Registration::query()->firstOrCreate(
                ['registration_code' => 'REG-DEMO-KAJ01'],
                [
                    'program_id' => $kajian->id,
                    'participant_name' => 'Hendra Wijaya (Demo)',
                    'participant_email' => 'hendra.demo@example.com',
                    'participant_phone' => '081223344556',
                    'status' => 'confirmed',
                    'answers' => [
                        'domisili' => 'Sindang, Majalengka',
                        'sesi_kajian' => 'Ba\'da Maghrib (Rabu)',
                        'akses_khusus' => 'Tidak',
                    ],
                    'notes' => 'Data demonstrasi pendaftaran peserta.',
                    'confirmed_at' => now()->subDays(2),
                ]
            );
        }

        if ($youth) {
            $youth->update([
                'quota' => 45,
                'registration_deadline' => now()->addWeeks(3),
            ]);

            $youthFields = [
                [
                    'label' => 'Usia',
                    'name' => 'usia',
                    'type' => 'number',
                    'placeholder' => '17 - 28 tahun',
                    'is_required' => true,
                    'sort_order' => 1,
                ],
                [
                    'label' => 'Minat Kontribusi',
                    'name' => 'minat_kontribusi',
                    'type' => 'select',
                    'options' => ['Media & Dokumentasi', 'Event & Kepanitiaan', 'Mentoring Pelajar', 'Logistik Masjid'],
                    'is_required' => true,
                    'sort_order' => 2,
                ],
                [
                    'label' => 'Instansi / Sekolah / Kampus',
                    'name' => 'instansi',
                    'type' => 'text',
                    'placeholder' => 'Contoh: SMA / Universitas / Umum',
                    'is_required' => false,
                    'sort_order' => 3,
                ],
            ];

            foreach ($youthFields as $field) {
                FormField::query()->updateOrCreate(
                    ['program_id' => $youth->id, 'name' => $field['name']],
                    [...$field, 'is_active' => true]
                );
            }

            Registration::query()->firstOrCreate(
                ['registration_code' => 'REG-DEMO-YTH01'],
                [
                    'program_id' => $youth->id,
                    'participant_name' => 'Nadia Rahmawati (Demo)',
                    'participant_email' => 'nadia.demo@example.com',
                    'participant_phone' => '085711223344',
                    'status' => 'pending',
                    'answers' => [
                        'usia' => '21',
                        'minat_kontribusi' => 'Media & Dokumentasi',
                        'instansi' => 'Universitas Majalengka',
                    ],
                    'notes' => 'Siap aktif di kegiatan akhir pekan.',
                ]
            );
        }

        if ($klinik) {
            $klinik->update(['quota' => 30]);
        }

        $kajianEvent = Event::query()->where('slug', 'kajian-tematik-menata-hati')->first();
        if ($kajianEvent) {
            $kajianEvent->update(['quota' => 150]);
        }
    }
}
