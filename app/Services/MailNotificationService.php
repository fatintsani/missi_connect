<?php

namespace App\Services;

use App\Mail\ActivityNotificationMail;
use App\Mail\WelcomeAccountMail;
use App\Models\Collaboration;
use App\Models\ContactMessage;
use App\Models\Donation;
use App\Models\LearningRecord;
use App\Models\Registration;
use App\Models\Setting;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqAnnouncement;
use App\Models\TpqParent;
use App\Models\User;
use App\Models\Volunteer;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class MailNotificationService
{
    public function sendWelcomeAccount(
        User $user,
        ?string $plainPassword = null,
        array $roleNames = [],
        bool $createdByAdmin = false,
    ): void {
        if (! $this->isValidEmail($user->email)) {
            return;
        }

        $this->safeSend($user->email, new WelcomeAccountMail(
            userName: $user->name,
            email: $user->email,
            username: $user->username,
            plainPassword: $plainPassword,
            roles: $roleNames,
            loginUrl: url('/login'),
            createdByAdmin: $createdByAdmin,
        ));
    }

    public function sendProgramRegistrationCreated(Registration $registration): void
    {
        $registration->loadMissing(['program:id,title', 'event:id,title']);

        $programTitle = $registration->program?->title ?? 'Program Masjid';
        $eventTitle = $registration->event?->title;
        $isWaitlisted = $registration->status === 'waitlisted';
        $statusLabel = $this->registrationStatusLabel($registration->status);

        $details = array_filter([
            'Kode Registrasi' => $registration->registration_code,
            'Program' => $programTitle,
            'Kegiatan' => $eventTitle,
            'Nama Peserta' => $registration->participant_name,
            'Status' => $statusLabel,
        ]);

        if ($this->isValidEmail($registration->participant_email)) {
            $this->safeSend($registration->participant_email, new ActivityNotificationMail(
                mailSubject: "Konfirmasi Pendaftaran {$programTitle} ({$registration->registration_code})",
                headerEyebrow: 'Pendaftaran Program MissiConnect',
                headerTitle: $isWaitlisted ? 'Anda Masuk Daftar Tunggu' : 'Pendaftaran Berhasil Diterima',
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$registration->participant_name}.",
                intro: $isWaitlisted
                    ? "Pendaftaran Anda untuk program {$programTitle} telah kami terima dan saat ini masuk ke daftar tunggu (waitlist). Kami akan menghubungi Anda apabila kuota tersedia."
                    : "Terima kasih telah mendaftar pada program {$programTitle}. Pendaftaran Anda telah tercatat dan sedang menunggu konfirmasi pengurus.",
                details: $details,
                badge: [
                    'label' => $statusLabel,
                    'tone' => $isWaitlisted ? 'warning' : 'info',
                ],
                actionText: 'Lihat Status Pendaftaran',
                actionUrl: route('registrations.show', $registration->registration_code),
                outro: 'Simpan kode registrasi Anda untuk memantau status pendaftaran secara berkala.',
            ));
        }

        $this->notifyAdmins(new ActivityNotificationMail(
            mailSubject: "[Admin] Pendaftaran Baru: {$programTitle} ({$registration->registration_code})",
            headerEyebrow: 'Notifikasi Aktivitas Admin',
            headerTitle: 'Pendaftaran Program Baru',
            greeting: "Assalamu'alaikum Pengurus MissiConnect,",
            intro: "Terdapat pendaftaran baru untuk program {$programTitle} yang memerlukan peninjauan.",
            details: $details + [
                'Email Peserta' => $registration->participant_email,
                'No. HP' => $registration->participant_phone,
            ],
            badge: ['label' => $statusLabel, 'tone' => $isWaitlisted ? 'warning' : 'info'],
            actionText: 'Kelola Pendaftaran',
            actionUrl: url('/admin/registrations'),
        ));
    }

    public function sendProgramRegistrationUpdated(Registration $registration): void
    {
        if (! $this->isValidEmail($registration->participant_email)) {
            return;
        }

        $registration->loadMissing(['program:id,title', 'event:id,title']);
        $programTitle = $registration->program?->title ?? 'Program Masjid';
        $statusLabel = $this->registrationStatusLabel($registration->status);
        $tone = match ($registration->status) {
            'confirmed' => 'success',
            'waitlisted' => 'warning',
            'cancelled' => 'danger',
            default => 'info',
        };

        $details = array_filter([
            'Kode Registrasi' => $registration->registration_code,
            'Program' => $programTitle,
            'Kegiatan' => $registration->event?->title,
            'Status Terbaru' => $statusLabel,
            'Status Check-In' => $registration->checked_in_at ? 'Sudah Check-In' : null,
        ]);

        $callout = ! empty($registration->admin_notes)
            ? ['title' => 'Catatan Pengurus', 'body' => $registration->admin_notes, 'tone' => 'info']
            : null;

        $this->safeSend($registration->participant_email, new ActivityNotificationMail(
            mailSubject: "Pembaruan Status Pendaftaran {$programTitle} ({$registration->registration_code})",
            headerEyebrow: 'Pendaftaran Program MissiConnect',
            headerTitle: 'Pembaruan Status Pendaftaran',
            greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$registration->participant_name}.",
            intro: "Status pendaftaran Anda untuk program {$programTitle} telah diperbarui menjadi {$statusLabel}.",
            details: $details,
            badge: ['label' => $statusLabel, 'tone' => $tone],
            callout: $callout,
            actionText: 'Lihat Detail Pendaftaran',
            actionUrl: route('registrations.show', $registration->registration_code),
        ));
    }

    public function sendDonationSubmitted(Donation $donation): void
    {
        $donation->loadMissing('campaign:id,title');
        $campaignTitle = $donation->campaign?->title ?? 'Kampanye Kebaikan';
        $amountFormatted = 'Rp '.number_format((int) $donation->amount, 0, ',', '.');
        $donorDisplay = $donation->is_anonymous ? 'Hamba Allah' : $donation->donor_name;

        $details = [
            'Kode Donasi' => $donation->donation_code,
            'Kampanye' => $campaignTitle,
            'Nominal' => $amountFormatted,
            'Metode Pembayaran' => strtoupper((string) $donation->payment_method),
            'Status' => 'Menunggu Verifikasi',
        ];

        if ($this->isValidEmail($donation->donor_email)) {
            $this->safeSend($donation->donor_email, new ActivityNotificationMail(
                mailSubject: "Konfirmasi Donasi {$donation->donation_code} — {$campaignTitle}",
                headerEyebrow: 'Infaq & Wakaf MissiConnect',
                headerTitle: 'Konfirmasi Donasi Diterima',
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$donorDisplay}.",
                intro: "Jazakumullahu khairan katsiran. Konfirmasi donasi Anda untuk kampanye {$campaignTitle} telah kami terima dan sedang menunggu verifikasi bendahara masjid.",
                details: $details,
                badge: ['label' => 'Menunggu Verifikasi', 'tone' => 'warning'],
                actionText: 'Lacak Status Donasi',
                actionUrl: route('donations.show', $donation->donation_code),
                outro: 'Anda akan menerima email pemberitahuan kembali setelah donasi diverifikasi.',
            ));
        }

        $this->notifyAdmins(new ActivityNotificationMail(
            mailSubject: "[Admin] Donasi Baru Menunggu Verifikasi ({$donation->donation_code})",
            headerEyebrow: 'Notifikasi Aktivitas Admin',
            headerTitle: 'Donasi Baru Masuk',
            greeting: "Assalamu'alaikum Pengurus MissiConnect,",
            intro: "Terdapat konfirmasi donasi baru sebesar {$amountFormatted} untuk kampanye {$campaignTitle} yang perlu diverifikasi.",
            details: $details + [
                'Donatur' => $donorDisplay,
                'Email' => $donation->donor_email ?: '-',
                'No. HP' => $donation->donor_phone ?: '-',
            ],
            badge: ['label' => 'Perlu Verifikasi', 'tone' => 'warning'],
            actionText: 'Verifikasi Donasi',
            actionUrl: url('/admin/donations'),
        ));
    }

    public function sendDonationStatusUpdated(Donation $donation): void
    {
        if (! $this->isValidEmail($donation->donor_email)) {
            return;
        }

        $donation->loadMissing('campaign:id,title');
        $campaignTitle = $donation->campaign?->title ?? 'Kampanye Kebaikan';
        $amountFormatted = 'Rp '.number_format((int) $donation->amount, 0, ',', '.');
        $donorDisplay = $donation->is_anonymous ? 'Hamba Allah' : $donation->donor_name;

        [$statusLabel, $tone, $intro] = match ($donation->status) {
            'verified' => [
                'Terverifikasi',
                'success',
                "Alhamdulillah, donasi Anda sebesar {$amountFormatted} untuk kampanye {$campaignTitle} telah berhasil diverifikasi. Semoga menjadi amal jariyah yang diterima Allah SWT.",
            ],
            'rejected' => [
                'Ditolak',
                'danger',
                "Mohon maaf, konfirmasi donasi Anda untuk kampanye {$campaignTitle} belum dapat kami verifikasi.",
            ],
            'review' => [
                'Dalam Peninjauan',
                'warning',
                "Donasi Anda untuk kampanye {$campaignTitle} saat ini sedang dalam peninjauan tim verifikasi kami.",
            ],
            default => [
                'Menunggu Verifikasi',
                'info',
                "Status donasi Anda untuk kampanye {$campaignTitle} telah diperbarui.",
            ],
        };

        $callout = $donation->status === 'rejected' && ! empty($donation->rejection_reason)
            ? ['title' => 'Alasan Penolakan', 'body' => $donation->rejection_reason, 'tone' => 'danger']
            : null;

        $this->safeSend($donation->donor_email, new ActivityNotificationMail(
            mailSubject: "Status Donasi {$donation->donation_code}: {$statusLabel}",
            headerEyebrow: 'Infaq & Wakaf MissiConnect',
            headerTitle: 'Pembaruan Status Donasi',
            greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$donorDisplay}.",
            intro: $intro,
            details: [
                'Kode Donasi' => $donation->donation_code,
                'Kampanye' => $campaignTitle,
                'Nominal' => $amountFormatted,
                'Status' => $statusLabel,
            ],
            badge: ['label' => $statusLabel, 'tone' => $tone],
            callout: $callout,
            actionText: 'Lihat Detail Donasi',
            actionUrl: route('donations.show', $donation->donation_code),
        ));
    }

    public function sendVolunteerSubmitted(Volunteer $volunteer): void
    {
        $typeLabel = $volunteer->type === 'community' ? 'Anggota Komunitas' : 'Relawan';
        $details = [
            'Kode Aplikasi' => $volunteer->application_code,
            'Jenis' => $typeLabel,
            'Nama Lengkap' => $volunteer->full_name,
            'Divisi Pilihan' => $volunteer->preferred_division,
            'Status' => 'Menunggu Peninjauan',
        ];

        if ($this->isValidEmail($volunteer->email)) {
            $this->safeSend($volunteer->email, new ActivityNotificationMail(
                mailSubject: "Pendaftaran {$typeLabel} Diterima ({$volunteer->application_code})",
                headerEyebrow: 'Komunitas & Relawan MissiConnect',
                headerTitle: "Pendaftaran {$typeLabel} Diterima",
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$volunteer->full_name}.",
                intro: "Terima kasih telah mendaftar sebagai {$typeLabel} di Masjid Missi Islam. Pengurus akan meninjau data Anda dan menghubungi Anda kembali.",
                details: $details,
                badge: ['label' => 'Menunggu Peninjauan', 'tone' => 'info'],
                actionText: 'Kunjungi Halaman Komunitas',
                actionUrl: url('/community'),
            ));
        }

        $this->notifyAdmins(new ActivityNotificationMail(
            mailSubject: "[Admin] Pendaftaran {$typeLabel} Baru ({$volunteer->application_code})",
            headerEyebrow: 'Notifikasi Aktivitas Admin',
            headerTitle: "Pendaftar {$typeLabel} Baru",
            greeting: "Assalamu'alaikum Pengurus MissiConnect,",
            intro: "Ada pendaftaran {$typeLabel} baru untuk divisi {$volunteer->preferred_division}.",
            details: $details + [
                'Email' => $volunteer->email,
                'No. HP' => $volunteer->phone,
            ],
            badge: ['label' => 'Menunggu Peninjauan', 'tone' => 'warning'],
            actionText: 'Kelola Komunitas & Relawan',
            actionUrl: url('/admin/community'),
        ));
    }

    public function sendVolunteerStatusUpdated(Volunteer $volunteer): void
    {
        if (! $this->isValidEmail($volunteer->email)) {
            return;
        }

        $statusLabel = $this->genericStatusLabel($volunteer->status);
        $tone = $this->genericStatusTone($volunteer->status);
        $callout = ! empty($volunteer->admin_notes)
            ? ['title' => 'Catatan Pengurus', 'body' => $volunteer->admin_notes, 'tone' => 'info']
            : null;

        $this->safeSend($volunteer->email, new ActivityNotificationMail(
            mailSubject: "Pembaruan Status Relawan ({$volunteer->application_code}): {$statusLabel}",
            headerEyebrow: 'Komunitas & Relawan MissiConnect',
            headerTitle: 'Pembaruan Status Pendaftaran Relawan',
            greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$volunteer->full_name}.",
            intro: "Status pendaftaran Anda untuk divisi {$volunteer->preferred_division} telah diperbarui menjadi {$statusLabel}.",
            details: [
                'Kode Aplikasi' => $volunteer->application_code,
                'Divisi' => $volunteer->preferred_division,
                'Status Terbaru' => $statusLabel,
            ],
            badge: ['label' => $statusLabel, 'tone' => $tone],
            callout: $callout,
            actionText: 'Lihat Komunitas MissiConnect',
            actionUrl: url('/community'),
        ));
    }

    public function sendCollaborationSubmitted(Collaboration $collaboration): void
    {
        $details = [
            'Kode Kolaborasi' => $collaboration->collaboration_code,
            'Organisasi' => $collaboration->organization_name,
            'Narahubung' => $collaboration->contact_name,
            'Jenis Kolaborasi' => $collaboration->collaboration_type,
            'Status' => 'Menunggu Peninjauan',
        ];

        if ($this->isValidEmail($collaboration->email)) {
            $this->safeSend($collaboration->email, new ActivityNotificationMail(
                mailSubject: "Pengajuan Kolaborasi Diterima ({$collaboration->collaboration_code})",
                headerEyebrow: 'Kemitraan & Kolaborasi MissiConnect',
                headerTitle: 'Pengajuan Kolaborasi Diterima',
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$collaboration->contact_name}.",
                intro: "Terima kasih atas pengajuan kolaborasi dari {$collaboration->organization_name}. Tim pengurus kami akan meninjau proposal Anda.",
                details: $details,
                badge: ['label' => 'Menunggu Peninjauan', 'tone' => 'info'],
                actionText: 'Kunjungi MissiConnect',
                actionUrl: url('/community'),
            ));
        }

        $this->notifyAdmins(new ActivityNotificationMail(
            mailSubject: "[Admin] Pengajuan Kolaborasi Baru: {$collaboration->organization_name}",
            headerEyebrow: 'Notifikasi Aktivitas Admin',
            headerTitle: 'Pengajuan Kolaborasi Baru',
            greeting: "Assalamu'alaikum Pengurus MissiConnect,",
            intro: "Terdapat pengajuan kolaborasi baru dari {$collaboration->organization_name}.",
            details: $details + [
                'Email' => $collaboration->email,
                'No. HP' => $collaboration->phone,
            ],
            badge: ['label' => 'Menunggu Peninjauan', 'tone' => 'warning'],
            callout: ['title' => 'Ringkasan Proposal', 'body' => $collaboration->proposal_summary, 'tone' => 'neutral'],
            actionText: 'Tinjau Kolaborasi',
            actionUrl: url('/admin/community'),
        ));
    }

    public function sendCollaborationStatusUpdated(Collaboration $collaboration): void
    {
        if (! $this->isValidEmail($collaboration->email)) {
            return;
        }

        $statusLabel = $this->genericStatusLabel($collaboration->status);
        $tone = $this->genericStatusTone($collaboration->status);
        $callout = ! empty($collaboration->admin_notes)
            ? ['title' => 'Catatan Pengurus', 'body' => $collaboration->admin_notes, 'tone' => 'info']
            : null;

        $this->safeSend($collaboration->email, new ActivityNotificationMail(
            mailSubject: "Pembaruan Status Kolaborasi ({$collaboration->collaboration_code}): {$statusLabel}",
            headerEyebrow: 'Kemitraan & Kolaborasi MissiConnect',
            headerTitle: 'Pembaruan Status Kolaborasi',
            greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$collaboration->contact_name}.",
            intro: "Status pengajuan kolaborasi untuk {$collaboration->organization_name} telah diperbarui menjadi {$statusLabel}.",
            details: [
                'Kode Kolaborasi' => $collaboration->collaboration_code,
                'Organisasi' => $collaboration->organization_name,
                'Status Terbaru' => $statusLabel,
            ],
            badge: ['label' => $statusLabel, 'tone' => $tone],
            callout: $callout,
            actionText: 'Kunjungi MissiConnect',
            actionUrl: url('/community'),
        ));
    }

    public function sendContactMessageReceived(ContactMessage $message): void
    {
        if ($this->isValidEmail($message->email)) {
            $this->safeSend($message->email, new ActivityNotificationMail(
                mailSubject: 'Pesan Anda Telah Kami Terima — MissiConnect',
                headerEyebrow: 'Layanan Kontak MissiConnect',
                headerTitle: 'Terima Kasih Telah Menghubungi Kami',
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, {$message->name}.",
                intro: 'Pesan Anda telah kami terima. Pengurus Masjid Missi Islam akan meninjau dan merespons pesan Anda secepatnya.',
                details: array_filter([
                    'Subjek' => $message->subject ?: 'Pertanyaan Umum',
                    'Email' => $message->email,
                    'No. HP' => $message->phone,
                ]),
                callout: ['title' => 'Isi Pesan Anda', 'body' => $message->message, 'tone' => 'neutral'],
                actionText: 'Kunjungi Beranda',
                actionUrl: url('/'),
            ));
        }

        $this->notifyAdmins(new ActivityNotificationMail(
            mailSubject: '[Admin] Pesan Kontak Baru: '.($message->subject ?: $message->name),
            headerEyebrow: 'Notifikasi Aktivitas Admin',
            headerTitle: 'Pesan Kontak Baru Masuk',
            greeting: "Assalamu'alaikum Pengurus MissiConnect,",
            intro: 'Terdapat pesan baru dari pengunjung website melalui halaman Kontak.',
            details: array_filter([
                'Pengirim' => $message->name,
                'Email' => $message->email,
                'No. HP' => $message->phone,
                'Subjek' => $message->subject ?: '-',
            ]),
            callout: ['title' => 'Isi Pesan', 'body' => $message->message, 'tone' => 'info'],
            actionText: 'Buka Manajemen Pesan',
            actionUrl: url('/admin/cms'),
        ));
    }

    public function sendTpqRegistrationAdminAlert(Student $student, string $parentName, string $parentEmail): void
    {
        $this->notifyAdmins(new ActivityNotificationMail(
            mailSubject: "[Admin] Pendaftaran Santri TPQ Baru: {$student->full_name} ({$student->student_code})",
            headerEyebrow: 'Notifikasi Aktivitas Admin',
            headerTitle: 'Pendaftaran Santri TPQ Baru',
            greeting: "Assalamu'alaikum Pengurus TPQ Missi Islam,",
            intro: 'Terdapat pendaftaran santri baru yang memerlukan peninjauan dan penempatan kelas.',
            details: [
                'Kode Santri' => $student->student_code,
                'Nama Santri' => $student->full_name,
                'Tingkat' => $student->level,
                'Wali Santri' => $parentName,
                'Email Wali' => $parentEmail,
                'Status' => 'Menunggu Persetujuan',
            ],
            badge: ['label' => 'Santri Baru (Pending)', 'tone' => 'warning'],
            actionText: 'Kelola Data TPQ',
            actionUrl: url('/admin/tpq'),
        ));
    }

    public function sendTpqStudentStatusUpdated(Student $student): void
    {
        $student->loadMissing(['parents.user:id,email', 'classes:id,name']);
        $emails = $student->parents
            ->map(fn (TpqParent $p) => $p->email ?: $p->user?->email)
            ->filter(fn ($email) => $this->isValidEmail($email))
            ->unique()
            ->values();

        if ($emails->isEmpty()) {
            return;
        }

        $statusLabel = match ($student->status) {
            'active' => 'Aktif',
            'graduated' => 'Lulus',
            'inactive' => 'Nonaktif',
            default => 'Menunggu Persetujuan',
        };
        $tone = match ($student->status) {
            'active', 'graduated' => 'success',
            'inactive' => 'danger',
            default => 'warning',
        };
        $classNames = $student->classes->pluck('name')->implode(', ');

        foreach ($emails as $email) {
            $this->safeSend($email, new ActivityNotificationMail(
                mailSubject: "Pembaruan Status Santri TPQ: {$student->full_name} ({$statusLabel})",
                headerEyebrow: 'TPQ Missi Islam Majalengka',
                headerTitle: 'Pembaruan Status Santri',
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, Wali Santri.",
                intro: "Status kepesertaan santri atas nama {$student->full_name} di TPQ Missi Islam telah diperbarui.",
                details: array_filter([
                    'Kode Santri' => $student->student_code,
                    'Nama Santri' => $student->full_name,
                    'Tingkat' => $student->level,
                    'Kelas' => $classNames !== '' ? $classNames : null,
                    'Status' => $statusLabel,
                ]),
                badge: ['label' => $statusLabel, 'tone' => $tone],
                actionText: 'Buka Portal Wali Santri',
                actionUrl: url('/tpq/portal'),
            ));
        }
    }

    public function sendTpqAnnouncement(TpqAnnouncement $announcement): void
    {
        $audience = $announcement->target_audience;
        $emails = collect();

        if (in_array($audience, ['all', 'parents'], true)) {
            $parentEmails = TpqParent::query()
                ->with('user:id,email')
                ->get()
                ->map(fn (TpqParent $p) => $p->email ?: $p->user?->email);
            $emails = $emails->merge($parentEmails);
        }

        if (in_array($audience, ['all', 'teachers'], true)) {
            $teacherEmails = Teacher::query()
                ->where('status', 'active')
                ->with('user:id,email')
                ->get()
                ->map(fn (Teacher $t) => $t->user?->email);
            $emails = $emails->merge($teacherEmails);
        }

        $recipients = $emails
            ->filter(fn ($email) => $this->isValidEmail($email))
            ->unique()
            ->values();

        foreach ($recipients as $email) {
            $this->safeSend($email, new ActivityNotificationMail(
                mailSubject: "[Pengumuman TPQ] {$announcement->title}",
                headerEyebrow: 'Pengumuman TPQ Missi Islam',
                headerTitle: $announcement->title,
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
                intro: 'Terdapat pengumuman terbaru dari pengurus TPQ Missi Islam Majalengka:',
                callout: ['body' => $announcement->content, 'tone' => 'info'],
                actionText: 'Buka Portal TPQ',
                actionUrl: url('/tpq/portal'),
            ));
        }
    }

    public function sendTpqLearningRecordCreated(LearningRecord $record): void
    {
        $record->loadMissing(['student.parents.user:id,email', 'tpqClass:id,name', 'teacher:id,full_name']);
        $student = $record->student;
        if (! $student) {
            return;
        }

        $emails = $student->parents
            ->map(fn (TpqParent $p) => $p->email ?: $p->user?->email)
            ->filter(fn ($email) => $this->isValidEmail($email))
            ->unique()
            ->values();

        if ($emails->isEmpty()) {
            return;
        }

        $callout = ! empty($record->notes)
            ? ['title' => 'Catatan Ustadz/Ustadzah', 'body' => $record->notes, 'tone' => 'neutral']
            : null;

        foreach ($emails as $email) {
            $this->safeSend($email, new ActivityNotificationMail(
                mailSubject: "Catatan Pembelajaran TPQ: {$student->full_name}",
                headerEyebrow: 'TPQ Missi Islam Majalengka',
                headerTitle: 'Laporan Perkembangan Belajar Santri',
                greeting: "Assalamu'alaikum warahmatullahi wabarakatuh, Wali Santri.",
                intro: "Berikut adalah catatan pembelajaran terbaru untuk ananda {$student->full_name}:",
                details: array_filter([
                    'Nama Santri' => $student->full_name,
                    'Kelas' => $record->tpqClass?->name,
                    'Pengajar' => $record->teacher?->full_name,
                    'Tanggal' => $record->recorded_date?->format('d M Y') ?? (string) $record->recorded_date,
                    'Materi' => $record->material,
                    'Capaian' => ucfirst(str_replace('_', ' ', (string) $record->progress_status)),
                ]),
                callout: $callout,
                actionText: 'Pantau di Portal Wali',
                actionUrl: url('/tpq/portal'),
            ));
        }
    }

    /**
     * @return array<int, string>
     */
    public function resolveAdminEmails(): array
    {
        $emails = collect();

        $siteEmail = Setting::getValue('email');
        if ($this->isValidEmail($siteEmail)) {
            $emails->push(strtolower(trim((string) $siteEmail)));
        }

        $adminUserEmails = User::query()
            ->whereHas('roles', fn ($q) => $q->whereIn('slug', ['super-admin', 'cms-admin']))
            ->pluck('email');

        foreach ($adminUserEmails as $adminEmail) {
            if ($this->isValidEmail($adminEmail)) {
                $emails->push(strtolower(trim((string) $adminEmail)));
            }
        }

        $unique = $emails->unique()->values()->all();

        if ($unique === []) {
            $fallback = config('mail.from.address');
            if ($this->isValidEmail($fallback)) {
                return [(string) $fallback];
            }
        }

        return $unique;
    }

    protected function notifyAdmins(Mailable $mailable): void
    {
        $adminEmails = $this->resolveAdminEmails();
        if ($adminEmails === []) {
            return;
        }

        $this->safeSend($adminEmails, $mailable);
    }

    /**
     * @param  string|array<int, string>  $to
     */
    protected function safeSend(string|array $to, Mailable $mailable): void
    {
        try {
            Mail::to($to)->send($mailable);
        } catch (\Throwable $e) {
            Log::warning('Failed to send MissiConnect notification email.', [
                'recipients' => $to,
                'mailable' => $mailable::class,
                'error' => $e->getMessage(),
            ]);
        }
    }

    protected function isValidEmail(?string $email): bool
    {
        return is_string($email) && filter_var(trim($email), FILTER_VALIDATE_EMAIL) !== false;
    }

    protected function registrationStatusLabel(string $status): string
    {
        return match ($status) {
            'confirmed' => 'Dikonfirmasi',
            'waitlisted' => 'Daftar Tunggu',
            'cancelled' => 'Dibatalkan',
            default => 'Menunggu Konfirmasi',
        };
    }

    protected function genericStatusLabel(string $status): string
    {
        return match ($status) {
            'approved' => 'Disetujui',
            'active' => 'Aktif',
            'rejected' => 'Ditolak',
            'review' => 'Dalam Peninjauan',
            default => 'Menunggu Peninjauan',
        };
    }

    protected function genericStatusTone(string $status): string
    {
        return match ($status) {
            'approved', 'active' => 'success',
            'rejected' => 'danger',
            'review' => 'warning',
            default => 'info',
        };
    }
}
