<?php

namespace Tests\Feature;

use App\Models\FormField;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MissiConnectPhaseTwoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_can_view_dynamic_registration_form_and_submit_registration(): void
    {
        $program = Program::query()->where('slug', 'kajian-rutin-majelis-ilmu')->firstOrFail();

        $this->get("/programs/{$program->slug}/register")->assertStatus(200);

        // Missing required custom fields should fail validation
        $this->post("/programs/{$program->slug}/register", [
            'participant_name' => 'Budi Santoso',
            'participant_email' => 'budi@example.com',
            'participant_phone' => '081234567890',
            'answers' => [],
        ])->assertSessionHasErrors(['answers.domisili', 'answers.sesi_kajian']);

        // Valid submission with dynamic answers
        $response = $this->post("/programs/{$program->slug}/register", [
            'participant_name' => 'Budi Santoso',
            'participant_email' => 'budi@example.com',
            'participant_phone' => '081234567890',
            'answers' => [
                'domisili' => 'Majalengka Kota',
                'sesi_kajian' => 'Ba\'da Maghrib (Rabu)',
                'akses_khusus' => 'Tidak',
            ],
            'notes' => 'Hadir bersama keluarga.',
        ]);

        $registration = Registration::query()
            ->where('participant_email', 'budi@example.com')
            ->firstOrFail();

        $this->assertEquals('pending', $registration->status);
        $this->assertEquals('Majalengka Kota', $registration->answers['domisili'] ?? null);

        $response->assertRedirect(route('registrations.show', $registration->registration_code));
        $this->get("/registrations/{$registration->registration_code}")->assertStatus(200);
    }

    public function test_quota_full_places_new_registration_on_waitlist_and_closed_program_rejects(): void
    {
        $program = Program::query()->where('slug', 'klinik-usaha-pemberdayaan-jamaah')->firstOrFail();
        $program->update(['quota' => 1, 'registration_status' => 'open']);

        // First registration takes the only slot
        $this->post("/programs/{$program->slug}/register", [
            'participant_name' => 'Peserta Pertama',
            'participant_email' => 'satu@example.com',
            'participant_phone' => '0811111111',
        ])->assertRedirect();

        $first = Registration::query()->where('participant_email', 'satu@example.com')->firstOrFail();
        $this->assertEquals('pending', $first->status);

        // Second registration goes to waitlist
        $this->post("/programs/{$program->slug}/register", [
            'participant_name' => 'Peserta Kedua',
            'participant_email' => 'dua@example.com',
            'participant_phone' => '0822222222',
        ])->assertRedirect();

        $second = Registration::query()->where('participant_email', 'dua@example.com')->firstOrFail();
        $this->assertEquals('waitlisted', $second->status);

        // Closed program rejects new submissions
        $program->update(['registration_status' => 'closed']);
        $this->post("/programs/{$program->slug}/register", [
            'participant_name' => 'Peserta Ketiga',
            'participant_email' => 'tiga@example.com',
            'participant_phone' => '0833333333',
        ])->assertSessionHasErrors('program');
    }

    public function test_admin_can_manage_form_fields_registrations_and_export_csv(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->firstOrFail();
        $program = Program::query()->where('slug', 'kajian-rutin-majelis-ilmu')->firstOrFail();

        // Create custom form field
        $this->actingAs($admin)
            ->post("/admin/programs/{$program->id}/fields", [
                'label' => 'Ukuran Kaos',
                'type' => 'select',
                'options_text' => 'M, L, XL',
                'is_required' => true,
                'sort_order' => 10,
                'is_active' => true,
            ])
            ->assertRedirect();

        $field = FormField::query()
            ->where('program_id', $program->id)
            ->where('label', 'Ukuran Kaos')
            ->firstOrFail();

        $this->assertEquals(['M', 'L', 'XL'], $field->options);

        // Update form field
        $this->actingAs($admin)
            ->put("/admin/form-fields/{$field->id}", [
                'label' => 'Ukuran Seragam',
                'type' => 'select',
                'options_text' => 'S, M, L, XL',
                'is_required' => false,
                'sort_order' => 10,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('form_fields', [
            'id' => $field->id,
            'label' => 'Ukuran Seragam',
        ]);

        // Delete form field
        $this->actingAs($admin)
            ->delete("/admin/form-fields/{$field->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('form_fields', ['id' => $field->id]);

        // Manage registrations
        $registration = Registration::query()->firstOrFail();

        $this->actingAs($admin)->get('/admin/registrations')->assertStatus(200);

        $this->actingAs($admin)
            ->put("/admin/registrations/{$registration->id}", [
                'status' => 'confirmed',
                'admin_notes' => 'Terverifikasi oleh admin.',
                'checked_in' => true,
            ])
            ->assertRedirect();

        $registration->refresh();
        $this->assertEquals('confirmed', $registration->status);
        $this->assertNotNull($registration->confirmed_at);
        $this->assertNotNull($registration->checked_in_at);

        // Export CSV
        $export = $this->actingAs($admin)->get('/admin/registrations/export');
        $export->assertStatus(200);
        $this->assertStringContainsString('text/csv', (string) $export->headers->get('content-type'));
        $content = $export->streamedContent();
        $this->assertStringContainsString($registration->registration_code, $content);
    }

    public function test_non_admin_cannot_access_phase_two_admin_endpoints(): void
    {
        $regularUser = User::factory()->create();
        $parentRole = Role::query()->where('slug', 'parent')->firstOrFail();
        $regularUser->roles()->attach($parentRole->id);

        $this->actingAs($regularUser)
            ->get('/admin/registrations')
            ->assertStatus(403);

        $this->actingAs($regularUser)
            ->get('/admin/registrations/export')
            ->assertStatus(403);
    }
}
