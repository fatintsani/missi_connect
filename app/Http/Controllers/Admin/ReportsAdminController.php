<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Facility;
use App\Models\FinancialTransaction;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqClass;
use App\Models\Volunteer;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportsAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $actionFilter = $request->string('action')->toString();
        $search = $request->string('search')->toString();

        $logs = ActivityLog::query()
            ->with('user:id,name,email')
            ->when($actionFilter !== '', fn ($q) => $q->where('action', 'like', $actionFilter.'%'))
            ->when($search !== '', fn ($q) => $q->where('description', 'like', '%'.$search.'%'))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Reports/Index', [
            'summary' => $this->buildSummary(),
            'logs' => $logs,
            'filters' => [
                'action' => $actionFilter,
                'search' => $search,
            ],
        ]);
    }

    public function export(): StreamedResponse
    {
        $summary = $this->buildSummary();
        $filename = 'missiconnect-summary-report-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($summary) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['Module', 'Metric', 'Value']);

            foreach ($summary as $module => $metrics) {
                foreach ($metrics as $key => $value) {
                    fputcsv($handle, [ucfirst($module), $key, (string) $value]);
                }
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return array<string, array<string, int>>
     */
    protected function buildSummary(): array
    {
        $income = (int) FinancialTransaction::query()->where('type', 'income')->sum('amount');
        $expense = (int) FinancialTransaction::query()->where('type', 'expense')->sum('amount');

        return [
            'programs' => [
                'published_programs' => Program::query()->where('status', 'published')->count(),
                'upcoming_events' => Event::query()->where('status', 'published')->where('starts_at', '>=', now())->count(),
                'total_registrations' => Registration::query()->count(),
                'confirmed_registrations' => Registration::query()->where('status', 'confirmed')->count(),
                'waitlisted_registrations' => Registration::query()->where('status', 'waitlisted')->count(),
            ],
            'donations' => [
                'active_campaigns' => Campaign::query()->where('status', 'active')->count(),
                'verified_donations_total' => (int) Donation::query()->where('status', 'verified')->sum('amount'),
                'verified_donations_count' => Donation::query()->where('status', 'verified')->count(),
                'pending_donations_count' => Donation::query()->whereIn('status', ['pending', 'review'])->count(),
            ],
            'finance' => [
                'total_income' => $income,
                'total_expense' => $expense,
                'net_balance' => $income - $expense,
            ],
            'community_tpq' => [
                'active_volunteers' => Volunteer::query()->whereIn('status', ['approved', 'active'])->count(),
                'pending_volunteers' => Volunteer::query()->where('status', 'pending')->count(),
                'active_students' => Student::query()->where('status', 'active')->count(),
                'active_classes' => TpqClass::query()->where('status', 'active')->count(),
                'active_teachers' => Teacher::query()->where('status', 'active')->count(),
            ],
            'facilities' => [
                'total_facilities' => Facility::query()->count(),
                'needs_maintenance' => Facility::query()->whereIn('condition', ['needs_maintenance', 'under_repair'])->count(),
            ],
        ];
    }
}
