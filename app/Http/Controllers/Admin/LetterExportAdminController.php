<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\Collaboration;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Facility;
use App\Models\FinancialTransaction;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqClass;
use App\Models\User;
use App\Models\Volunteer;
use Illuminate\Contracts\View\View;
use Illuminate\Http\Request;

class LetterExportAdminController extends Controller
{
    public function students(Request $request): View
    {
        $students = Student::query()
            ->with(['classes:id,name', 'parents:id,full_name,phone'])
            ->orderBy('full_name')
            ->get();

        return view('letters.data-report', [
            'docTitle' => 'Daftar Data Santri TPQ Missi Islam',
            'docSubtitle' => 'Rekapitulasi data santri aktif, pendaftar baru, penempatan kelas, dan wali santri.',
            'docCode' => 'SURAT / DATA SANTRI TPQ',
            'totalCount' => $students->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Kepala TPQ Missi Islam',
            'metaRows' => [
                'Unit' => 'Taman Pendidikan Qur\'an (TPQ)',
                'Lembaga' => 'Masjid Missi Islam Majalengka',
                'Tanggal Cetak' => now()->format('d/m/Y H:i').' WIB',
                'Dicetak Oleh' => $request->user()?->name ?? 'Admin',
            ],
            'kpis' => [
                ['label' => 'Total Santri', 'value' => $students->count()],
                ['label' => 'Santri Aktif', 'value' => $students->where('status', 'active')->count()],
                ['label' => 'Menunggu (Pending)', 'value' => $students->where('status', 'pending')->count()],
                ['label' => 'Lulus', 'value' => $students->where('status', 'graduated')->count()],
            ],
            'columns' => [
                ['label' => 'Kode'],
                ['label' => 'Nama Lengkap'],
                ['label' => 'L/P'],
                ['label' => 'Tingkat'],
                ['label' => 'Kelas'],
                ['label' => 'Wali Santri'],
                ['label' => 'Status'],
            ],
            'rows' => $students->map(function (Student $s) {
                $parent = $s->parents->first();

                return [
                    $s->student_code,
                    $s->full_name,
                    $s->gender,
                    $s->level,
                    $s->classes->pluck('name')->implode(', ') ?: '-',
                    $parent ? "{$parent->full_name} ({$parent->phone})" : '-',
                    ['badge' => $s->status, 'tone' => $s->status === 'active' ? '' : ($s->status === 'pending' ? 'badge-warn' : 'badge-danger')],
                ];
            })->all(),
        ]);
    }

    public function classes(Request $request): View
    {
        $classes = TpqClass::query()
            ->with('teacher:id,full_name')
            ->withCount('students')
            ->orderBy('name')
            ->get();

        return view('letters.data-report', [
            'docTitle' => 'Daftar Kelas & Jadwal TPQ Missi Islam',
            'docSubtitle' => 'Rekapitulasi kelas belajar, pengajar pengampu, jadwal, ruangan, dan kapasitas santri.',
            'docCode' => 'SURAT / DATA KELAS TPQ',
            'totalCount' => $classes->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Kepala TPQ Missi Islam',
            'kpis' => [
                ['label' => 'Total Kelas', 'value' => $classes->count()],
                ['label' => 'Kelas Aktif', 'value' => $classes->where('status', 'active')->count()],
                ['label' => 'Total Santri Terdaftar', 'value' => $classes->sum('students_count')],
                ['label' => 'Total Kapasitas', 'value' => $classes->sum('capacity')],
            ],
            'columns' => [
                ['label' => 'Nama Kelas'],
                ['label' => 'Tingkat'],
                ['label' => 'Pengajar'],
                ['label' => 'Jadwal'],
                ['label' => 'Ruang'],
                ['label' => 'Santri / Kap.', 'align' => 'right'],
                ['label' => 'Status'],
            ],
            'rows' => $classes->map(fn (TpqClass $c) => [
                $c->name,
                $c->level,
                $c->teacher?->full_name ?? '-',
                $c->schedule_text,
                $c->room ?? '-',
                "{$c->students_count} / {$c->capacity}",
                ['badge' => $c->status, 'tone' => $c->status === 'active' ? '' : 'badge-warn'],
            ])->all(),
        ]);
    }

