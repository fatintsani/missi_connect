<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Models\Campaign;
use App\Models\ContactMessage;
use App\Models\Event;
use App\Models\Gallery;
use App\Models\HomepageSection;
use App\Models\Page;
use App\Models\Program;
use App\Models\Setting;
use App\Services\MailNotificationService;
use App\Services\PrayerScheduleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    public function home(PrayerScheduleService $prayerService): Response
    {
        $sections = HomepageSection::query()
            ->where('is_enabled', true)
            ->orderBy('sort_order')
            ->get()
            ->keyBy('key');

        $orderedKeys = HomepageSection::query()
            ->where('is_enabled', true)
            ->orderBy('sort_order')
            ->pluck('key')
            ->all();

        $prayerData = $prayerService->getTodaySchedule();

        return Inertia::render('Public/Home', [
            'sections' => $sections,
            'orderedSectionKeys' => $orderedKeys,
            'prayers' => $prayerData['prayers'],
            'prayerMeta' => $prayerData['meta'],
            'featuredPrograms' => Program::query()->published()->where('is_featured', true)->latest('published_at')->take(4)->get(),
            'upcomingEvents' => Event::query()->published()->where('starts_at', '>=', now()->subDay())->orderBy('starts_at')->take(3)->get(),
            'featuredCampaigns' => Campaign::query()->active()->where('is_featured', true)->latest()->take(3)->get(),
            'latestGalleries' => Gallery::query()->published()->latest('taken_at')->take(4)->get(),
            'demoNotice' => Setting::getValue('demo_notice'),
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('Public/About', [
            'profilePage' => Page::query()->where('slug', 'profil-masjid-missi')->where('status', 'published')->first(),
        ]);
    }

    public function programs(Request $request): Response
    {
        $category = $request->string('category')->toString();
        $search = $request->string('search')->toString();

        $programs = Program::query()
            ->published()
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('title', 'ilike', "%{$search}%")
                    ->orWhere('summary', 'ilike', "%{$search}%");
            }))
            ->orderByDesc('is_featured')
            ->latest('published_at')
            ->get();

        $events = Event::query()
            ->published()
            ->where('starts_at', '>=', now()->subDay())
            ->orderBy('starts_at')
            ->take(6)
            ->get();

        return Inertia::render('Public/Programs', [
            'programs' => $programs,
            'events' => $events,
            'filters' => [
                'category' => $category,
                'search' => $search,
            ],
            'categories' => Program::query()
                ->published()
                ->whereNotNull('category')
                ->where('category', '!=', '')
                ->distinct()
                ->orderBy('category')
                ->pluck('category')
                ->values()
                ->all(),
        ]);
    }

    public function programDetail(string $slug): Response
    {
        $program = Program::query()
            ->published()
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedEvents = Event::query()
            ->published()
            ->where('program_id', $program->id)
            ->orderBy('starts_at')
            ->get();

        $galleries = Gallery::query()
            ->published()
            ->latest('taken_at')
            ->take(3)
            ->get();

        return Inertia::render('Public/ProgramDetail', [
            'program' => [
                ...$program->toArray(),
                'active_registrations_count' => $program->activeRegistrationsCount(),
                'remaining_quota' => $program->remainingQuota(),
                'is_registration_open' => $program->isRegistrationOpen(),
            ],
            'relatedEvents' => $relatedEvents->map(fn (Event $ev) => [
                ...$ev->toArray(),
                'remaining_quota' => $ev->remainingQuota(),
                'is_registration_open' => $ev->isRegistrationOpen(),
            ]),
            'galleries' => $galleries,
        ]);
    }

    public function contribute(Request $request): Response
    {
        $category = $request->string('category')->toString();

        $campaigns = Campaign::query()
            ->active()
            ->withCount([
                'updates',
                'donations as verified_donations_count' => fn ($q) => $q->where('status', 'verified'),
            ])
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->orderByDesc('is_featured')
            ->latest()
            ->get();

        return Inertia::render('Public/Contribute', [
            'campaigns' => $campaigns,
            'filters' => [
                'category' => $category,
            ],
            'categories' => Campaign::query()
                ->active()
                ->whereNotNull('category')
                ->where('category', '!=', '')
                ->distinct()
                ->orderBy('category')
                ->pluck('category')
                ->values()
                ->all(),
        ]);
    }

    public function community(): Response
    {
        $communityPrograms = Program::query()
            ->published()
            ->whereIn('category', ['Youth and Community', 'Social and Humanity'])
            ->get();

        return Inertia::render('Public/Community', [
            'communityPrograms' => $communityPrograms,
        ]);
    }

    public function tpq(): Response
    {
        $tpqPrograms = Program::query()
            ->published()
            ->where('category', 'Education')
            ->get();

        $tpqGalleries = Gallery::query()
            ->published()
            ->where('category', 'Education')
            ->take(4)
            ->get();

        return Inertia::render('Public/Tpq', [
            'tpqPrograms' => $tpqPrograms,
            'tpqGalleries' => $tpqGalleries,
        ]);
    }

    public function gallery(Request $request): Response
    {
        $category = $request->string('category')->toString();
        $mediaType = $request->string('type')->toString();

        $items = Gallery::query()
            ->published()
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->when($mediaType !== '', fn ($q) => $q->where('media_type', $mediaType))
            ->latest('taken_at')
            ->get();

        return Inertia::render('Public/Gallery', [
            'items' => $items,
            'filters' => [
                'category' => $category,
                'type' => $mediaType,
            ],
            'categories' => Gallery::query()
                ->published()
                ->whereNotNull('category')
                ->where('category', '!=', '')
                ->distinct()
                ->orderBy('category')
                ->pluck('category')
                ->values()
                ->all(),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('Public/Contact');
    }

    public function storeContact(StoreContactMessageRequest $request): RedirectResponse
    {
        $message = ContactMessage::query()->create([
            ...$request->validated(),
            'status' => 'new',
            'ip_address' => $request->ip(),
        ]);

        app(MailNotificationService::class)->sendContactMessageReceived($message);

        return back()->with('success', __('messages.contact_received'));
    }
}
