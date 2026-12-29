<?php

namespace Tests\Feature;

use App\Models\Campaign;
use App\Models\Donation;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MissiConnectPhaseThreeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_can_submit_donation_and_only_verified_donations_count_toward_total(): void
    {
        Storage::fake('local');

        $campaign = Campaign::query()->where('slug', 'wakaf-jariyah-ruang-belajar-tpq')->firstOrFail();
        $initialVerifiedAmount = $campaign->verified_amount;

        $this->get("/contribute/{$campaign->slug}")->assertStatus(200);
        $this->get('/donations/track')->assertStatus(200);

        $proof = UploadedFile::fake()->image('bukti-transfer.jpg');

        $response = $this->post("/contribute/{$campaign->slug}/donate", [
            'donor_name' => 'Fulanah Majalengka',
            'donor_email' => 'fulanah@example.com',
            'donor_phone' => '081234567890',
            'is_anonymous' => true,
            'amount' => 250000,
            'payment_method' => 'qris',
            'payment_reference' => 'QRIS-998877',
            'notes' => 'Semoga berkah.',
            'evidence_file' => $proof,
        ]);

        $donation = Donation::query()->where('payment_reference', 'QRIS-998877')->firstOrFail();
        $this->assertEquals('pending', $donation->status);
        $this->assertNotNull($donation->evidence_path);
        Storage::disk('local')->assertExists($donation->evidence_path);

        // Pending donation must NOT increment public verified_amount
        $campaign->refresh();
        $this->assertEquals($initialVerifiedAmount, $campaign->verified_amount);

        $response->assertRedirect(route('donations.show', $donation->donation_code));
        $this->get("/donations/track/{$donation->donation_code}")
            ->assertStatus(200)
            ->assertSee('Hamba Allah');

        // Admin verifies the donation -> verified_amount increases
        $admin = User::query()->where('email', 'admin@missiconnect.id')->firstOrFail();

        $this->actingAs($admin)
            ->get("/admin/donations/{$donation->id}/evidence")
            ->assertStatus(200);

        $this->actingAs($admin)
            ->put("/admin/donations/{$donation->id}/verify", [
                'status' => 'verified',
                'notes' => 'Dana masuk ke QRIS Masjid.',
            ])
            ->assertRedirect();

        $campaign->refresh();
        $this->assertEquals($initialVerifiedAmount + 250000, $campaign->verified_amount);
        $this->assertDatabaseHas('donation_verifications', [
            'donation_id' => $donation->id,
            'from_status' => 'pending',
            'to_status' => 'verified',
        ]);
    }

    public function test_admin_can_manage_campaigns_updates_and_export_donation_csv(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->firstOrFail();

        $this->actingAs($admin)->get('/admin/donations')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/campaigns')->assertStatus(200);

        $this->actingAs($admin)
            ->post('/admin/campaigns', [
                'title' => 'Renovasi Tempat Wudhu',
                'category' => 'Pembangunan Fasilitas',
                'summary' => 'Perbaikan keran dan lantai anti-slip.',
                'description' => 'Program peningkatan kenyamanan jamaah saat berwudhu.',
                'target_amount' => 15000000,
                'status' => 'active',
                'is_featured' => false,
                'bank_name' => 'BSI',
                'account_number' => '7100202699',
                'account_name' => 'Masjid Missi Islam',
            ])
            ->assertRedirect();

        $campaign = Campaign::query()->where('title', 'Renovasi Tempat Wudhu')->firstOrFail();

        $this->actingAs($admin)
            ->post("/admin/campaigns/{$campaign->id}/updates", [
                'title' => 'Mulai Pekerjaan Lantai',
                'content' => 'Pemasangan keramik anti-slip sudah berjalan 50%.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('campaign_updates', [
            'campaign_id' => $campaign->id,
            'title' => 'Mulai Pekerjaan Lantai',
        ]);

        // Rejection requires reason
        $donation = Donation::query()->firstOrFail();
        $this->actingAs($admin)
            ->put("/admin/donations/{$donation->id}/verify", [
                'status' => 'rejected',
            ])
            ->assertSessionHasErrors('rejection_reason');

        // Export CSV
        $export = $this->actingAs($admin)->get('/admin/donations/export');
        $export->assertStatus(200);
        $this->assertStringContainsString('text/csv', (string) $export->headers->get('content-type'));
        $this->assertStringContainsString($donation->donation_code, $export->streamedContent());
    }

    public function test_non_admin_cannot_access_donation_admin_or_private_evidence(): void
    {
        $regularUser = User::factory()->create();
        $parentRole = Role::query()->where('slug', 'parent')->firstOrFail();
        $regularUser->roles()->attach($parentRole->id);

        $donation = Donation::query()->firstOrFail();

        $this->actingAs($regularUser)->get('/admin/donations')->assertStatus(403);
        $this->actingAs($regularUser)->get('/admin/campaigns')->assertStatus(403);
        $this->actingAs($regularUser)->get("/admin/donations/{$donation->id}/evidence")->assertStatus(403);
    }
}