    public function teachers(Request $request): View
    {
        $teachers = Teacher::query()
            ->with('user:id,email')
            ->withCount('classes')
            ->orderBy('full_name')
            ->get();

        return view('letters.data-report', [
            'docTitle' => 'Daftar Pengajar TPQ Missi Islam',
            'docSubtitle' => 'Data asatidz/ustadzat pengajar aktif serta kelas yang diampu.',
            'docCode' => 'SURAT / DATA PENGAJAR TPQ',
            'totalCount' => $teachers->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Kepala TPQ Missi Islam',
            'kpis' => [
                ['label' => 'Total Pengajar', 'value' => $teachers->count()],
                ['label' => 'Pengajar Aktif', 'value' => $teachers->where('status', 'active')->count()],
                ['label' => 'Total Kelas Diampu', 'value' => $teachers->sum('classes_count')],
            ],
            'columns' => [
                ['label' => 'Nama Lengkap'],
                ['label' => 'No. Telepon'],
                ['label' => 'Spesialisasi'],
                ['label' => 'Email Akun'],
                ['label' => 'Jml Kelas', 'align' => 'right'],
                ['label' => 'Status'],
            ],
            'rows' => $teachers->map(fn (Teacher $t) => [
                $t->full_name,
                $t->phone ?? '-',
                $t->specialization ?? '-',
                $t->user?->email ?? '-',
                (string) $t->classes_count,
                ['badge' => $t->status, 'tone' => $t->status === 'active' ? '' : 'badge-warn'],
            ])->all(),
        ]);
    }

