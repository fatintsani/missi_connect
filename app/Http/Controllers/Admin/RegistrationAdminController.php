<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Program;
use App\Models\Registration;
use App\Services\MailNotificationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RegistrationAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'program_id' => $request->string('program_id')->toString(),
            'status' => $request->string('status')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $registrations = $this->filteredQuery($filters)
            ->with(['program:id,title,slug', 'event:id,title,starts_at'])
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Registrations/Index', [
            'registrations' => $registrations,
            'programs' => Program::query()->select('id', 'title')->orderBy('title')->get(),
            'filters' => $filters,
            'stats' => [
                'total' => Registration::query()->count(),
                'pending' => Registration::query()->where('status', 'pending')->count(),
                'confirmed' => Registration::query()->where('status', 'confirmed')->count(),
                'waitlisted' => Registration::query()->where('status', 'waitlisted')->count(),
                'checked_in' => Registration::query()->whereNotNull('checked_in_at')->count(),
            ],
        ]);
    }

    public function update(Request $request, Registration $registration): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Registration::STATUSES)],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
            'checked_in' => ['nullable', 'boolean'],
        ]);

        $previousStatus = $registration->status;
        $previousCheckedIn = $registration->checked_in_at !== null;

        $confirmedAt = $registration->confirmed_at;
        if ($validated['status'] === 'confirmed' && ! $confirmedAt) {
            $confirmedAt = now();
        }

        $checkedInAt = $registration->checked_in_at;
        if (array_key_exists('checked_in', $validated) && $validated['checked_in'] !== null) {
            $checkedInAt = $validated['checked_in'] ? ($checkedInAt ?? now()) : null;
        }

        $registration->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $registration->admin_notes,
            'confirmed_at' => $confirmedAt,
            'checked_in_at' => $checkedInAt,
            'reviewed_by' => $request->user()->id,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'registration.updated',
            'subject_type' => Registration::class,
            'subject_id' => $registration->id,
            'description' => "Memperbarui pendaftaran {$registration->registration_code} menjadi {$registration->status}",
            'ip_address' => $request->ip(),
        ]);

        if ($previousStatus !== $registration->status || (! $previousCheckedIn && $registration->checked_in_at !== null)) {
            app(MailNotificationService::class)->sendProgramRegistrationUpdated($registration);
        }

        return back()->with('success', __('messages.registration_updated', ['code' => $registration->registration_code]));
    }

    public function destroy(Request $request, Registration $registration): RedirectResponse
    {
        $code = $registration->registration_code;
        $registrationId = $registration->id;
        $registration->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'registration.deleted',
            'subject_type' => Registration::class,
            'subject_id' => $registrationId,
            'description' => "Menghapus pendaftaran {$code}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.registration_deleted', ['code' => $code]));
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = [
            'program_id' => $request->string('program_id')->toString(),
            'status' => $request->string('status')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $rows = $this->filteredQuery($filters)
            ->with(['program:id,title', 'event:id,title'])
            ->latest()
            ->get();

        $filename = 'missiconnect-registrations-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM for Excel compatibility
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Registration Code',
                'Program',
                'Event',
                'Participant Name',
                'Email',
                'Phone',
                'Status',
                'Confirmed At',
                'Checked In At',
                'Submitted At',
                'Participant Notes',
                'Admin Notes',
                'Form Answers',
            ]);

            foreach ($rows as $row) {
                $answersSummary = collect($row->answers ?? [])
                    ->map(fn ($value, $key) => "{$key}: ".(is_bool($value) ? ($value ? 'Yes' : 'No') : (string) $value))
                    ->implode(' | ');

                fputcsv($handle, [
                    $row->registration_code,
                    $row->program?->title ?? '-',
                    $row->event?->title ?? '-',
                    $row->participant_name,
                    $row->participant_email,
                    $row->participant_phone ?? '-',
                    $row->status,
                    $row->confirmed_at?->toDateTimeString() ?? '',
                    $row->checked_in_at?->toDateTimeString() ?? '',
                    $row->created_at?->toDateTimeString() ?? '',
                    $row->notes ?? '',
                    $row->admin_notes ?? '',
                    $answersSummary,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @param  array{program_id: string, status: string, search: string}  $filters
     */
    protected function filteredQuery(array $filters): Builder
    {
        return Registration::query()
            ->when($filters['program_id'] !== '', fn (Builder $q) => $q->where('program_id', (int) $filters['program_id']))
            ->when($filters['status'] !== '', fn (Builder $q) => $q->where('status', $filters['status']))
            ->when($filters['search'] !== '', function (Builder $q) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $q->where(function (Builder $sub) use ($term) {
                    $sub->where('registration_code', 'like', $term)
                        ->orWhere('participant_name', 'like', $term)
                        ->orWhere('participant_email', 'like', $term)
                        ->orWhere('participant_phone', 'like', $term);
                });
            });
    }
}
