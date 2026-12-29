<?php

namespace Database\Seeders;

use App\Models\Campaign;
use App\Models\CampaignUpdate;
use App\Models\Donation;
use App\Models\DonationVerification;
use App\Models\User;
use Illuminate\Database\Seeder;

class PhaseThreeSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->first();

        $wakaf = Campaign::query()->where('slug', 'wakaf-jariyah-ruang-belajar-tpq')->first();
        $jumat = Campaign::query()->where('slug', 'program-rutin-jumat-berbagi')->first();
        $operasional = Campaign::query()->where('slug', 'operasional-pemeliharaan-masjid')->first();

        if ($wakaf) {
            CampaignUpdate::query()->firstOrCreate(
                ['campaign_id' => $wakaf->id, 'title' => 'Pengadaan Bahan Bangunan Tahap Awal'],
                [
                    'author_id' => $admin?->id,
                    'content' => 'Alhamdulillah, dana wakaf tahap pertama telah digunakan untuk pembelian material lantai, kusen kayu ramah anak, dan perbaikan ventilasi ruang belajar TPQ.',
                    'published_at' => now()->subDays(5),
                ]
            );

            $d1 = Donation::query()->firstOrCreate(
                ['donation_code' => 'DON-DEMO-WKF01'],
                [
                    'campaign_id' => $wakaf->id,
                    'donor_name' => 'Keluarga H. Abdullah (Demo)',
                    'donor_email' => 'abdullah.demo@example.com',
                    'donor_phone' => '081234000111',
                    'is_anonymous' => false,
                    'amount' => 48500000,
                    'payment_method' => 'bank_transfer',
                    'payment_reference' => 'BSI-TRF-20261201',
                    'notes' => 'Semoga menjadi amal jariyah untuk pendidikan santri TPQ.',
                    'status' => 'verified',
                    'verified_at' => now()->subDays(6),
                    'verified_by' => $admin?->id,
                ]
            );

            DonationVerification::query()->firstOrCreate(
                ['donation_id' => $d1->id, 'to_status' => 'verified'],
                [
                    'reviewer_id' => $admin?->id,
                    'from_status' => 'pending',
                    'notes' => 'Mutasi rekening BSI terkonfirmasi.',
                ]
            );

            Donation::query()->firstOrCreate(
                ['donation_code' => 'DON-DEMO-WKF02'],
                [
                    'campaign_id' => $wakaf->id,
                    'donor_name' => 'Siti Aminah (Demo)',
                    'donor_email' => 'siti.demo@example.com',
                    'donor_phone' => '085211000222',
                    'is_anonymous' => true,
                    'amount' => 500000,
                    'payment_method' => 'qris',
                    'payment_reference' => 'QRIS-20261228',
                    'notes' => 'Mohon doa kesehatan keluarga.',
                    'status' => 'pending',
                ]
            );

            $wakaf->recalculateVerifiedAmount();
        }

        if ($jumat) {
            CampaignUpdate::query()->firstOrCreate(
                ['campaign_id' => $jumat->id, 'title' => 'Penyaluran 220 Paket Jum\'at Berbagi'],
                [
                    'author_id' => $admin?->id,
                    'content' => 'Sebanyak 220 paket makanan sehat dan bergizi telah disalurkan kepada jamaah shalat Jumat, pekerja harian, dan warga sekitar masjid.',
                    'published_at' => now()->subDays(3),
                ]
            );

            $d2 = Donation::query()->firstOrCreate(
                ['donation_code' => 'DON-DEMO-JMT01'],
                [
                    'campaign_id' => $jumat->id,
                    'donor_name' => 'Komunitas Pengusaha Muslim Majalengka (Demo)',
                    'donor_email' => 'kpm.demo@example.com',
                    'donor_phone' => '081399887766',
                    'is_anonymous' => false,
                    'amount' => 12750000,
                    'payment_method' => 'qris',
                    'payment_reference' => 'QRIS-20261215',
                    'status' => 'verified',
                    'verified_at' => now()->subDays(4),
                    'verified_by' => $admin?->id,
                ]
            );

            DonationVerification::query()->firstOrCreate(
                ['donation_id' => $d2->id, 'to_status' => 'verified'],
                [
                    'reviewer_id' => $admin?->id,
                    'from_status' => 'review',
                    'notes' => 'Dana masuk ke kas Jum\'at Berbagi.',
                ]
            );

            $jumat->recalculateVerifiedAmount();
        }

        if ($operasional) {
            $d3 = Donation::query()->firstOrCreate(
                ['donation_code' => 'DON-DEMO-OPR01'],
                [
                    'campaign_id' => $operasional->id,
                    'donor_name' => 'Jamaah Masjid Missi Islam (Demo)',
                    'donor_email' => 'jamaah.demo@example.com',
                    'is_anonymous' => true,
                    'amount' => 18200000,
                    'payment_method' => 'bank_transfer',
                    'payment_reference' => 'BSI-OPR-20261210',
                    'status' => 'verified',
                    'verified_at' => now()->subDays(7),
                    'verified_by' => $admin?->id,
                ]
            );

            DonationVerification::query()->firstOrCreate(
                ['donation_id' => $d3->id, 'to_status' => 'verified'],
                [
                    'reviewer_id' => $admin?->id,
                    'from_status' => 'pending',
                    'notes' => 'Terverifikasi oleh bendahara masjid.',
                ]
            );

            $operasional->recalculateVerifiedAmount();
        }
    }
}
