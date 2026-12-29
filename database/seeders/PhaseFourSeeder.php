<?php

namespace Database\Seeders;

use App\Models\Collaboration;
use App\Models\Enrollment;
use App\Models\LearningRecord;
use App\Models\Role;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqAnnouncement;
use App\Models\TpqAttendance;
use App\Models\TpqClass;
use App\Models\TpqParent;
use App\Models\User;
use App\Models\Volunteer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PhaseFourSeeder extends Seeder
{
    public function run(): void
    {
        $teacherRole = Role::query()->where('slug', 'tpq-teacher')->first();
        $parentRole = Role::query()->where('slug', 'parent')->first();

        // Demo Teacher Account
        $teacherUser = User::query()->firstOrCreate(
            ['email' => 'ustadz@missiconnect.id'],
            [
                'name' => 'Ustadz Ahmad Fauzan (Demo)',
                'username' => 'ustadz',
                'password' => Hash::make('MissiConnect2026!'),
                'email_verified_at' => now(),
            ]
        );
        if ($teacherRole) {
            $teacherUser->roles()->syncWithoutDetaching([$teacherRole->id]);
        }

        $teacher = Teacher::query()->firstOrCreate(
            ['user_id' => $teacherUser->id],
            [
                'full_name' => 'Ustadz Ahmad Fauzan',
                'phone' => '081211112222',
                'specialization' => 'Tahsin & Iqro Lanjutan',
                'bio' => 'Pengajar TPQ Missi Islam Majalengka.',
                'status' => 'active',
            ]
        );

        // Demo Parent Account
        $parentUser = User::query()->firstOrCreate(
            ['email' => 'wali@missiconnect.id'],
            [
                'name' => 'Ibu Ratna Dewi (Demo)',
                'username' => 'wali',
                'password' => Hash::make('MissiConnect2026!'),
                'email_verified_at' => now(),
            ]
        );
        if ($parentRole) {
            $parentUser->roles()->syncWithoutDetaching([$parentRole->id]);
        }

        $parent = TpqParent::query()->firstOrCreate(
            ['user_id' => $parentUser->id],
            [
                'full_name' => 'Ibu Ratna Dewi',
                'phone' => '081355556666',
                'email' => 'wali@missiconnect.id',
                'address' => 'Garawastu, Kec. Sindang, Majalengka',
                'relationship' => 'Ibu',
            ]
        );

        // Demo Class
        $class = TpqClass::query()->firstOrCreate(
            ['name' => 'Kelas Iqro 4-6 Sore (A)'],
            [
                'level' => 'Iqro 4-6',
                'teacher_id' => $teacher->id,
                'schedule_text' => 'Senin, Rabu, Jumat • 15.30 - 17.00 WIB',
                'room' => 'Ruang Belajar TPQ 1',
                'capacity' => 20,
                'status' => 'active',
            ]
        );

        // Demo Student linked to Parent
        $student = Student::query()->firstOrCreate(
            ['student_code' => 'TPQ-DEMO-0001'],
            [
                'full_name' => 'Zayd Pratama (Demo)',
                'nickname' => 'Zayd',
                'gender' => 'L',
                'birth_date' => now()->subYears(8)->toDateString(),
                'level' => 'Iqro 4-6',
                'status' => 'active',
                'notes' => 'Santri aktif demonstrasi portal wali.',
            ]
        );

        $student->parents()->syncWithoutDetaching([$parent->id => ['is_primary' => true]]);

        Enrollment::query()->firstOrCreate(
            ['student_id' => $student->id, 'tpq_class_id' => $class->id],
            ['enrolled_at' => now()->subMonths(2)->toDateString(), 'status' => 'active']
        );

        TpqAttendance::query()->firstOrCreate(
            [
                'tpq_class_id' => $class->id,
                'student_id' => $student->id,
                'attendance_date' => now()->subDays(2)->toDateString(),
            ],
            [
                'recorded_by' => $teacherUser->id,
                'status' => 'present',
                'notes' => 'Hadir tepat waktu.',
            ]
        );

        LearningRecord::query()->firstOrCreate(
            [
                'student_id' => $student->id,
                'tpq_class_id' => $class->id,
                'material' => 'Iqro 5 Halaman 12-14 (Makharijul Huruf)',
            ],
            [
                'teacher_id' => $teacher->id,
                'recorded_date' => now()->subDays(2)->toDateString(),
                'progress_status' => 'excellent',
                'notes' => 'Bacaan lancar dan tajwid dasar baik.',
            ]
        );

        TpqAnnouncement::query()->firstOrCreate(
            ['title' => 'Evaluasi Kenaikan Jilid Semester Ini'],
            [
                'author_id' => $teacherUser->id,
                'content' => 'Kepada Bapak/Ibu Wali Santri, evaluasi kenaikan jilid akan dilaksanakan pekan depan pada hari Jumat pukul 16.00 WIB.',
                'target_audience' => 'all',
                'published_at' => now()->subDay(),
            ]
        );

        // Demo Volunteers & Collaborations
        Volunteer::query()->firstOrCreate(
            ['application_code' => 'VOL-DEMO-0001'],
            [
                'type' => 'volunteer',
                'full_name' => 'Rizky Ramadhan (Demo)',
                'email' => 'rizky.vol@example.com',
                'phone' => '081277778888',
                'age' => 22,
                'occupation' => 'Mahasiswa',
                'preferred_division' => 'Media & Dokumentasi',
                'experience' => 'Fotografi kegiatan kampus dan desain poster.',
                'availability' => 'Akhir pekan & Jumat sore',
                'motivation' => 'Ingin berkontribusi mendokumentasikan dakwah masjid.',
                'status' => 'approved',
                'reviewed_at' => now()->subDays(2),
            ]
        );

        Collaboration::query()->firstOrCreate(
            ['collaboration_code' => 'COL-DEMO-0001'],
            [
                'organization_name' => 'Forum Pemuda Peduli Majalengka (Demo)',
                'contact_name' => 'Dina Marlina',
                'email' => 'dina.col@example.com',
                'phone' => '085699990000',
                'collaboration_type' => 'Bakti Sosial & Donor Darah',
                'proposal_summary' => 'Kolaborasi kegiatan bakti sosial warga sekitar Masjid Missi Islam.',
                'preferred_date' => now()->addWeeks(4)->toDateString(),
                'status' => 'reviewing',
            ]
        );
    }
}
