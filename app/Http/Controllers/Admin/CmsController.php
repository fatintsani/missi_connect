<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\ContactMessage;
use App\Models\HomepageSection;
use App\Models\Page;
use App\Models\PrayerSchedule;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CmsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Cms/Index', [
            'sections' => HomepageSection::query()->orderBy('sort_order')->get(),
            'pages' => Page::query()->latest('updated_at')->get(),
            'prayers' => PrayerSchedule::query()->orderBy('sort_order')->get(),
            'messages' => ContactMessage::query()->latest()->take(20)->get(),
        ]);
    }

    public function updateSection(Request $request, HomepageSection $section): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'is_enabled' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:1', 'max:100'],
            'cta_label' => ['nullable', 'string', 'max:100'],
            'cta_href' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $content = $section->content ?? [];
        if (array_key_exists('description', $validated) && $validated['description'] !== null) {
            $content['description'] = $validated['description'];
        }

        $section->update([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'],
            'is_enabled' => $validated['is_enabled'],
            'sort_order' => $validated['sort_order'],
            'cta_label' => $validated['cta_label'],
            'cta_href' => $validated['cta_href'],
            'content' => $content,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'cms.section.updated',
            'subject_type' => HomepageSection::class,
            'subject_id' => $section->id,
            'description' => "Memperbarui bagian beranda: {$section->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.section_updated', ['title' => $section->title]));
    }

    public function updatePrayer(Request $request, PrayerSchedule $prayer): RedirectResponse
    {
        $validated = $request->validate([
            'adhan_time' => ['required', 'string', 'max:20'],
            'iqamah_time' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:180'],
            'is_active' => ['required', 'boolean'],
        ]);

        $prayer->update($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'cms.prayer.updated',
            'subject_type' => PrayerSchedule::class,
            'subject_id' => $prayer->id,
            'description' => "Memperbarui jadwal shalat {$prayer->prayer_name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.prayer_updated', ['name' => $prayer->prayer_name]));
    }

    public function storePage(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'summary' => ['nullable', 'string', 'max:500'],
            'content' => ['required', 'string'],
            'status' => ['required', 'in:draft,published'],
        ]);

        $slug = Str::slug($validated['title']);
        if (Page::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::random(4);
        }

        $page = Page::query()->create([
            ...$validated,
            'slug' => $slug,
            'published_at' => $validated['status'] === 'published' ? now() : null,
            'created_by' => $request->user()->id,
            'updated_by' => $request->user()->id,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'cms.page.created',
            'subject_type' => Page::class,
            'subject_id' => $page->id,
            'description' => "Membuat halaman CMS: {$page->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.page_created', ['title' => $page->title]));
    }

    public function updatePage(Request $request, Page $page): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'summary' => ['nullable', 'string', 'max:500'],
            'content' => ['required', 'string'],
            'status' => ['required', 'in:draft,published'],
        ]);

        $page->update([
            ...$validated,
            'published_at' => $validated['status'] === 'published' ? ($page->published_at ?? now()) : null,
            'updated_by' => $request->user()->id,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'cms.page.updated',
            'subject_type' => Page::class,
            'subject_id' => $page->id,
            'description' => "Memperbarui halaman CMS: {$page->title} ({$page->status})",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.page_updated', ['title' => $page->title]));
    }

    public function updateMessageStatus(Request $request, ContactMessage $message): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:new,read,replied'],
        ]);

        $message->update($validated);

        return back()->with('success', __('messages.message_status_updated'));
    }
}
