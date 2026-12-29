<?php

namespace Tests\Feature;

use App\Models\Student;
use App\Models\TpqClass;
use App\Models\User;
use App\Models\Volunteer;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MissiConnectPhaseFourTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_can_submit_volunteer_collaboration_and_tpq_registration(): void
    {
        $this->get('/community/apply')->assertStatus(200);
        $this->get('/tpq/register')->assertStatus(200);

        $this->post('/community/apply', [
            'mode' => 'volunteer',
            'full_name' => 'Farhan Maulana',
            'email' => 'farhan@example.com',
            'phone' => '081234567890',
            'preferred_division' => 'Media & Dokumentasi',
        ])->assertRedirect();

        $this->assertDatabaseHas('volunteers', [
            'email' => 'farhan@example.com',
            'status' => 'pending',
        ]);

        $this->post('/community/apply', [
            'mode' => 'collaborate',
            'organization_name' => 'Karang Taruna Sindang',
            'contact_name' => 'Rudi',
            'email' => 'rudi@example.com',
            'phone' => '085612345678',
            'collaboration_type' => 'Bakti Sosial',
            'proposal_summary' => 'Bersih masjid dan santunan warga.',
        ])->assertRedirect();

        $this->assertDatabaseHas('collaborations', [
            'organization_name' => 'Karang Taruna Sindang',
            'status' => 'pending',
        ]);

        $this->post('/tpq/register', [
            'student_name' => 'Aisyah Putri',
            'gender' => 'P',
            'birth_date' => '2018-05-10',
            'level' => 'Iqro 1-3',
            'parent_name' => 'Bapak Hendra',
            'parent_phone' => '081344556677',
            'relationship' => 'Ayah',
            'address' => 'Garawastu, Majalengka',
        ])->assertRedirect();

        $student = Student::query()->where('full_name', 'Aisyah Putri')->firstOrFail();
        $this->assertEquals('pending', $student->status);
        $this->assertCount(1, $student->parents);
    }

    public function test_tpq_portal_enforces_parent_and_teacher_authorization(): void
    {
        $this->get('/tpq/portal')->assertRedirect('/login');

        $parentUser = User::query()->where('email', 'wali@missiconnect.id')->firstOrFail();
        $teacherUser = User::query()->where('email', 'ustadz@missiconnect.id')->firstOrFail();

        $assignedClass = TpqClass::query()->firstOrFail();
        $enrolledStudent = $assignedClass->students()->firstOrFail();

        // Create another unassigned class
        $otherClass = TpqClass::query()->create([
            'name' => 'Kelas Tahfidz Khusus',
            'level' => 'Tahfidz',
            'schedule_text' => 'Sabtu 08.00',
            'capacity' => 15,
            'status' => 'active',
        ]);

        // Parent can view portal (sees linked child) but CANNOT submit attendance
        $this->actingAs($parentUser)
            ->get('/tpq/portal')
            ->assertStatus(200)
            ->assertSee('Zayd Pratama');

        $this->actingAs($parentUser)
            ->post("/tpq/portal/classes/{$assignedClass->id}/attendance", [
                'attendance_date' => now()->toDateString(),
                'records' => [
                    ['student_id' => $enrolledStudent->id, 'status' => 'present'],
                ],
            ])
            ->assertStatus(403);

        // Teacher can record attendance & learning progress for assigned class
        $this->actingAs($teacherUser)
            ->post("/tpq/portal/classes/{$assignedClass->id}/attendance", [
                'attendance_date' => now()->toDateString(),
                'records' => [
                    ['student_id' => $enrolledStudent->id, 'status' => 'present', 'notes' => 'Lancar'],
                ],
            ])
            ->assertRedirect();

        $this->actingAs($teacherUser)
            ->post("/tpq/portal/classes/{$assignedClass->id}/learning-records", [
                'student_id' => $enrolledStudent->id,
                'recorded_date' => now()->toDateString(),
                'material' => 'Iqro 5 Hal. 20',
                'progress_status' => 'excellent',
            ])
            ->assertRedirect();

        // Teacher CANNOT manage a class they are not assigned to
        $this->actingAs($teacherUser)
            ->post("/tpq/portal/classes/{$otherClass->id}/attendance", [
                'attendance_date' => now()->toDateString(),
                'records' => [
                    ['student_id' => $enrolledStudent->id, 'status' => 'present'],
                ],
            ])
            ->assertStatus(403);
    }

    public function test_admin_can_manage_community_and_tpq(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->firstOrFail();

        $this->actingAs($admin)->get('/admin/community')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/tpq')->assertStatus(200);

        $volunteer = Volunteer::query()->firstOrFail();
        $this->actingAs($admin)
            ->put("/admin/community/volunteers/{$volunteer->id}", [
                'status' => 'active',
                'admin_notes' => 'Aktif di tim media.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('volunteers', [
            'id' => $volunteer->id,
            'status' => 'active',
        ]);

        $student = Student::query()->firstOrFail();
        $class = TpqClass::query()->firstOrFail();

        $this->actingAs($admin)
            ->put("/admin/tpq/students/{$student->id}", [
                'status' => 'active',
                'level' => 'Al-Qur\'an',
                'tpq_class_id' => $class->id,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('students', [
            'id' => $student->id,
            'level' => 'Al-Qur\'an',
        ]);
    }
}
