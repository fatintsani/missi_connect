<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\Donation;
use App\Models\DonationVerification;
use App\Services\MailNotificationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DonationAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'campaign_id' => $request->string('campaign_id')->toString(),
            'status' => $request->string('status')->toString(),
            'payment_method' => $request->string('payment_method')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $donations = $this->filteredQuery($filters)
            ->with([
                'campaign:id,title,slug',
                'verifier:id,name',
                'verifications.reviewer:id,name',
            ])
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Donations/Index', [
            'donations' => $donations,
            'campaigns' => Campaign::query()->select('id', 'title')->orderBy('title')->get(),
            'filters' => $filters,
            'stats' => [
                'verified_total' => (int) Donation::query()->where('status', 'verified')->sum('amount'),
                'pending_count' => Donation::query()->where('status', 'pending')->count(),
                'review_count' => Donation::query()->where('status', 'review')->count(),
                'verified_count' => Donation::query()->where('status', 'verified')->count(),
                'rejected_count' => Donation::query()->where('status', 'rejected')->count(),
            ],
        ]);
    }

    public function verify(Request $request, Donation $donation): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Donation::STATUSES)],
            'notes' => ['nullable', 'string', 'max:1000'],
            'rejection_reason' => [
                Rule::requiredIf(fn () => $request->input('status') === 'rejected'),
                'nullable',
                'string',
                'max:1000',
            ],
        ]);

        $result = DB::transaction(function () use ($request, $donation, $validated) {
            $lockedDonation = Donation::query()
                ->whereKey($donation->id)
                ->lockForUpdate()
                ->firstOrFail();

            $fromStatus = $lockedDonation->status;
            $toStatus = $validated['status'];

            $lockedDonation->update([
                'status' => $toStatus,
                'verified_at' => $toStatus === 'verified' ? ($lockedDonation->verified_at ?? now()) : null,
                'verified_by' => in_array($toStatus, ['verified', 'rejected'], true) ? $request->user()->id : $lockedDonation->verified_by,
                'rejection_reason' => $toStatus === 'rejected' ? ($validated['rejection_reason'] ?? null) : null,
            ]);

            DonationVerification::query()->create([
                'donation_id' => $lockedDonation->id,
                'reviewer_id' => $request->user()->id,
                'from_status' => $fromStatus,
                'to_status' => $toStatus,
                'notes' => $validated['notes'] ?? ($toStatus === 'rejected' ? ($validated['rejection_reason'] ?? null) : null),
            ]);

            $campaign = Campaign::query()
                ->whereKey($lockedDonation->campaign_id)
                ->lockForUpdate()
                ->first();

            $campaign?->recalculateVerifiedAmount();

            ActivityLog::query()->create([
                'user_id' => $request->user()->id,
                'action' => 'donation.status_updated',
                'subject_type' => Donation::class,
                'subject_id' => $lockedDonation->id,
                'description' => "Memperbarui status donasi {$lockedDonation->donation_code} dari {$fromStatus} ke {$toStatus}",
                'ip_address' => $request->ip(),
            ]);

            return [
                'donation' => $lockedDonation->fresh(),
                'changed' => $fromStatus !== $toStatus,
            ];
        });

        if ($result['changed']) {
            app(MailNotificationService::class)->sendDonationStatusUpdated($result['donation']);
        }

        return back()->with('success', __('messages.donation_verified', ['code' => $donation->donation_code]));
    }

    public function evidence(Donation $donation): StreamedResponse
    {
        abort_unless($donation->evidence_path && Storage::disk('local')->exists($donation->evidence_path), 404);

        return Storage::disk('local')->response($donation->evidence_path);
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = [
            'campaign_id' => $request->string('campaign_id')->toString(),
            'status' => $request->string('status')->toString(),
            'payment_method' => $request->string('payment_method')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $rows = $this->filteredQuery($filters)
            ->with(['campaign:id,title', 'verifier:id,name'])
            ->latest()
            ->get();

        $filename = 'missiconnect-donations-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Donation Code',
                'Campaign',
                'Donor Name',
                'Anonymous',
                'Email',
                'Phone',
                'Amount (IDR)',
                'Payment Method',
                'Payment Reference',
                'Status',
                'Verified At',
                'Verified By',
                'Submitted At',
                'Notes',
            ]);

            foreach ($rows as $row) {
                fputcsv($handle, [
                    $row->donation_code,
                    $row->campaign?->title ?? '-',
                    $row->donor_name,
                    $row->is_anonymous ? 'Yes' : 'No',
                    $row->donor_email ?? '',
                    $row->donor_phone ?? '',
                    $row->amount,
                    $row->payment_method,
                    $row->payment_reference ?? '',
                    $row->status,
                    $row->verified_at?->toDateTimeString() ?? '',
                    $row->verifier?->name ?? '',
                    $row->created_at?->toDateTimeString() ?? '',
                    $row->notes ?? '',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @param  array{campaign_id: string, status: string, payment_method: string, search: string}  $filters
     */
    protected function filteredQuery(array $filters): Builder
    {
        return Donation::query()
            ->when($filters['campaign_id'] !== '', fn (Builder $q) => $q->where('campaign_id', (int) $filters['campaign_id']))
            ->when($filters['status'] !== '', fn (Builder $q) => $q->where('status', $filters['status']))
            ->when($filters['payment_method'] !== '', fn (Builder $q) => $q->where('payment_method', $filters['payment_method']))
            ->when($filters['search'] !== '', function (Builder $q) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $q->where(function (Builder $sub) use ($term) {
                    $sub->where('donation_code', 'like', $term)
                        ->orWhere('donor_name', 'like', $term)
                        ->orWhere('donor_email', 'like', $term)
                        ->orWhere('payment_reference', 'like', $term);
                });
            });
    }
}