    public function donations(Request $request): View
    {
        $campaignId = $request->string('campaign_id')->toString();
        $status = $request->string('status')->toString();
        $paymentMethod = $request->string('payment_method')->toString();
        $search = $request->string('search')->toString();

        $donations = Donation::query()
            ->with('campaign:id,title')
            ->when($campaignId !== '', fn ($q) => $q->where('campaign_id', (int) $campaignId))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($paymentMethod !== '', fn ($q) => $q->where('payment_method', $paymentMethod))
            ->when($search !== '', function ($q) use ($search) {
                $term = '%'.$search.'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('donation_code', 'like', $term)
                        ->orWhere('donor_name', 'like', $term)
                        ->orWhere('donor_email', 'like', $term);
                });
            })
            ->latest()
            ->get();

        $verifiedSum = (int) $donations->where('status', 'verified')->sum('amount');

        return view('letters.data-report', [
            'headerLine1' => 'LAPORAN',
            'headerLine2' => 'INFAQ &',
            'headerLine3' => 'WAKAF',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Laporan Rekapitulasi Donasi & Wakaf',
            'docSubtitle' => 'Daftar transaksi donasi jamaah dan status verifikasi bendahara masjid.',
            'docCode' => 'SURAT / LAPORAN DONASI',
            'totalCount' => $donations->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Bendahara Masjid Missi Islam',
            'metaRows' => [
                'Filter Status' => $status !== '' ? strtoupper($status) : 'Semua Status',
                'Filter Metode' => $paymentMethod !== '' ? strtoupper($paymentMethod) : 'Semua Metode',
                'Tanggal Cetak' => now()->format('d/m/Y H:i').' WIB',
                'Dicetak Oleh' => $request->user()?->name ?? 'Admin',
            ],
            'kpis' => [
                ['label' => 'Total Transaksi', 'value' => $donations->count()],
                ['label' => 'Terverifikasi', 'value' => $donations->where('status', 'verified')->count()],
                ['label' => 'Menunggu / Review', 'value' => $donations->whereIn('status', ['pending', 'review'])->count()],
                ['label' => 'Dana Terverifikasi', 'value' => 'Rp '.number_format($verifiedSum, 0, ',', '.')],
            ],
            'columns' => [
                ['label' => 'Kode'],
                ['label' => 'Tanggal'],
                ['label' => 'Kampanye'],
                ['label' => 'Donatur'],
                ['label' => 'Metode'],
                ['label' => 'Nominal', 'align' => 'right'],
                ['label' => 'Status'],
            ],
            'rows' => $donations->map(fn (Donation $d) => [
                $d->donation_code,
                $d->created_at?->format('d/m/Y') ?? '-',
                $d->campaign?->title ?? '-',
                $d->is_anonymous ? 'Hamba Allah' : $d->donor_name,
                strtoupper((string) $d->payment_method),
                'Rp '.number_format((int) $d->amount, 0, ',', '.'),
                ['badge' => $d->status, 'tone' => $d->status === 'verified' ? '' : ($d->status === 'rejected' ? 'badge-danger' : 'badge-warn')],
            ])->all(),
        ]);
    }

    public function finance(Request $request): View
    {
        $type = $request->string('type')->toString();
        $category = $request->string('category')->toString();
        $search = $request->string('search')->toString();

        $transactions = FinancialTransaction::query()
            ->with('campaign:id,title')
            ->when($type !== '', fn ($q) => $q->where('type', $type))
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->when($search !== '', function ($q) use ($search) {
                $term = '%'.$search.'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('transaction_code', 'like', $term)
                        ->orWhere('title', 'like', $term)
                        ->orWhere('category', 'like', $term);
                });
            })
            ->orderByDesc('transaction_date')
            ->get();

        $income = (int) $transactions->where('type', 'income')->sum('amount');
        $expense = (int) $transactions->where('type', 'expense')->sum('amount');

        return view('letters.data-report', [
            'headerLine1' => 'LAPORAN',
            'headerLine2' => 'KEUANGAN',
            'headerLine3' => 'MASJID',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Laporan Transaksi Keuangan Masjid',
            'docSubtitle' => 'Catatan kas masuk, kas keluar, dan saldo bersih transparansi keuangan.',
            'docCode' => 'SURAT / LAPORAN KEUANGAN',
            'totalCount' => $transactions->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Bendahara Masjid Missi Islam',
            'kpis' => [
                ['label' => 'Jumlah Transaksi', 'value' => $transactions->count()],
                ['label' => 'Total Pemasukan', 'value' => 'Rp '.number_format($income, 0, ',', '.')],
                ['label' => 'Total Pengeluaran', 'value' => 'Rp '.number_format($expense, 0, ',', '.')],
                ['label' => 'Saldo Bersih', 'value' => 'Rp '.number_format($income - $expense, 0, ',', '.')],
            ],
            'columns' => [
                ['label' => 'Kode'],
                ['label' => 'Tanggal'],
                ['label' => 'Jenis'],
                ['label' => 'Kategori'],
                ['label' => 'Uraian'],
                ['label' => 'Nominal', 'align' => 'right'],
            ],
            'rows' => $transactions->map(fn (FinancialTransaction $tx) => [
                $tx->transaction_code,
                $tx->transaction_date?->format('d/m/Y') ?? '-',
                ['badge' => $tx->type === 'income' ? 'Pemasukan' : 'Pengeluaran', 'tone' => $tx->type === 'income' ? '' : 'badge-danger'],
                $tx->category,
                $tx->title,
                'Rp '.number_format((int) $tx->amount, 0, ',', '.'),
            ])->all(),
        ]);
    }

    public function registrations(Request $request): View
    {
        $programId = $request->string('program_id')->toString();
        $status = $request->string('status')->toString();
        $search = $request->string('search')->toString();

        $registrations = Registration::query()
            ->with(['program:id,title', 'event:id,title'])
            ->when($programId !== '', fn ($q) => $q->where('program_id', (int) $programId))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $term = '%'.$search.'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('registration_code', 'like', $term)
                        ->orWhere('participant_name', 'like', $term)
                        ->orWhere('participant_email', 'like', $term);
                });
            })
            ->latest()
            ->get();

        return view('letters.data-report', [
            'headerLine1' => 'DAFTAR',
            'headerLine2' => 'PESERTA',
            'headerLine3' => 'PROGRAM',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Laporan Pendaftaran Peserta Program',
            'docSubtitle' => 'Rekapitulasi peserta terdaftar, status konfirmasi, dan kehadiran check-in.',
            'docCode' => 'SURAT / DATA PENDAFTARAN',
            'totalCount' => $registrations->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Koordinator Program Masjid',
            'kpis' => [
                ['label' => 'Total Pendaftar', 'value' => $registrations->count()],
                ['label' => 'Terkonfirmasi', 'value' => $registrations->where('status', 'confirmed')->count()],
                ['label' => 'Daftar Tunggu', 'value' => $registrations->where('status', 'waitlisted')->count()],
                ['label' => 'Sudah Check-In', 'value' => $registrations->whereNotNull('checked_in_at')->count()],
            ],
            'columns' => [
                ['label' => 'Kode'],
                ['label' => 'Nama Peserta'],
                ['label' => 'Program'],
                ['label' => 'Kontak'],
                ['label' => 'Check-In'],
                ['label' => 'Status'],
            ],
            'rows' => $registrations->map(fn (Registration $r) => [
                $r->registration_code,
                $r->participant_name,
                $r->program?->title ?? '-',
                "{$r->participant_email} / ".($r->participant_phone ?: '-'),
                $r->checked_in_at ? $r->checked_in_at->format('d/m H:i') : '-',
                ['badge' => $r->status, 'tone' => $r->status === 'confirmed' ? '' : ($r->status === 'cancelled' ? 'badge-danger' : 'badge-warn')],
            ])->all(),
        ]);
    }

    public function volunteers(Request $request): View
    {
        $volunteers = Volunteer::query()->latest()->get();

        return view('letters.data-report', [
            'headerLine1' => 'DATA',
            'headerLine2' => 'RELAWAN &',
            'headerLine3' => 'KOMUNITAS',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Daftar Relawan & Anggota Komunitas',
            'docSubtitle' => 'Rekapitulasi pendaftar relawan dan anggota komunitas berdasarkan divisi.',
            'docCode' => 'SURAT / DATA RELAWAN',
            'totalCount' => $volunteers->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Koordinator Komunitas & Relawan',
            'kpis' => [
                ['label' => 'Total Pendaftar', 'value' => $volunteers->count()],
                ['label' => 'Disetujui / Aktif', 'value' => $volunteers->whereIn('status', ['approved', 'active'])->count()],
                ['label' => 'Menunggu Review', 'value' => $volunteers->where('status', 'pending')->count()],
            ],
            'columns' => [
                ['label' => 'Kode'],
                ['label' => 'Nama Lengkap'],
                ['label' => 'Jenis'],
                ['label' => 'Divisi'],
                ['label' => 'Kontak'],
                ['label' => 'Status'],
            ],
            'rows' => $volunteers->map(fn (Volunteer $v) => [
                $v->application_code,
                $v->full_name,
                $v->type,
                $v->preferred_division,
                "{$v->email} / {$v->phone}",
                ['badge' => $v->status, 'tone' => in_array($v->status, ['approved', 'active'], true) ? '' : 'badge-warn'],
            ])->all(),
        ]);
    }

    public function collaborations(Request $request): View
    {
        $collaborations = Collaboration::query()->latest()->get();

        return view('letters.data-report', [
            'headerLine1' => 'DATA',
            'headerLine2' => 'KEMITRAAN &',
            'headerLine3' => 'KOLABORASI',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Daftar Pengajuan Kolaborasi & Kemitraan',
            'docSubtitle' => 'Rekapitulasi pengajuan sinergi kegiatan dari organisasi dan komunitas mitra.',
            'docCode' => 'SURAT / DATA KOLABORASI',
            'totalCount' => $collaborations->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Ketua Takmir Masjid Missi Islam',
            'kpis' => [
                ['label' => 'Total Pengajuan', 'value' => $collaborations->count()],
                ['label' => 'Disetujui', 'value' => $collaborations->where('status', 'approved')->count()],
                ['label' => 'Menunggu Review', 'value' => $collaborations->where('status', 'pending')->count()],
            ],
            'columns' => [
                ['label' => 'Kode'],
                ['label' => 'Organisasi'],
                ['label' => 'Narahubung'],
                ['label' => 'Jenis Kolaborasi'],
                ['label' => 'Tanggal Usulan'],
                ['label' => 'Status'],
            ],
            'rows' => $collaborations->map(fn (Collaboration $c) => [
                $c->collaboration_code,
                $c->organization_name,
                "{$c->contact_name} ({$c->phone})",
                $c->collaboration_type,
                $c->preferred_date?->format('d/m/Y') ?? '-',
                ['badge' => $c->status, 'tone' => $c->status === 'approved' ? '' : 'badge-warn'],
            ])->all(),
        ]);
    }

    public function facilities(Request $request): View
    {
        $facilities = Facility::query()->orderBy('name')->get();

        return view('letters.data-report', [
            'headerLine1' => 'INVENTARIS',
            'headerLine2' => 'FASILITAS',
            'headerLine3' => 'MASJID',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Laporan Inventaris & Kondisi Fasilitas Masjid',
            'docSubtitle' => 'Daftar ruangan, perlengkapan, kapasitas, kondisi fisik, dan status ketersediaan.',
            'docCode' => 'SURAT / INVENTARIS FASILITAS',
            'totalCount' => $facilities->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Bidang Sarana & Prasarana',
            'kpis' => [
                ['label' => 'Total Fasilitas', 'value' => $facilities->count()],
                ['label' => 'Kondisi Baik', 'value' => $facilities->where('condition', 'good')->count()],
                ['label' => 'Perlu Perawatan', 'value' => $facilities->whereIn('condition', ['needs_maintenance', 'under_repair'])->count()],
                ['label' => 'Siap Digunakan', 'value' => $facilities->where('status', 'available')->count()],
            ],
            'columns' => [
                ['label' => 'Kode'],
                ['label' => 'Nama Fasilitas'],
                ['label' => 'Kategori'],
                ['label' => 'Lokasi'],
                ['label' => 'Kapasitas', 'align' => 'right'],
                ['label' => 'Kondisi'],
                ['label' => 'Status'],
            ],
            'rows' => $facilities->map(fn (Facility $f) => [
                $f->code,
                $f->name,
                $f->category,
                $f->location ?? '-',
                $f->capacity ? (string) $f->capacity : '-',
                ['badge' => $f->condition, 'tone' => $f->condition === 'good' ? '' : 'badge-warn'],
                $f->status,
            ])->all(),
        ]);
    }

    public function users(Request $request): View
    {
        $users = User::query()->with('roles:id,name')->orderBy('name')->get();

        return view('letters.data-report', [
            'headerLine1' => 'DAFTAR',
            'headerLine2' => 'AKUN &',
            'headerLine3' => 'PENGGUNA',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Daftar Akun Pengguna & Hak Akses Sistem',
            'docSubtitle' => 'Rekapitulasi akun pengurus, pengajar TPQ, wali santri, dan anggota.',
            'docCode' => 'SURAT / DATA PENGGUNA',
            'totalCount' => $users->count(),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Administrator Sistem MissiConnect',
            'columns' => [
                ['label' => 'Nama'],
                ['label' => 'Username'],
                ['label' => 'Email'],
                ['label' => 'Peran (Roles)'],
                ['label' => 'Terdaftar'],
            ],
            'rows' => $users->map(fn (User $u) => [
                $u->name,
                $u->username ?? '-',
                $u->email,
                $u->roles->pluck('name')->implode(', ') ?: 'Member',
                $u->created_at?->format('d/m/Y') ?? '-',
            ])->all(),
        ]);
    }

    public function summaryReport(Request $request): View
    {
        $income = (int) FinancialTransaction::query()->where('type', 'income')->sum('amount');
        $expense = (int) FinancialTransaction::query()->where('type', 'expense')->sum('amount');
        $verifiedDonations = (int) Donation::query()->where('status', 'verified')->sum('amount');

        $rows = [
            ['Program & Agenda', 'Program Terbit', (string) Program::query()->where('status', 'published')->count()],
            ['Program & Agenda', 'Agenda Mendatang', (string) Event::query()->where('status', 'published')->where('starts_at', '>=', now())->count()],
            ['Program & Agenda', 'Total Pendaftar Program', (string) Registration::query()->count()],
            ['Program & Agenda', 'Pendaftar Terkonfirmasi', (string) Registration::query()->where('status', 'confirmed')->count()],
            ['Donasi & Wakaf', 'Kampanye Aktif', (string) Campaign::query()->where('status', 'active')->count()],
            ['Donasi & Wakaf', 'Total Donasi Terverifikasi', 'Rp '.number_format($verifiedDonations, 0, ',', '.')],
            ['Donasi & Wakaf', 'Donasi Menunggu Verifikasi', (string) Donation::query()->whereIn('status', ['pending', 'review'])->count()],
            ['Keuangan Masjid', 'Total Pemasukan', 'Rp '.number_format($income, 0, ',', '.')],
            ['Keuangan Masjid', 'Total Pengeluaran', 'Rp '.number_format($expense, 0, ',', '.')],
            ['Keuangan Masjid', 'Saldo Bersih', 'Rp '.number_format($income - $expense, 0, ',', '.')],
            ['TPQ & Komunitas', 'Santri Aktif TPQ', (string) Student::query()->where('status', 'active')->count()],
            ['TPQ & Komunitas', 'Pengajar Aktif TPQ', (string) Teacher::query()->where('status', 'active')->count()],
            ['TPQ & Komunitas', 'Kelas Aktif TPQ', (string) TpqClass::query()->where('status', 'active')->count()],
            ['TPQ & Komunitas', 'Relawan Aktif / Disetujui', (string) Volunteer::query()->whereIn('status', ['approved', 'active'])->count()],
            ['Fasilitas Masjid', 'Total Fasilitas Terdata', (string) Facility::query()->count()],
            ['Fasilitas Masjid', 'Fasilitas Kondisi Baik', (string) Facility::query()->where('condition', 'good')->count()],
        ];

        return view('letters.data-report', [
            'headerLine1' => 'LAPORAN',
            'headerLine2' => 'TERPADU',
            'headerLine3' => 'MASJID',
            'headerSubtitle' => 'MASJID MISSI ISLAM',
            'docTitle' => 'Laporan Ringkasan Eksekutif MissiConnect',
            'docSubtitle' => 'Ringkasan terpadu seluruh modul program, donasi, keuangan, TPQ, komunitas, dan fasilitas.',
            'docCode' => 'SURAT / LAPORAN TERPADU',
            'totalCount' => count($rows),
            'printedBy' => $request->user()?->name,
            'signatureTitle' => 'Ketua Takmir Masjid Missi Islam',
            'kpis' => [
                ['label' => 'Donasi Terverifikasi', 'value' => 'Rp '.number_format($verifiedDonations, 0, ',', '.')],
                ['label' => 'Saldo Keuangan', 'value' => 'Rp '.number_format($income - $expense, 0, ',', '.')],
                ['label' => 'Santri Aktif TPQ', 'value' => Student::query()->where('status', 'active')->count()],
                ['label' => 'Total Pendaftar', 'value' => Registration::query()->count()],
            ],
            'columns' => [
                ['label' => 'Modul'],
                ['label' => 'Indikator'],
                ['label' => 'Nilai', 'align' => 'right'],
            ],
            'rows' => $rows,
        ]);
    }
}
