<?php

namespace Tests\Feature;

use App\Mail\ActivityNotificationMail;
use App\Mail\TpqParentAccountMail;
use App\Mail\WelcomeAccountMail;
use App\Models\Campaign;
use App\Models\Collaboration;
use App\Models\Donation;
use App\Models\Enrollment;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Role;
use App\Models\Setting;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqClass;
use App\Models\User;
use App\Models\Volunteer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class MailNotificationIntegrationTest extends TestCase
{
    use RefreshDatabase;

    protected function createAdminUser(string $email = 'admin@missiconnect.test'): User
    {
        $role = Role::query()->firstOrCreate(
            ['slug' => 'super-admin'],
            ['name' => 'Super Admin', 'description' => 'Full admin access']
        );

        $user = User::factory()->create([
            'email' => $email,
            'username' => 'superadmin_'.uniqid(),
        ]);
        $user->roles()->attach($role->id);

        Setting::setValue('email', 'masjid@missiconnect.test', 'contact');

        return $user;
    }

    public function test_user_registration_and_admin_created_account_send_welcome_mail_using_main_layout(): void
    {
        Mail::fake();

        $this->post('/register', [
            'name' => 'Ahmad Fauzi',
            'username' => 'ahmadfauzi',
            'email' => 'ahmad@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertRedirect('/login');

        Mail::assertSent(WelcomeAccountMail::class, function (WelcomeAccountMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('ahmad@example.com')
                && str_contains($html, 'MissiConnect')
                && str_contains($html, 'Masjid Missi Islam Majalengka')
                && str_contains($html, 'Ahmad Fauzi');
        });

        $admin = $this->createAdminUser();
        $memberRole = Role::query()->firstOrCreate(['slug' => 'member'], ['name' => 'Community Member']);

        $this->actingAs($admin)
            ->post('/admin/users-roles', [
                'name' => 'Siti Aminah',
                'username' => 'sitiaminah',
                'email' => 'siti@example.com',
                'password' => 'secret1234',
                'role_ids' => [$memberRole->id],
            ])
            ->assertRedirect();

        Mail::assertSent(WelcomeAccountMail::class, function (WelcomeAccountMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('siti@example.com')
                && $mail->createdByAdmin === true
                && str_contains($html, 'secret1234')
                && str_contains($html, 'Masjid Missi Islam Majalengka');
        });
    }

    public function test_program_registration_and_status_update_send_mails_to_participant_and_admin(): void
    {
        Mail::fake();
        $admin = $this->createAdminUser();

        $program = Program::query()->create([
            'title' => 'Kajian Subuh Akbar',
            'slug' => 'kajian-subuh-akbar',
            'category' => 'Kajian',
            'summary' => 'Kajian rutin',
            'description' => 'Deskripsi kajian',
            'registration_status' => 'open',
            'quota' => 50,
            'status' => 'published',
        ]);

        $this->post("/programs/{$program->slug}/register", [
            'participant_name' => 'Budi Santoso',
            'participant_email' => 'budi@example.com',
            'participant_phone' => '08123456789',
        ])->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, function (ActivityNotificationMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('budi@example.com')
                && str_contains($html, 'Kajian Subuh Akbar')
                && str_contains($html, 'Masjid Missi Islam Majalengka');
        });

        Mail::assertSent(ActivityNotificationMail::class, function (ActivityNotificationMail $mail) use ($admin) {
            return $mail->hasTo($admin->email) && $mail->hasTo('masjid@missiconnect.test');
        });

        $registration = Registration::query()->firstOrFail();

        Mail::fake();
        $this->actingAs($admin)
            ->put("/admin/registrations/{$registration->id}", [
                'status' => 'confirmed',
                'admin_notes' => 'Silakan hadir 15 menit lebih awal.',
            ])
            ->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, function (ActivityNotificationMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('budi@example.com')
                && str_contains($html, 'Dikonfirmasi')
                && str_contains($html, 'Silakan hadir 15 menit lebih awal.');
        });
    }

    public function test_donation_submission_and_verification_send_mails(): void
    {
        Mail::fake();
        $admin = $this->createAdminUser();

        $campaign = Campaign::query()->create([
            'title' => 'Renovasi Masjid',
            'slug' => 'renovasi-masjid',
            'category' => 'Infaq',
            'summary' => 'Renovasi atap masjid',
            'description' => 'Detail renovasi',
            'target_amount' => 10000000,
            'verified_amount' => 0,
            'status' => 'active',
        ]);

        $this->post("/contribute/{$campaign->slug}/donate", [
            'donor_name' => 'Hamba Dermawan',
            'donor_email' => 'donatur@example.com',
            'donor_phone' => '08123456789',
            'amount' => 250000,
            'payment_method' => 'qris',
        ])->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('donatur@example.com'));
        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo($admin->email));

        $donation = Donation::query()->firstOrFail();

        Mail::fake();
        $this->actingAs($admin)
            ->put("/admin/donations/{$donation->id}/verify", [
                'status' => 'verified',
                'notes' => 'Dana sudah masuk rekening.',
            ])
            ->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, function (ActivityNotificationMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('donatur@example.com')
                && str_contains($html, 'Terverifikasi');
        });
    }

    public function test_community_volunteer_collaboration_and_contact_send_mails(): void
    {
        Mail::fake();
        $admin = $this->createAdminUser();

        $this->post('/community/apply', [
            'mode' => 'volunteer',
            'full_name' => 'Relawan Satu',
            'email' => 'relawan@example.com',
            'phone' => '0811111111',
            'preferred_division' => 'Media & Dokumentasi',
        ])->assertRedirect();

        $this->post('/community/apply', [
            'mode' => 'collaborate',
            'organization_name' => 'Komunitas Pemuda',
            'contact_name' => 'Ketua Pemuda',
            'email' => 'pemuda@example.com',
            'phone' => '0822222222',
            'collaboration_type' => 'Bakti Sosial',
            'proposal_summary' => 'Bakti sosial bersama warga.',
        ])->assertRedirect();

        $this->post('/contact', [
            'name' => 'Pengunjung Web',
            'email' => 'pengunjung@example.com',
            'subject' => 'Tanya Jadwal Kajian',
            'message' => 'Kapan kajian pekan ini dilaksanakan?',
        ])->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('relawan@example.com'));
        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('pemuda@example.com'));
        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('pengunjung@example.com'));
        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo($admin->email), 3);

        $volunteer = Volunteer::query()->firstOrFail();
        $collaboration = Collaboration::query()->firstOrFail();

        Mail::fake();
        $this->actingAs($admin)->put("/admin/community/volunteers/{$volunteer->id}", ['status' => 'approved'])->assertRedirect();
        $this->actingAs($admin)->put("/admin/community/collaborations/{$collaboration->id}", ['status' => 'approved'])->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('relawan@example.com'));
        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('pemuda@example.com'));
    }

    public function test_tpq_registration_status_announcement_and_learning_record_send_mails(): void
    {
        Mail::fake();
        $admin = $this->createAdminUser();

        $this->post('/tpq/register', [
            'student_name' => 'Zaid Kecil',
            'gender' => 'L',
            'birth_date' => '2018-05-10',
            'level' => 'Iqro 1-3',
            'parent_name' => 'Ayah Zaid',
            'parent_phone' => '081234567890',
            'parent_email' => 'ayahzaid@example.com',
            'relationship' => 'Ayah',
            'address' => 'Majalengka',
        ])->assertRedirect();

        Mail::assertSent(TpqParentAccountMail::class, fn (TpqParentAccountMail $mail) => $mail->hasTo('ayahzaid@example.com'));
        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo($admin->email));

        $student = Student::query()->firstOrFail();

        $teacherUser = User::factory()->create(['email' => 'ustadz@example.com', 'username' => 'ustadz1']);
        $teacher = Teacher::query()->create([
            'user_id' => $teacherUser->id,
            'full_name' => 'Ustadz Hasan',
            'status' => 'active',
        ]);
        $tpqClass = TpqClass::query()->create([
            'name' => 'Kelas Iqro A',
            'level' => 'Iqro 1-3',
            'teacher_id' => $teacher->id,
            'schedule_text' => 'Senin & Rabu 16:00',
            'capacity' => 20,
            'status' => 'active',
        ]);
        Enrollment::query()->create([
            'student_id' => $student->id,
            'tpq_class_id' => $tpqClass->id,
            'enrolled_at' => now()->toDateString(),
            'status' => 'active',
        ]);

        Mail::fake();
        $this->actingAs($admin)->put("/admin/tpq/students/{$student->id}", [
            'status' => 'active',
            'level' => 'Iqro 1-3',
        ])->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('ayahzaid@example.com'));

        Mail::fake();
        $this->actingAs($admin)->post('/admin/tpq/announcements', [
            'title' => 'Libur Awal Ramadhan',
            'content' => 'Kegiatan TPQ diliburkan sementara.',
            'target_audience' => 'parents',
        ])->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('ayahzaid@example.com'));
        Mail::assertNotSent(ActivityNotificationMail::class, fn (ActivityNotificationMail $mail) => $mail->hasTo('ustadz@example.com'));

        Mail::fake();
        $this->actingAs($admin)->post("/tpq/portal/classes/{$tpqClass->id}/learning-records", [
            'student_id' => $student->id,
            'recorded_date' => now()->toDateString(),
            'material' => 'Iqro 1 Halaman 12',
            'progress_status' => 'excellent',
            'notes' => 'Bacaan sudah sangat baik.',
        ])->assertRedirect();

        Mail::assertSent(ActivityNotificationMail::class, function (ActivityNotificationMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('ayahzaid@example.com')
                && str_contains($html, 'Iqro 1 Halaman 12')
                && str_contains($html, 'Bacaan sudah sangat baik.');
        });
    }
}
