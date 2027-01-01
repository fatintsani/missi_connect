<?php

namespace Tests\Feature;

use App\Models\Campaign;
use App\Models\Program;
use App\Models\Role;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class BulkImportExportTest extends TestCase
{
    use RefreshDatabase;

    protected function createAdminUser(): User
    {
        $role = Role::query()->firstOrCreate(
            ['slug' => 'super-admin'],
            ['name' => 'Super Admin', 'description' => 'Full admin access']
        );

        $user = User::factory()->create([
            'email' => 'admin@missiconnect.test',
            'username' => 'admin_'.uniqid(),
        ]);
        $user->roles()->attach($role->id);

        return $user;
    }

    protected function makeCsvUpload(string $filename, string $content): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($filename, $content);
    }

    public function test_non_admin_cannot_access_bulk_import_or_export_routes(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/admin/tpq/students/export')->assertForbidden();
        $this->actingAs($user)->get('/admin/tpq/students/template')->assertForbidden();
        $this->actingAs($user)->post('/admin/tpq/students/import')->assertForbidden();
    }

    public function test_admin_can_download_templates_and_import_and_export_tpq_data(): void
    {
        $admin = $this->createAdminUser();

        $this->actingAs($admin)->get('/admin/tpq/teachers/template')->assertOk();
        $this->actingAs($admin)->get('/admin/tpq/classes/template')->assertOk();
        $this->actingAs($admin)->get('/admin/tpq/students/template')->assertOk();

        // Import teachers (comma-delimited)
        $teachersCsv = "full_name,phone,specialization,user_email,status\nUstadz Hasan,08123456789,Tahfidz,,active\n";
        $this->actingAs($admin)
            ->post('/admin/tpq/teachers/import', ['file' => $this->makeCsvUpload('teachers.csv', $teachersCsv)])
            ->assertRedirect()
            ->assertSessionHas('success');
        $this->assertDatabaseHas('teachers', ['full_name' => 'Ustadz Hasan']);

        // Import classes (linked to teacher)
        $classesCsv = "name,level,teacher_name,schedule_text,room,capacity,status\nKelas Iqro A,Iqro 1-3,Ustadz Hasan,Senin 16:00,Ruang 1,20,active\n";
        $this->actingAs($admin)
            ->post('/admin/tpq/classes/import', ['file' => $this->makeCsvUpload('classes.csv', $classesCsv)])
            ->assertRedirect()
            ->assertSessionHas('success');
        $this->assertDatabaseHas('tpq_classes', ['name' => 'Kelas Iqro A']);

        // Import students using semicolon delimiter (Indonesian Excel style) + UTF-8 BOM
        $studentsCsv = "\xEF\xBB\xBFfull_name;nickname;gender;birth_date;level;status;class_name;parent_name;parent_phone;parent_email;relationship;notes\n"
            ."Zaid Kecil;Zaid;L;2018-05-10;Iqro 1-3;active;Kelas Iqro A;Ayah Zaid;081234567890;ayahzaid@example.com;Ayah;Catatan\n";

        $this->actingAs($admin)
            ->post('/admin/tpq/students/import', ['file' => $this->makeCsvUpload('students.csv', $studentsCsv)])
            ->assertRedirect()
            ->assertSessionHas('success');

        $student = Student::query()->where('full_name', 'Zaid Kecil')->firstOrFail();
        $this->assertSame(1, $student->classes()->count());
        $this->assertSame(1, $student->parents()->count());
        $this->assertDatabaseHas('users', ['email' => 'ayahzaid@example.com']);

        $exportResponse = $this->actingAs($admin)->get('/admin/tpq/students/export');
        $exportResponse->assertOk();
        $this->assertStringContainsString('Zaid Kecil', $exportResponse->streamedContent());

        $this->assertStringContainsString('Ustadz Hasan', $this->actingAs($admin)->get('/admin/tpq/teachers/export')->streamedContent());
        $this->assertStringContainsString('Kelas Iqro A', $this->actingAs($admin)->get('/admin/tpq/classes/export')->streamedContent());
    }

    public function test_admin_can_import_registrations_donations_and_finance(): void
    {
        $admin = $this->createAdminUser();

        $program = Program::query()->create([
            'title' => 'Kajian Subuh',
            'slug' => 'kajian-subuh',
            'category' => 'Kajian',
            'summary' => 'Ringkasan',
            'description' => 'Deskripsi',
            'registration_status' => 'open',
            'status' => 'published',
        ]);

        $campaign = Campaign::query()->create([
            'title' => 'Renovasi Masjid',
            'slug' => 'renovasi-masjid',
            'category' => 'Infaq',
            'summary' => 'Ringkasan',
            'description' => 'Deskripsi',
            'target_amount' => 10000000,
            'verified_amount' => 0,
            'status' => 'active',
        ]);

        $this->actingAs($admin)->get('/admin/registrations/template')->assertOk();
        $this->actingAs($admin)->get('/admin/donations/template')->assertOk();
        $this->actingAs($admin)->get('/admin/finance/template')->assertOk();

        $regCsv = "program_slug,participant_name,participant_email,participant_phone,status,notes,admin_notes\nkajian-subuh,Budi Santoso,budi@example.com,08123456789,confirmed,Hadir,OK\n";
        $this->actingAs($admin)
            ->post('/admin/registrations/import', ['file' => $this->makeCsvUpload('reg.csv', $regCsv)])
            ->assertRedirect()
            ->assertSessionHas('success');
        $this->assertDatabaseHas('registrations', ['program_id' => $program->id, 'participant_email' => 'budi@example.com']);

        $donCsv = "campaign_slug,donor_name,donor_email,donor_phone,is_anonymous,amount,payment_method,payment_reference,status,notes\nrenovasi-masjid,Hamba Allah,donor@example.com,081234,0,350000,qris,REF123,verified,Infaq\n";
        $this->actingAs($admin)
            ->post('/admin/donations/import', ['file' => $this->makeCsvUpload('don.csv', $donCsv)])
            ->assertRedirect()
            ->assertSessionHas('success');
        $this->assertDatabaseHas('donations', ['campaign_id' => $campaign->id, 'amount' => 350000]);
        $this->assertSame(350000, $campaign->fresh()->verified_amount);

        $finCsv = "transaction_date,type,category,title,amount,reference_number,campaign_slug,description\n2026-12-30,income,Infaq & Donasi,Kotak Amal Jumat,1200000,KAS-01,,Rekap\n";
        $this->actingAs($admin)
            ->post('/admin/finance/import', ['file' => $this->makeCsvUpload('fin.csv', $finCsv)])
            ->assertRedirect()
            ->assertSessionHas('success');
        $this->assertDatabaseHas('financial_transactions', ['title' => 'Kotak Amal Jumat', 'amount' => 1200000]);
    }

    public function test_admin_can_import_and_export_community_facilities_and_users(): void
    {
        $admin = $this->createAdminUser();
        Role::query()->firstOrCreate(['slug' => 'member'], ['name' => 'Community Member']);

        foreach ([
            '/admin/community/volunteers/template',
            '/admin/community/collaborations/template',
            '/admin/facilities/template',
            '/admin/users-roles/template',
        ] as $templateUrl) {
            $this->actingAs($admin)->get($templateUrl)->assertOk();
        }

        $volCsv = "type,full_name,email,phone,age,occupation,preferred_division,availability,motivation,status\nvolunteer,Rizky,rizky@example.com,08123,22,Mahasiswa,Media & Dokumentasi,Weekend,Dakwah,approved\n";
        $this->actingAs($admin)->post('/admin/community/volunteers/import', ['file' => $this->makeCsvUpload('vol.csv', $volCsv)])->assertSessionHas('success');
        $this->assertDatabaseHas('volunteers', ['email' => 'rizky@example.com']);
        $this->assertStringContainsString('Rizky', $this->actingAs($admin)->get('/admin/community/volunteers/export')->streamedContent());

        $colCsv = "organization_name,contact_name,email,phone,collaboration_type,preferred_date,proposal_summary,status\nPemuda Masjid,Adi,adi@example.com,08123,Bakti Sosial,2027-01-15,Sembako,pending\n";
        $this->actingAs($admin)->post('/admin/community/collaborations/import', ['file' => $this->makeCsvUpload('col.csv', $colCsv)])->assertSessionHas('success');
        $this->assertDatabaseHas('collaborations', ['organization_name' => 'Pemuda Masjid']);
        $this->assertStringContainsString('Pemuda Masjid', $this->actingAs($admin)->get('/admin/community/collaborations/export')->streamedContent());

        $facCsv = "name,category,location,capacity,condition,status,notes\nAula Utama,Ruangan,Lantai 2,150,good,available,Siap pakai\n";
        $this->actingAs($admin)->post('/admin/facilities/import', ['file' => $this->makeCsvUpload('fac.csv', $facCsv)])->assertSessionHas('success');
        $this->assertDatabaseHas('facilities', ['name' => 'Aula Utama']);
        $this->assertStringContainsString('Aula Utama', $this->actingAs($admin)->get('/admin/facilities/export')->streamedContent());

        $usrCsv = "name,username,email,password,roles\nJamaah Satu,jamaahsatu,jamaah1@example.com,pass12345,member\n";
        $this->actingAs($admin)->post('/admin/users-roles/import', ['file' => $this->makeCsvUpload('usr.csv', $usrCsv)])->assertSessionHas('success');
        $this->assertDatabaseHas('users', ['email' => 'jamaah1@example.com']);
        $this->assertStringContainsString('jamaah1@example.com', $this->actingAs($admin)->get('/admin/users-roles/export')->streamedContent());
    }
}
