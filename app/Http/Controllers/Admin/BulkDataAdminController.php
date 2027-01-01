<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\Collaboration;
use App\Models\Donation;
use App\Models\DonationVerification;
use App\Models\Enrollment;
use App\Models\Facility;
use App\Models\FinancialTransaction;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Role;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqClass;
use App\Models\TpqParent;
use App\Models\User;
use App\Models\Volunteer;
use App\Services\CsvSpreadsheetService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BulkDataAdminController extends Controller
{
    public function __construct(
        protected CsvSpreadsheetService $csv,
    ) {}

    // =========================================================================
    // TPQ: STUDENTS
    // =========================================================================

    public function exportStudents(): StreamedResponse
    {
        $rows = Student::query()
            ->with(['classes:id,name', 'parents:id,full_name,phone,email,relationship'])
            ->orderBy('full_name')
            ->get()
            ->map(function (Student $s) {
                $parent = $s->parents->first();

                return [
                    $s->student_code,
                    $s->full_name,
                    $s->nickname ?? '',
                    $s->gender,
                    $s->birth_date?->format('Y-m-d') ?? '',
                    $s->level,
                    $s->status,
                    $s->classes->pluck('name')->implode(', '),
                    $parent?->full_name ?? '',
                    $parent?->phone ?? '',
                    $parent?->email ?? '',
                    $parent?->relationship ?? '',
                    $s->notes ?? '',
                ];
            });

        return $this->csv->streamCsv(
            'missiconnect-tpq-students-'.now()->format('Ymd-His').'.csv',
            [
                'student_code',
                'full_name',
                'nickname',
                'gender',
                'birth_date',
                'level',
                'status',
                'class_name',
                'parent_name',
                'parent_phone',
                'parent_email',
                'relationship',
                'notes',
            ],
            $rows,
        );
    }

    public function templateStudents(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-santri-tpq.csv',
            [
                'full_name',
                'nickname',
                'gender',
                'birth_date',
                'level',
                'status',
                'class_name',
                'parent_name',
                'parent_phone',
                'parent_email',
                'relationship',
                'notes',
            ],
            [
                [
                    'Ahmad Fauzan',
                    'Fauzan',
                    'L',
                    '2018-04-12',
                    'Iqro 1-3',
                    'active',
                    'Kelas Iqro A',
                    'Budi Santoso',
                    '081234567890',
                    'budi@example.com',
                    'Ayah',
                    'Santri pindahan dari TPA Al-Ikhlas',
                ],
                [
                    'Aisyah Putri',
                    'Aisyah',
                    'P',
                    '2017-09-21',
                    'Al-Qur\'an',
                    'pending',
                    '',
                    'Siti Aminah',
                    '081298765432',
                    'siti@example.com',
                    'Ibu',
                    '',
                ],
            ],
        );
    }

    public function importStudents(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['full_name']);

        $classesByName = TpqClass::query()->get()->keyBy(fn (TpqClass $c) => Str::lower(trim($c->name)));
        $parentRole = Role::query()->firstOrCreate(
            ['slug' => 'parent'],
            ['name' => 'TPQ Parent', 'description' => 'View linked student attendance and learning records']
        );

        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($rows, $classesByName, $parentRole, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $fullName = $row['full_name'] ?? '';
                if ($fullName === '') {
                    $errors[] = "Baris {$rowNum}: full_name wajib diisi.";

                    continue;
                }

                $gender = strtoupper($row['gender'] ?? 'L');
                if (! in_array($gender, ['L', 'P'], true)) {
                    $gender = 'L';
                }

                $status = strtolower($row['status'] ?? 'active');
                if (! in_array($status, Student::STATUSES, true)) {
                    $status = 'active';
                }

                $birthDate = null;
                if (! empty($row['birth_date'])) {
                    $ts = strtotime($row['birth_date']);
                    if ($ts !== false) {
                        $birthDate = date('Y-m-d', $ts);
                    }
                }

                $student = Student::query()->create([
                    'student_code' => Student::generateCode(),
                    'full_name' => $fullName,
                    'nickname' => ($row['nickname'] ?? '') !== '' ? $row['nickname'] : null,
                    'gender' => $gender,
                    'birth_date' => $birthDate,
                    'level' => ($row['level'] ?? '') !== '' ? $row['level'] : 'Iqro 1-3',
                    'status' => $status,
                    'notes' => ($row['notes'] ?? '') !== '' ? $row['notes'] : null,
                ]);

                $className = Str::lower(trim($row['class_name'] ?? ''));
                if ($className !== '' && $classesByName->has($className)) {
                    Enrollment::query()->create([
                        'student_id' => $student->id,
                        'tpq_class_id' => $classesByName->get($className)->id,
                        'enrolled_at' => now()->toDateString(),
                        'status' => 'active',
                    ]);
                }

                $parentEmail = Str::lower(trim($row['parent_email'] ?? ''));
                $parentName = trim($row['parent_name'] ?? '');
                if ($parentEmail !== '' && filter_var($parentEmail, FILTER_VALIDATE_EMAIL)) {
                    $user = User::query()->where('email', $parentEmail)->first();
                    if (! $user) {
                        $base = Str::slug($parentName ?: Str::before($parentEmail, '@'), '.') ?: 'wali';
                        $username = Str::limit($base, 40, '').'_'.Str::lower(Str::random(4));
                        $user = User::query()->create([
                            'name' => $parentName ?: 'Wali Santri',
                            'username' => $username,
                            'email' => $parentEmail,
                            'password' => Hash::make(Str::password(12, symbols: false)),
                            'email_verified_at' => now(),
                        ]);
                    }
                    $user->roles()->syncWithoutDetaching([$parentRole->id]);

                    $parent = TpqParent::query()->firstOrCreate(
                        ['user_id' => $user->id],
                        [
                            'full_name' => $parentName ?: $user->name,
                            'phone' => ($row['parent_phone'] ?? '') !== '' ? $row['parent_phone'] : '-',
                            'email' => $parentEmail,
                            'relationship' => ($row['relationship'] ?? '') !== '' ? $row['relationship'] : 'Orang Tua',
                            'address' => '-',
                        ]
                    );

                    $student->parents()->syncWithoutDetaching([$parent->id => ['is_primary' => true]]);
                }

                $imported++;
            }
        });

        $this->logImport($request, 'tpq_student.imported', Student::class, "Mengimpor {$imported} data santri TPQ dari CSV");

        return $this->importRedirect($imported, $errors, 'santri TPQ');
    }

    // =========================================================================
    // TPQ: TEACHERS
    // =========================================================================

    public function exportTeachers(): StreamedResponse
    {
        $rows = Teacher::query()
            ->with('user:id,email')
            ->orderBy('full_name')
            ->get()
            ->map(fn (Teacher $t) => [
                $t->full_name,
                $t->phone ?? '',
                $t->specialization ?? '',
                $t->user?->email ?? '',
                $t->status,
            ]);

        return $this->csv->streamCsv(
            'missiconnect-tpq-teachers-'.now()->format('Ymd-His').'.csv',
            ['full_name', 'phone', 'specialization', 'user_email', 'status'],
            $rows,
        );
    }

    public function templateTeachers(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-pengajar-tpq.csv',
            ['full_name', 'phone', 'specialization', 'user_email', 'status'],
            [
                ['Ustadz Ahmad Dahlan', '081234567890', 'Tahfidz & Tajwid', 'ahmad@example.com', 'active'],
                ['Ustadzah Fatimah', '081298765432', 'Iqro Dasar', '', 'active'],
            ],
        );
    }

    public function importTeachers(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['full_name']);

        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($rows, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $fullName = $row['full_name'] ?? '';
                if ($fullName === '') {
                    $errors[] = "Baris {$rowNum}: full_name wajib diisi.";

                    continue;
                }

                $userId = null;
                $userEmail = Str::lower(trim($row['user_email'] ?? ''));
                if ($userEmail !== '') {
                    $userId = User::query()->where('email', $userEmail)->value('id');
                }

                $status = in_array(strtolower($row['status'] ?? 'active'), ['active', 'inactive'], true)
                    ? strtolower($row['status'])
                    : 'active';

                Teacher::query()->create([
                    'user_id' => $userId,
                    'full_name' => $fullName,
                    'phone' => ($row['phone'] ?? '') !== '' ? $row['phone'] : null,
                    'specialization' => ($row['specialization'] ?? '') !== '' ? $row['specialization'] : null,
                    'status' => $status,
                ]);

                $imported++;
            }
        });

        $this->logImport($request, 'tpq_teacher.imported', Teacher::class, "Mengimpor {$imported} data pengajar TPQ dari CSV");

        return $this->importRedirect($imported, $errors, 'pengajar TPQ');
    }

    // =========================================================================
    // TPQ: CLASSES
    // =========================================================================

    public function exportClasses(): StreamedResponse
    {
        $rows = TpqClass::query()
            ->with('teacher:id,full_name')
            ->orderBy('name')
            ->get()
            ->map(fn (TpqClass $c) => [
                $c->name,
                $c->level,
                $c->teacher?->full_name ?? '',
                $c->schedule_text,
                $c->room ?? '',
                $c->capacity,
                $c->status,
            ]);

        return $this->csv->streamCsv(
            'missiconnect-tpq-classes-'.now()->format('Ymd-His').'.csv',
            ['name', 'level', 'teacher_name', 'schedule_text', 'room', 'capacity', 'status'],
            $rows,
        );
    }

    public function templateClasses(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-kelas-tpq.csv',
            ['name', 'level', 'teacher_name', 'schedule_text', 'room', 'capacity', 'status'],
            [
                ['Kelas Iqro A', 'Iqro 1-3', 'Ustadzah Fatimah', 'Senin & Rabu 16:00', 'Ruang Belajar 1', 20, 'active'],
                ['Kelas Tahfidz', 'Tahfidz', 'Ustadz Ahmad Dahlan', 'Selasa & Kamis 16:00', 'Aula Utama', 15, 'active'],
            ],
        );
    }

    public function importClasses(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['name']);

        $teachersByName = Teacher::query()->get()->keyBy(fn (Teacher $t) => Str::lower(trim($t->full_name)));
        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($rows, $teachersByName, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $name = $row['name'] ?? '';
                if ($name === '') {
                    $errors[] = "Baris {$rowNum}: name wajib diisi.";

                    continue;
                }

                $teacherName = Str::lower(trim($row['teacher_name'] ?? ''));
                $teacherId = $teacherName !== '' && $teachersByName->has($teacherName)
                    ? $teachersByName->get($teacherName)->id
                    : null;

                $capacity = max(1, min(100, (int) ($row['capacity'] ?? 20) ?: 20));
                $status = in_array(strtolower($row['status'] ?? 'active'), ['active', 'inactive'], true)
                    ? strtolower($row['status'])
                    : 'active';

                TpqClass::query()->create([
                    'name' => $name,
                    'level' => ($row['level'] ?? '') !== '' ? $row['level'] : 'Iqro 1-3',
                    'teacher_id' => $teacherId,
                    'schedule_text' => ($row['schedule_text'] ?? '') !== '' ? $row['schedule_text'] : 'Senin - Jumat 16:00',
                    'room' => ($row['room'] ?? '') !== '' ? $row['room'] : 'Ruang Belajar TPQ',
                    'capacity' => $capacity,
                    'status' => $status,
                ]);

                $imported++;
            }
        });

        $this->logImport($request, 'tpq_class.imported', TpqClass::class, "Mengimpor {$imported} data kelas TPQ dari CSV");

        return $this->importRedirect($imported, $errors, 'kelas TPQ');
    }

    // =========================================================================
    // PROGRAM REGISTRATIONS
    // =========================================================================

    public function templateRegistrations(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-pendaftaran-program.csv',
            ['program_slug', 'participant_name', 'participant_email', 'participant_phone', 'status', 'notes', 'admin_notes'],
            [
                ['kajian-subuh-akbar', 'Budi Santoso', 'budi@example.com', '081234567890', 'confirmed', 'Hadir bersama keluarga', 'Terverifikasi via import'],
            ],
        );
    }

    public function importRegistrations(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['program_slug', 'participant_name', 'participant_email']);

        $programsBySlug = Program::query()->get()->keyBy(fn (Program $p) => Str::lower(trim($p->slug)));
        $programsByTitle = Program::query()->get()->keyBy(fn (Program $p) => Str::lower(trim($p->title)));

        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($request, $rows, $programsBySlug, $programsByTitle, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $programKey = Str::lower(trim($row['program_slug'] ?? ''));
                $program = $programsBySlug->get($programKey) ?? $programsByTitle->get($programKey);

                if (! $program) {
                    $errors[] = "Baris {$rowNum}: program '{$row['program_slug']}' tidak ditemukan.";

                    continue;
                }

                $name = $row['participant_name'] ?? '';
                $email = $row['participant_email'] ?? '';
                if ($name === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $errors[] = "Baris {$rowNum}: nama atau email peserta tidak valid.";

                    continue;
                }

                $status = strtolower($row['status'] ?? 'pending');
                if (! in_array($status, Registration::STATUSES, true)) {
                    $status = 'pending';
                }

                Registration::query()->create([
                    'registration_code' => Registration::generateCode(),
                    'program_id' => $program->id,
                    'participant_name' => $name,
                    'participant_email' => $email,
                    'participant_phone' => ($row['participant_phone'] ?? '') !== '' ? $row['participant_phone'] : '-',
                    'status' => $status,
                    'confirmed_at' => $status === 'confirmed' ? now() : null,
                    'reviewed_by' => $request->user()->id,
                    'notes' => ($row['notes'] ?? '') !== '' ? $row['notes'] : null,
                    'admin_notes' => ($row['admin_notes'] ?? '') !== '' ? $row['admin_notes'] : null,
                ]);

                $imported++;
            }
        });

        $this->logImport($request, 'registration.imported', Registration::class, "Mengimpor {$imported} pendaftaran program dari CSV");

        return $this->importRedirect($imported, $errors, 'pendaftaran program');
    }

    // =========================================================================
    // DONATIONS
    // =========================================================================

    public function templateDonations(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-donasi.csv',
            ['campaign_slug', 'donor_name', 'donor_email', 'donor_phone', 'is_anonymous', 'amount', 'payment_method', 'payment_reference', 'status', 'notes'],
            [
                ['renovasi-masjid', 'Hamba Dermawan', 'donatur@example.com', '081234567890', '0', 500000, 'bank_transfer', 'TRF-00123', 'verified', 'Titipan infaq jumat'],
            ],
        );
    }

    public function importDonations(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['campaign_slug', 'donor_name', 'amount']);

        $campaignsBySlug = Campaign::query()->get()->keyBy(fn (Campaign $c) => Str::lower(trim($c->slug)));
        $campaignsByTitle = Campaign::query()->get()->keyBy(fn (Campaign $c) => Str::lower(trim($c->title)));

        $imported = 0;
        $errors = [];
        $affectedCampaigns = [];

        DB::transaction(function () use ($request, $rows, $campaignsBySlug, $campaignsByTitle, &$imported, &$errors, &$affectedCampaigns) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $campaignKey = Str::lower(trim($row['campaign_slug'] ?? ''));
                $campaign = $campaignsBySlug->get($campaignKey) ?? $campaignsByTitle->get($campaignKey);

                if (! $campaign) {
                    $errors[] = "Baris {$rowNum}: kampanye '{$row['campaign_slug']}' tidak ditemukan.";

                    continue;
                }

                $amount = (int) preg_replace('/[^0-9]/', '', $row['amount'] ?? '0');
                $donorName = $row['donor_name'] ?? '';
                if ($donorName === '' || $amount < 1000) {
                    $errors[] = "Baris {$rowNum}: nama donatur atau nominal (< 1000) tidak valid.";

                    continue;
                }

                $method = strtolower($row['payment_method'] ?? 'cash');
                if (! in_array($method, Donation::PAYMENT_METHODS, true)) {
                    $method = 'other';
                }

                $status = strtolower($row['status'] ?? 'verified');
                if (! in_array($status, Donation::STATUSES, true)) {
                    $status = 'pending';
                }

                $isAnonymous = in_array(strtolower($row['is_anonymous'] ?? '0'), ['1', 'true', 'yes', 'ya'], true);
                $email = ($row['donor_email'] ?? '') !== '' && filter_var($row['donor_email'], FILTER_VALIDATE_EMAIL)
                    ? $row['donor_email']
                    : null;

                $donation = Donation::query()->create([
                    'donation_code' => Donation::generateCode(),
                    'campaign_id' => $campaign->id,
                    'donor_name' => $donorName,
                    'donor_email' => $email,
                    'donor_phone' => ($row['donor_phone'] ?? '') !== '' ? $row['donor_phone'] : null,
                    'is_anonymous' => $isAnonymous,
                    'amount' => $amount,
                    'payment_method' => $method,
                    'payment_reference' => ($row['payment_reference'] ?? '') !== '' ? $row['payment_reference'] : null,
                    'notes' => ($row['notes'] ?? '') !== '' ? $row['notes'] : null,
                    'status' => $status,
                    'verified_at' => $status === 'verified' ? now() : null,
                    'verified_by' => in_array($status, ['verified', 'rejected'], true) ? $request->user()->id : null,
                ]);

                DonationVerification::query()->create([
                    'donation_id' => $donation->id,
                    'reviewer_id' => $request->user()->id,
                    'from_status' => 'new',
                    'to_status' => $status,
                    'notes' => 'Diimpor oleh admin melalui CSV.',
                ]);

                $affectedCampaigns[$campaign->id] = $campaign;
                $imported++;
            }

            foreach ($affectedCampaigns as $campaign) {
                $campaign->recalculateVerifiedAmount();
            }
        });

        $this->logImport($request, 'donation.imported', Donation::class, "Mengimpor {$imported} data donasi dari CSV");

        return $this->importRedirect($imported, $errors, 'donasi');
    }

    // =========================================================================
    // FINANCE TRANSACTIONS
    // =========================================================================

    public function templateFinance(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-transaksi-keuangan.csv',
            ['transaction_date', 'type', 'category', 'title', 'amount', 'reference_number', 'campaign_slug', 'description'],
            [
                [now()->format('Y-m-d'), 'income', 'Infaq & Donasi', 'Infaq Kotak Amal Jumat', 2500000, 'KAS-001', '', 'Rekap infaq pekan ini'],
                [now()->format('Y-m-d'), 'expense', 'Operasional Masjid', 'Pembayaran Listrik Bulanan', 750000, 'INV-019', '', 'Tagihan PLN masjid'],
            ],
        );
    }

    public function importFinance(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['type', 'category', 'title', 'amount']);

        $campaignsBySlug = Campaign::query()->get()->keyBy(fn (Campaign $c) => Str::lower(trim($c->slug)));
        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($request, $rows, $campaignsBySlug, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $type = strtolower($row['type'] ?? '');
                if (! in_array($type, ['income', 'expense'], true)) {
                    $errors[] = "Baris {$rowNum}: type harus 'income' atau 'expense'.";

                    continue;
                }

                $amount = (int) preg_replace('/[^0-9]/', '', $row['amount'] ?? '0');
                $title = $row['title'] ?? '';
                if ($title === '' || $amount < 1) {
                    $errors[] = "Baris {$rowNum}: judul atau nominal tidak valid.";

                    continue;
                }

                $txDate = now()->toDateString();
                if (! empty($row['transaction_date'])) {
                    $ts = strtotime($row['transaction_date']);
                    if ($ts !== false) {
                        $txDate = date('Y-m-d', $ts);
                    }
                }

                $campaignSlug = Str::lower(trim($row['campaign_slug'] ?? ''));
                $campaignId = $campaignSlug !== '' && $campaignsBySlug->has($campaignSlug)
                    ? $campaignsBySlug->get($campaignSlug)->id
                    : null;

                FinancialTransaction::query()->create([
                    'transaction_code' => FinancialTransaction::generateCode($type),
                    'type' => $type,
                    'category' => ($row['category'] ?? '') !== '' ? $row['category'] : 'Lainnya',
                    'title' => $title,
                    'description' => ($row['description'] ?? '') !== '' ? $row['description'] : null,
                    'amount' => $amount,
                    'transaction_date' => $txDate,
                    'reference_number' => ($row['reference_number'] ?? '') !== '' ? $row['reference_number'] : null,
                    'campaign_id' => $campaignId,
                    'recorded_by' => $request->user()->id,
                ]);

                $imported++;
            }
        });

        $this->logImport($request, 'finance.imported', FinancialTransaction::class, "Mengimpor {$imported} transaksi keuangan dari CSV");

        return $this->importRedirect($imported, $errors, 'transaksi keuangan');
    }

    // =========================================================================
    // COMMUNITY: VOLUNTEERS & COLLABORATIONS
    // =========================================================================

    public function exportVolunteers(): StreamedResponse
    {
        $rows = Volunteer::query()
            ->latest()
            ->get()
            ->map(fn (Volunteer $v) => [
                $v->application_code,
                $v->type,
                $v->full_name,
                $v->email,
                $v->phone,
                $v->age ?? '',
                $v->occupation ?? '',
                $v->preferred_division,
                $v->availability ?? '',
                $v->motivation ?? '',
                $v->status,
            ]);

        return $this->csv->streamCsv(
            'missiconnect-volunteers-'.now()->format('Ymd-His').'.csv',
            ['application_code', 'type', 'full_name', 'email', 'phone', 'age', 'occupation', 'preferred_division', 'availability', 'motivation', 'status'],
            $rows,
        );
    }

    public function templateVolunteers(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-relawan.csv',
            ['type', 'full_name', 'email', 'phone', 'age', 'occupation', 'preferred_division', 'availability', 'motivation', 'status'],
            [
                ['volunteer', 'Rizky Pratama', 'rizky@example.com', '081234567890', 23, 'Mahasiswa', 'Media & Dokumentasi', 'Akhir Pekan', 'Ingin berkontribusi untuk dakwah digital', 'approved'],
            ],
        );
    }

    public function importVolunteers(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['full_name', 'email']);

        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($request, $rows, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $fullName = $row['full_name'] ?? '';
                $email = $row['email'] ?? '';
                if ($fullName === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $errors[] = "Baris {$rowNum}: full_name atau email tidak valid.";

                    continue;
                }

                $type = in_array(strtolower($row['type'] ?? 'volunteer'), ['volunteer', 'community'], true)
                    ? strtolower($row['type'])
                    : 'volunteer';
                $status = in_array(strtolower($row['status'] ?? 'pending'), Volunteer::STATUSES, true)
                    ? strtolower($row['status'])
                    : 'pending';

                Volunteer::query()->create([
                    'application_code' => Volunteer::generateCode(),
                    'type' => $type,
                    'full_name' => $fullName,
                    'email' => $email,
                    'phone' => ($row['phone'] ?? '') !== '' ? $row['phone'] : '-',
                    'age' => ($row['age'] ?? '') !== '' ? (int) $row['age'] : null,
                    'occupation' => ($row['occupation'] ?? '') !== '' ? $row['occupation'] : null,
                    'preferred_division' => ($row['preferred_division'] ?? '') !== '' ? $row['preferred_division'] : 'Sosial & Kemanusiaan',
                    'availability' => ($row['availability'] ?? '') !== '' ? $row['availability'] : null,
                    'motivation' => ($row['motivation'] ?? '') !== '' ? $row['motivation'] : null,
                    'status' => $status,
                    'reviewed_by' => $status !== 'pending' ? $request->user()->id : null,
                    'reviewed_at' => $status !== 'pending' ? now() : null,
                ]);

                $imported++;
            }
        });

        $this->logImport($request, 'volunteer.imported', Volunteer::class, "Mengimpor {$imported} data relawan/komunitas dari CSV");

        return $this->importRedirect($imported, $errors, 'relawan/komunitas');
    }

    public function exportCollaborations(): StreamedResponse
    {
        $rows = Collaboration::query()
            ->latest()
            ->get()
            ->map(fn (Collaboration $c) => [
                $c->collaboration_code,
                $c->organization_name,
                $c->contact_name,
                $c->email,
                $c->phone,
                $c->collaboration_type,
                $c->preferred_date?->format('Y-m-d') ?? '',
                $c->proposal_summary,
                $c->status,
            ]);

        return $this->csv->streamCsv(
            'missiconnect-collaborations-'.now()->format('Ymd-His').'.csv',
            ['collaboration_code', 'organization_name', 'contact_name', 'email', 'phone', 'collaboration_type', 'preferred_date', 'proposal_summary', 'status'],
            $rows,
        );
    }

    public function templateCollaborations(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-kolaborasi.csv',
            ['organization_name', 'contact_name', 'email', 'phone', 'collaboration_type', 'preferred_date', 'proposal_summary', 'status'],
            [
                ['Komunitas Pemuda Majalengka', 'Adi Nugroho', 'adi@example.com', '081234567890', 'Bakti Sosial', now()->addWeeks(2)->format('Y-m-d'), 'Kolaborasi pembagian sembako', 'pending'],
            ],
        );
    }

    public function importCollaborations(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['organization_name', 'contact_name', 'email']);

        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($request, $rows, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $org = $row['organization_name'] ?? '';
                $contact = $row['contact_name'] ?? '';
                $email = $row['email'] ?? '';
                if ($org === '' || $contact === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $errors[] = "Baris {$rowNum}: data organisasi/narahubung/email tidak valid.";

                    continue;
                }

                $preferredDate = null;
                if (! empty($row['preferred_date'])) {
                    $ts = strtotime($row['preferred_date']);
                    if ($ts !== false) {
                        $preferredDate = date('Y-m-d', $ts);
                    }
                }

                $status = in_array(strtolower($row['status'] ?? 'pending'), Collaboration::STATUSES, true)
                    ? strtolower($row['status'])
                    : 'pending';

                Collaboration::query()->create([
                    'collaboration_code' => Collaboration::generateCode(),
                    'organization_name' => $org,
                    'contact_name' => $contact,
                    'email' => $email,
                    'phone' => ($row['phone'] ?? '') !== '' ? $row['phone'] : '-',
                    'collaboration_type' => ($row['collaboration_type'] ?? '') !== '' ? $row['collaboration_type'] : 'Kemitraan Umum',
                    'preferred_date' => $preferredDate,
                    'proposal_summary' => ($row['proposal_summary'] ?? '') !== '' ? $row['proposal_summary'] : '-',
                    'status' => $status,
                    'reviewed_by' => $status !== 'pending' ? $request->user()->id : null,
                ]);

                $imported++;
            }
        });

        $this->logImport($request, 'collaboration.imported', Collaboration::class, "Mengimpor {$imported} data kolaborasi dari CSV");

        return $this->importRedirect($imported, $errors, 'kolaborasi');
    }

    // =========================================================================
    // FACILITIES
    // =========================================================================

    public function exportFacilities(): StreamedResponse
    {
        $rows = Facility::query()
            ->orderBy('name')
            ->get()
            ->map(fn (Facility $f) => [
                $f->code,
                $f->name,
                $f->category,
                $f->location ?? '',
                $f->capacity ?? '',
                $f->condition,
                $f->status,
                $f->notes ?? '',
            ]);

        return $this->csv->streamCsv(
            'missiconnect-facilities-'.now()->format('Ymd-His').'.csv',
            ['code', 'name', 'category', 'location', 'capacity', 'condition', 'status', 'notes'],
            $rows,
        );
    }

    public function templateFacilities(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-fasilitas.csv',
            ['name', 'category', 'location', 'capacity', 'condition', 'status', 'notes'],
            [
                ['Aula Serbaguna Lt. 2', 'Ruangan', 'Gedung Utama Lt. 2', 150, 'good', 'available', 'Dilengkapi AC dan proyektor'],
                ['Sound System Portable', 'Audio & Multimedia', 'Gudang Perlengkapan', 1, 'good', 'available', '2 unit mic wireless'],
            ],
        );
    }

    public function importFacilities(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['name']);

        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($rows, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $name = $row['name'] ?? '';
                if ($name === '') {
                    $errors[] = "Baris {$rowNum}: name wajib diisi.";

                    continue;
                }

                $condition = in_array(strtolower($row['condition'] ?? 'good'), Facility::CONDITIONS, true)
                    ? strtolower($row['condition'])
                    : 'good';
                $status = in_array(strtolower($row['status'] ?? 'available'), Facility::STATUSES, true)
                    ? strtolower($row['status'])
                    : 'available';

                Facility::query()->create([
                    'code' => Facility::generateCode(),
                    'name' => $name,
                    'category' => ($row['category'] ?? '') !== '' ? $row['category'] : (Facility::CATEGORIES[0] ?? 'Ruangan'),
                    'location' => ($row['location'] ?? '') !== '' ? $row['location'] : null,
                    'capacity' => ($row['capacity'] ?? '') !== '' ? max(1, (int) $row['capacity']) : null,
                    'condition' => $condition,
                    'status' => $status,
                    'notes' => ($row['notes'] ?? '') !== '' ? $row['notes'] : null,
                ]);

                $imported++;
            }
        });

        $this->logImport($request, 'facility.imported', Facility::class, "Mengimpor {$imported} data fasilitas dari CSV");

        return $this->importRedirect($imported, $errors, 'fasilitas');
    }

    // =========================================================================
    // USERS & ROLES
    // =========================================================================

    public function exportUsers(): StreamedResponse
    {
        $rows = User::query()
            ->with('roles:id,slug')
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                $u->name,
                $u->username ?? '',
                $u->email,
                $u->roles->pluck('slug')->implode(', '),
                $u->created_at?->format('Y-m-d H:i:s') ?? '',
            ]);

        return $this->csv->streamCsv(
            'missiconnect-users-'.now()->format('Ymd-His').'.csv',
            ['name', 'username', 'email', 'roles', 'created_at'],
            $rows,
        );
    }

    public function templateUsers(): StreamedResponse
    {
        return $this->csv->streamCsv(
            'template-import-pengguna.csv',
            ['name', 'username', 'email', 'password', 'roles'],
            [
                ['Ustadz Rahmat', 'ustadzrahmat', 'rahmat@example.com', 'password123', 'tpq-teacher'],
                ['Jamaah Baru', 'jamaahbaru', 'jamaah@example.com', '', 'member'],
            ],
        );
    }

    public function importUsers(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:5120']]);
        $rows = $this->csv->parseUploadedCsv($request->file('file'), ['name', 'email']);

        $rolesBySlug = Role::query()->get()->keyBy('slug');
        $defaultMemberRole = $rolesBySlug->get('member') ?? Role::query()->firstOrCreate(
            ['slug' => 'member'],
            ['name' => 'Community Member', 'description' => 'Registered MissiConnect member']
        );

        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($rows, $rolesBySlug, $defaultMemberRole, &$imported, &$errors) {
            foreach ($rows as $row) {
                $rowNum = $row['_row'];
                $name = $row['name'] ?? '';
                $email = Str::lower(trim($row['email'] ?? ''));

                if ($name === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $errors[] = "Baris {$rowNum}: nama atau email tidak valid.";

                    continue;
                }

                if (User::query()->where('email', $email)->exists()) {
                    $errors[] = "Baris {$rowNum}: email '{$email}' sudah terdaftar.";

                    continue;
                }

                $username = Str::lower(trim($row['username'] ?? ''));
                if ($username === '' || User::query()->where('username', $username)->exists()) {
                    $base = Str::slug($name, '.') ?: Str::before($email, '@');
                    $username = Str::limit($base, 40, '').'_'.Str::lower(Str::random(4));
                }

                $password = ($row['password'] ?? '') !== '' ? $row['password'] : Str::password(12, symbols: false);

                $user = User::query()->create([
                    'name' => $name,
                    'username' => $username,
                    'email' => $email,
                    'password' => Hash::make($password),
                    'email_verified_at' => now(),
                ]);

                $roleSlugs = array_filter(array_map('trim', preg_split('/[,|;]+/', strtolower($row['roles'] ?? '')) ?: []));
                $roleIds = [];
                foreach ($roleSlugs as $slug) {
                    if ($rolesBySlug->has($slug)) {
                        $roleIds[] = $rolesBySlug->get($slug)->id;
                    }
                }
                if ($roleIds === []) {
                    $roleIds[] = $defaultMemberRole->id;
                }
                $user->roles()->sync($roleIds);

                $imported++;
            }
        });

        $this->logImport($request, 'user.imported', User::class, "Mengimpor {$imported} akun pengguna dari CSV");

        return $this->importRedirect($imported, $errors, 'akun pengguna');
    }

    // =========================================================================
    // HELPERS
    // =========================================================================

    protected function logImport(Request $request, string $action, string $subjectType, string $description): void
    {
        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => $action,
            'subject_type' => $subjectType,
            'description' => $description,
            'ip_address' => $request->ip(),
        ]);
    }

    /**
     * @param  array<int, string>  $errors
     */
    protected function importRedirect(int $imported, array $errors, string $label): RedirectResponse
    {
        if ($imported === 0 && $errors !== []) {
            return back()->with('error', 'Import gagal: '.implode(' ', array_slice($errors, 0, 3)));
        }

        $message = "Berhasil mengimpor {$imported} data {$label}.";
        if ($errors !== []) {
            $message .= ' ('.count($errors).' baris dilewati: '.implode(' ', array_slice($errors, 0, 2)).')';
        }

        return back()->with('success', $message);
    }
}
