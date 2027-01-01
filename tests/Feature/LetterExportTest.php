<?php

namespace Tests\Feature;

use App\Models\Campaign;
use App\Models\Donation;
use App\Models\Facility;
use App\Models\FinancialTransaction;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Role;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LetterExportTest extends TestCase
{
    use RefreshDatabase;

    protected function createAdminUser(): User
    {
        $role = Role::query()->firstOrCreate(
            ['slug' => 'super-admin'],
            ['name' => 'Super Admin', 'description' => 'Full admin access']
        );

        $user = User::factory()->create([
            'name' => 'Admin Missi',
            'email' => 'admin-letter@missiconnect.test',
            'username' => 'admin_letter_'.uniqid(),
        ]);
        $user->roles()->attach($role->id);

        return $user;
    }

    public function test_non_admin_cannot_access_letter_exports(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/admin/tpq/students/letter')->assertForbidden();
        $this->actingAs($user)->get('/admin/donations/letter')->assertForbidden();
        $this->actingAs($user)->get('/admin/reports/letter')->assertForbidden();
    }

    public function test_all_letter_export_routes_render_sliced_letterhead_and_data(): void
    {
        $admin = $this->createAdminUser();

        $teacher = Teacher::query()->create(['full_name' => 'Ustadz Hasan', 'status' => 'active']);
        $class = TpqClass::query()->create([
            'name' => 'Kelas Iqro A',
            'level' => 'Iqro 1-3',
            'teacher_id' => $teacher->id,
            'schedule_text' => 'Senin 16:00',
            'capacity' => 20,
            'status' => 'active',
        ]);
        Student::query()->create([
            'student_code' => Student::generateCode(),
            'full_name' => 'Zaid Santri',
            'gender' => 'L',
            'level' => 'Iqro 1-3',
            'status' => 'active',
        ]);

        $campaign = Campaign::query()->create([
            'title' => 'Kanopi Masjid',
            'slug' => 'kanopi-masjid',
            'category' => 'Pembangunan Fasilitas',
            'summary' => 'Ringkasan',
            'description' => 'Deskripsi',
            'target_amount' => 15000000,
            'verified_amount' => 500000,
            'status' => 'active',
        ]);
        Donation::query()->create([
            'donation_code' => Donation::generateCode(),
            'campaign_id' => $campaign->id,
            'donor_name' => 'Hamba Dermawan',
            'amount' => 500000,
            'payment_method' => 'qris',
            'status' => 'verified',
        ]);

        FinancialTransaction::query()->create([
            'transaction_code' => FinancialTransaction::generateCode('income'),
            'type' => 'income',
            'category' => 'Infaq & Donasi',
            'title' => 'Infaq Jumat',
            'amount' => 1000000,
            'transaction_date' => now()->toDateString(),
            'recorded_by' => $admin->id,
        ]);

        $program = Program::query()->create([
            'title' => 'Amazing Shubuh',
            'slug' => 'amazing-shubuh',
            'category' => 'Pendidikan',
            'summary' => 'Ringkasan',
            'description' => 'Deskripsi',
            'registration_status' => 'open',
            'status' => 'published',
        ]);
        Registration::query()->create([
            'registration_code' => Registration::generateCode(),
            'program_id' => $program->id,
            'participant_name' => 'Peserta Satu',
            'participant_email' => 'peserta@example.com',
            'participant_phone' => '08123456',
            'status' => 'confirmed',
        ]);

        Facility::query()->create([
            'code' => Facility::generateCode(),
            'name' => 'Aula Utama',
            'category' => 'Ruangan',
            'condition' => 'good',
            'status' => 'available',
        ]);

        $routes = [
            '/admin/tpq/students/letter' => ['TAMAN', 'Zaid Santri'],
            '/admin/tpq/classes/letter' => ['TAMAN', 'Kelas Iqro A'],
            '/admin/tpq/teachers/letter' => ['TAMAN', 'Ustadz Hasan'],
            '/admin/donations/letter' => ['Kanopi Masjid', 'Hamba Dermawan'],
            '/admin/finance/letter' => ['Infaq Jumat'],
            '/admin/registrations/letter' => ['Amazing Shubuh', 'Peserta Satu'],
            '/admin/community/volunteers/letter' => ['MASJID MISSI ISLAM'],
            '/admin/community/collaborations/letter' => ['MASJID MISSI ISLAM'],
            '/admin/facilities/letter' => ['Aula Utama'],
            '/admin/users-roles/letter' => ['Admin Missi'],
            '/admin/reports/letter' => ['Laporan Ringkasan Eksekutif MissiConnect'],
        ];

        foreach ($routes as $url => $expectedStrings) {
            $response = $this->actingAs($admin)->get($url);
            $response->assertOk();
            $response->assertSee('Jl. Sinom Rahayu, Blok Sabtu, Desa Garawastu', false);
            $response->assertSee('tpqmissiislam', false);
            $response->assertSee('+62 877-7648-8422', false);

            foreach ($expectedStrings as $str) {
                $response->assertSee($str, false);
            }
        }
    }
}
