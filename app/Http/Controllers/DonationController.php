<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\Donation;
use App\Models\DonationVerification;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DonationController extends Controller
{
    public function show(string $slug): Response
    {
        $campaign = Campaign::query()
            ->whereIn('status', ['active', 'completed'])
            ->where('slug', $slug)
            ->with(['updates'])
            ->withCount(['donations as verified_donations_count' => fn ($q) => $q->where('status', 'verified')])
            ->firstOrFail();

        $recentDonors = Donation::query()
            ->where('campaign_id', $campaign->id)
            ->where('status', 'verified')
            ->latest('verified_at')
            ->take(8)
            ->get(['id', 'donor_name', 'is_anonymous', 'amount', 'verified_at', 'notes'])
            ->map(fn (Donation $d) => [
                'id' => $d->id,
                'display_name' => $d->is_anonymous ? 'Hamba Allah' : $d->donor_name,
                'amount' => $d->amount,
                'verified_at' => $d->verified_at?->toIso8601String(),
                'notes' => $d->notes,
            ]);

        return Inertia::render('Public/CampaignDetail', [
            'campaign' => $campaign,
            'recentDonors' => $recentDonors,
        ]);
    }

    public function store(Request $request, string $slug): RedirectResponse
    {
        $campaign = Campaign::query()
            ->where('status', 'active')
            ->where('slug', $slug)
            ->firstOrFail();

        $validated = $request->validate([
            'donor_name' => ['required', 'string', 'max:180'],
            'donor_email' => ['nullable', 'email', 'max:180'],
            'donor_phone' => ['nullable', 'string', 'max:40'],
            'is_anonymous' => ['boolean'],
            'amount' => ['required', 'integer', 'min:1000', 'max:1000000000'],
            'payment_method' => ['required', Rule::in(Donation::PAYMENT_METHODS)],
            'payment_reference' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'evidence_file' => ['nullable', 'file', 'mimes:jpeg,jpg,png,webp,pdf', 'max:4096'],
        ]);

        $evidencePath = null;
        if ($request->hasFile('evidence_file')) {
            $evidencePath = Storage::disk('local')->putFile('donations/evidence', $request->file('evidence_file'));
        }

        $donation = DB::transaction(function () use ($request, $campaign, $validated, $evidencePath) {
            $donation = Donation::query()->create([
                'donation_code' => Donation::generateCode(),
                'campaign_id' => $campaign->id,
                'user_id' => $request->user()?->id,
                'donor_name' => $validated['donor_name'],
                'donor_email' => $validated['donor_email'] ?? null,
                'donor_phone' => $validated['donor_phone'] ?? null,
                'is_anonymous' => $validated['is_anonymous'] ?? false,
                'amount' => (int) $validated['amount'],
                'payment_method' => $validated['payment_method'],
                'payment_reference' => $validated['payment_reference'] ?? null,
                'evidence_path' => $evidencePath,
                'notes' => $validated['notes'] ?? null,
                'status' => 'pending',
            ]);

            DonationVerification::query()->create([
                'donation_id' => $donation->id,
                'reviewer_id' => null,
                'from_status' => 'new',
                'to_status' => 'pending',
                'notes' => 'Konfirmasi donasi dikirim oleh donatur.',
            ]);

            return $donation;
        });

        app(MailNotificationService::class)->sendDonationSubmitted($donation);

        return redirect()
            ->route('donations.show', $donation->donation_code)
            ->with('success', __('messages.donation_submitted', ['code' => $donation->donation_code]));
    }

    public function track(Request $request): Response|RedirectResponse
    {
        $code = trim($request->string('code')->toString());
        if ($code !== '') {
            return redirect()->route('donations.show', $code);
        }

        return Inertia::render('Public/DonationTrack');
    }

    public function confirmation(string $code): Response
    {
        $donation = Donation::query()
            ->with([
                'campaign:id,title,slug,category,bank_info,qris_image',
                'verifications:id,donation_id,from_status,to_status,notes,created_at',
            ])
            ->where('donation_code', $code)
            ->firstOrFail();

        return Inertia::render('Public/DonationConfirmation', [
            'donation' => [
                'id' => $donation->id,
                'donation_code' => $donation->donation_code,
                'display_name' => $donation->is_anonymous ? 'Hamba Allah' : $donation->donor_name,
                'is_anonymous' => $donation->is_anonymous,
                'amount' => $donation->amount,
                'payment_method' => $donation->payment_method,
                'payment_reference' => $donation->payment_reference,
                'has_evidence' => (bool) $donation->evidence_path,
                'notes' => $donation->notes,
                'status' => $donation->status,
                'verified_at' => $donation->verified_at?->toIso8601String(),
                'rejection_reason' => $donation->rejection_reason,
                'created_at' => $donation->created_at?->toIso8601String(),
                'campaign' => $donation->campaign,
                'verifications' => $donation->verifications,
            ],
        ]);
    }
}
