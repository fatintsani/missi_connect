<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\CampaignUpdate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CampaignAdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Campaigns/Index', [
            'campaigns' => Campaign::query()
                ->with(['updates'])
                ->withCount([
                    'donations',
                    'donations as verified_donations_count' => fn ($q) => $q->where('status', 'verified'),
                ])
                ->latest('updated_at')
                ->get(),
            'categories' => array_values(array_unique(array_merge([
                "Jum'at Berbagi",
                'Wakaf Jariyah',
                'DAWWAM',
                'Pendidikan Masjid',
                'Operasional Masjid',
                'Pembangunan Fasilitas',
            ], Campaign::query()->whereNotNull('category')->distinct()->pluck('category')->all()))),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateCampaign($request);

        $slug = Str::slug($validated['title']);
        if (Campaign::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::random(4);
        }

        $coverImagePath = ! empty($validated['cover_image']) ? $validated['cover_image'] : null;
        if ($request->hasFile('cover_image_file')) {
            $storedCover = $request->file('cover_image_file')->store('campaigns', 'public');
            $coverImagePath = Storage::url($storedCover);
        }

        $qrisPath = null;
        if ($request->hasFile('qris_file')) {
            $stored = $request->file('qris_file')->store('qris', 'public');
            $qrisPath = Storage::url($stored);
        }

        $campaign = Campaign::query()->create([
            'title' => $validated['title'],
            'slug' => $slug,
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'description' => $validated['description'],
            'target_amount' => (int) $validated['target_amount'],
            'verified_amount' => 0,
            'cover_image' => $coverImagePath,
            'qris_image' => $qrisPath,
            'bank_info' => [
                'bank_name' => $validated['bank_name'] ?? 'Bank Syariah Indonesia (BSI)',
                'account_number' => $validated['account_number'] ?? '',
                'account_name' => $validated['account_name'] ?? 'Yayasan Masjid Missi Islam Majalengka',
            ],
            'status' => $validated['status'],
            'is_featured' => $validated['is_featured'] ?? false,
            'starts_at' => $validated['starts_at'] ?? null,
            'ends_at' => $validated['ends_at'] ?? null,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'campaign.created',
            'subject_type' => Campaign::class,
            'subject_id' => $campaign->id,
            'description' => "Menambahkan kampanye donasi: {$campaign->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.campaign_created', ['title' => $campaign->title]));
    }

    public function update(Request $request, Campaign $campaign): RedirectResponse
    {
        $validated = $this->validateCampaign($request);

        $coverImagePath = $campaign->cover_image;
        if ($request->boolean('remove_cover_image')) {
            $coverImagePath = null;
        } elseif ($request->hasFile('cover_image_file')) {
            $storedCover = $request->file('cover_image_file')->store('campaigns', 'public');
            $coverImagePath = Storage::url($storedCover);
        } elseif (array_key_exists('cover_image', $validated) && $validated['cover_image'] !== null && $validated['cover_image'] !== '') {
            $coverImagePath = $validated['cover_image'];
        }

        $qrisPath = $campaign->qris_image;
        if ($request->hasFile('qris_file')) {
            $stored = $request->file('qris_file')->store('qris', 'public');
            $qrisPath = Storage::url($stored);
        }

        $campaign->update([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'description' => $validated['description'],
            'target_amount' => (int) $validated['target_amount'],
            'cover_image' => $coverImagePath,
            'qris_image' => $qrisPath,
            'bank_info' => [
                'bank_name' => $validated['bank_name'] ?? 'Bank Syariah Indonesia (BSI)',
                'account_number' => $validated['account_number'] ?? '',
                'account_name' => $validated['account_name'] ?? 'Yayasan Masjid Missi Islam Majalengka',
            ],
            'status' => $validated['status'],
            'is_featured' => $validated['is_featured'] ?? false,
            'starts_at' => $validated['starts_at'] ?? null,
            'ends_at' => $validated['ends_at'] ?? null,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'campaign.updated',
            'subject_type' => Campaign::class,
            'subject_id' => $campaign->id,
            'description' => "Memperbarui kampanye donasi: {$campaign->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.campaign_updated', ['title' => $campaign->title]));
    }

    public function destroy(Request $request, Campaign $campaign): RedirectResponse
    {
        $title = $campaign->title;
        $campaignId = $campaign->id;
        $campaign->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'campaign.deleted',
            'subject_type' => Campaign::class,
            'subject_id' => $campaignId,
            'description' => "Menghapus kampanye donasi: {$title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.campaign_deleted', ['title' => $title]));
    }

    public function storeUpdate(Request $request, Campaign $campaign): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'content' => ['required', 'string', 'max:3000'],
        ]);

        $update = $campaign->updates()->create([
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'content' => $validated['content'],
            'published_at' => now(),
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'campaign_update.created',
            'subject_type' => CampaignUpdate::class,
            'subject_id' => $update->id,
            'description' => "Menambahkan kabar kampanye '{$update->title}' pada {$campaign->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.campaign_update_created'));
    }

    public function destroyUpdate(Request $request, CampaignUpdate $campaignUpdate): RedirectResponse
    {
        $title = $campaignUpdate->title;
        $updateId = $campaignUpdate->id;
        $campaignUpdate->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'campaign_update.deleted',
            'subject_type' => CampaignUpdate::class,
            'subject_id' => $updateId,
            'description' => "Menghapus kabar kampanye: {$title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.campaign_update_deleted'));
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateCampaign(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'summary' => ['required', 'string', 'max:500'],
            'description' => ['required', 'string'],
            'target_amount' => ['required', 'integer', 'min:10000'],
            'status' => ['required', 'in:active,completed,draft'],
            'is_featured' => ['boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'bank_name' => ['nullable', 'string', 'max:120'],
            'account_number' => ['nullable', 'string', 'max:80'],
            'account_name' => ['nullable', 'string', 'max:160'],
            'cover_image' => ['nullable', 'string', 'max:255'],
            'cover_image_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:4096'],
            'remove_cover_image' => ['nullable', 'boolean'],
            'qris_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:2048'],
        ]);
    }
}
