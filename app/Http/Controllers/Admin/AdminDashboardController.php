<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\ContactMessage;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Gallery;
use App\Models\HomepageSection;
use App\Models\Page;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Student;
use App\Models\Volunteer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Overview', [
            'stats' => [
                'publishedPrograms' => Program::query()->where('status', 'published')->count(),
                'totalPrograms' => Program::query()->count(),
                'upcomingEvents' => Event::query()->where('status', 'published')->where('starts_at', '>=', now())->count(),
                'activeCampaigns' => Campaign::query()->where('status', 'active')->count(),
                'verifiedDonationsTotal' => (int) Campaign::query()->sum('verified_amount'),
                'publishedGalleries' => Gallery::query()->where('status', 'published')->count(),
                'publishedPages' => Page::query()->where('status', 'published')->count(),
                'enabledSections' => HomepageSection::query()->where('is_enabled', true)->count(),
                'unreadMessages' => ContactMessage::query()->where('status', 'new')->count(),
                'totalRegistrations' => Registration::query()->count(),
                'pendingRegistrations' => Registration::query()->where('status', 'pending')->count(),
                'pendingDonations' => Donation::query()->whereIn('status', ['pending', 'review'])->count(),
                'pendingVolunteers' => Volunteer::query()->where('status', 'pending')->count(),
                'activeStudents' => Student::query()->where('status', 'active')->count(),
            ],
            'campaigns' => Campaign::query()
                ->select(['id', 'title', 'category', 'verified_amount', 'target_amount', 'status'])
                ->latest()
                ->take(6)
                ->get(),
            'recentLogs' => ActivityLog::query()->with('user:id,name')->latest()->take(8)->get(),
            'recentMessages' => ContactMessage::query()->latest()->take(5)->get(),
        ]);
    }

    public function roadmap(string $module): Response|RedirectResponse
    {
        if ($module === 'registrations') {
            return redirect()->route('admin.registrations.index');
        }
        if ($module === 'donations') {
            return redirect()->route('admin.donations.index');
        }
        if ($module === 'community') {
            return redirect()->route('admin.community.index');
        }
        if ($module === 'tpq') {
            return redirect()->route('admin.tpq.index');
        }
        if ($module === 'finance') {
            return redirect()->route('admin.finance.index');
        }
        if ($module === 'facilities') {
            return redirect()->route('admin.facilities.index');
        }
        if ($module === 'reports') {
            return redirect()->route('admin.reports.index');
        }
        if ($module === 'users-roles') {
            return redirect()->route('admin.users-roles.index');
        }

        $modules = [
            'registrations' => ['title' => 'Registrations Management', 'phase' => 'Phase 2', 'description' => 'Formulir pendaftaran program dinamis, manajemen kuota peserta, dan ekspor data peserta.'],
            'donations' => ['title' => 'Donations & Verification', 'phase' => 'Phase 3', 'description' => 'Manajemen kampanye infaq/wakaf, konfirmasi pembayaran QRIS, dan verifikasi donasi oleh admin.'],
            'community' => ['title' => 'Community & Volunteers', 'phase' => 'Phase 4', 'description' => 'Pendaftaran anggota komunitas, seleksi relawan per divisi, dan penjadwalan kegiatan.'],
            'tpq' => ['title' => 'TPQ Education Portal', 'phase' => 'Phase 4', 'description' => 'Profil santri, wali santri, pengajar, kelas, absensi, dan catatan pembelajaran Al-Qur\'an.'],
            'finance' => ['title' => 'Finance Management', 'phase' => 'Phase 5', 'description' => 'Pencatatan transaksi keuangan masjid, kas masuk/keluar, dan laporan transparansi publik.'],
            'facilities' => ['title' => 'Facility Management', 'phase' => 'Phase 5', 'description' => 'Inventarisasi ruangan, pemeliharaan fasilitas, dan peminjaman aula masjid.'],
            'reports' => ['title' => 'Reports & Analytics', 'phase' => 'Phase 5', 'description' => 'Laporan terpadu program, donasi, partisipasi jamaah, dan perkembangan TPQ.'],
            'users-roles' => ['title' => 'Users & Roles', 'phase' => 'Phase 5', 'description' => 'Pengelolaan akun pengurus, pengajar TPQ, orang tua, dan hak akses berbasis peran.'],
        ];

        abort_unless(isset($modules[$module]), 404);

        return Inertia::render('Admin/RoadmapModule', [
            'moduleKey' => $module,
            'module' => $modules[$module],
        ]);
    }

    public function markNotificationRead(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id' => ['required', 'string', 'max:64'],
        ]);

        $readIds = $request->session()->get('admin_read_notifications', []);
        if (! in_array($validated['id'], $readIds, true)) {
            $readIds[] = $validated['id'];
            $request->session()->put('admin_read_notifications', array_slice($readIds, -200));
        }

        return back();
    }

    public function markAllNotificationsRead(Request $request): RedirectResponse
    {
        $request->session()->put('admin_read_all_at', now()->toISOString());

        return back();
    }
}
