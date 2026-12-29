<?php

namespace Database\Seeders;

use App\Models\Facility;
use App\Models\FinancialTransaction;
use App\Models\User;
use Illuminate\Database\Seeder;

class PhaseFiveSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->first();

        $transactions = [
            [
                'transaction_code' => 'FIN-IN-DEMO01',
                'type' => 'income',
                'category' => 'Infaq & Donasi',
                'title' => 'Infaq Kotak Jumat Pekan Pertama (Demo)',
                'description' => 'Penerimaan infaq jamaah shalat Jumat.',
                'amount' => 4250000,
                'transaction_date' => now()->subDays(7)->toDateString(),
                'reference_number' => 'KAS-JMT-01',
                'recorded_by' => $admin?->id,
            ],
            [
                'transaction_code' => 'FIN-OUT-DEMO01',
                'type' => 'expense',
                'category' => 'Operasional Masjid',
                'title' => 'Tagihan Listrik & Kebersihan Bulanan (Demo)',
                'description' => 'Pembayaran utilitas utama masjid dan area wudhu.',
                'amount' => 1650000,
                'transaction_date' => now()->subDays(5)->toDateString(),
                'reference_number' => 'INV-PLN-12',
                'recorded_by' => $admin?->id,
            ],
            [
                'transaction_code' => 'FIN-OUT-DEMO02',
                'type' => 'expense',
                'category' => 'Pendidikan TPQ',
                'title' => 'Pengadaan Buku Iqro & Alat Tulis TPQ (Demo)',
                'description' => 'Perlengkapan belajar santri baru TPQ Missi Islam.',
                'amount' => 950000,
                'transaction_date' => now()->subDays(2)->toDateString(),
                'reference_number' => 'TPQ-ATK-04',
                'recorded_by' => $admin?->id,
            ],
        ];

        foreach ($transactions as $tx) {
            FinancialTransaction::query()->firstOrCreate(
                ['transaction_code' => $tx['transaction_code']],
                $tx
            );
        }

        $facilities = [
            [
                'code' => 'FAC-UTAMA01',
                'name' => 'Ruang Utama Shalat Masjid Missi',
                'category' => 'Ruang Ibadah',
                'location' => 'Lantai 1 Gedung Utama',
                'capacity' => 350,
                'condition' => 'good',
                'status' => 'available',
                'last_checked_at' => now()->subDays(3)->toDateString(),
                'notes' => 'Karpet, sound system, dan pendingin ruangan dalam kondisi prima.',
            ],
            [
                'code' => 'FAC-TPQ01',
                'name' => 'Ruang Belajar TPQ 1 & 2',
                'category' => 'Pendidikan TPQ',
                'location' => 'Sayap Timur Lantai 1',
                'capacity' => 40,
                'condition' => 'good',
                'status' => 'in_use',
                'last_checked_at' => now()->subDays(5)->toDateString(),
                'notes' => 'Digunakan rutin Senin-Sabtu sore.',
            ],
            [
                'code' => 'FAC-WUDHU01',
                'name' => 'Area Wudhu & Sanitasi Putra/Putri',
                'category' => 'Sanitasi & Wudhu',
                'location' => 'Area Samping Masjid',
                'capacity' => 24,
                'condition' => 'needs_maintenance',
                'status' => 'available',
                'last_checked_at' => now()->subDays(1)->toDateString(),
                'notes' => 'Dua keran perlu penggantian seal karet.',
            ],
        ];

        foreach ($facilities as $fac) {
            Facility::query()->firstOrCreate(['code' => $fac['code']], $fac);
        }
    }
}
