<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Event;
use App\Models\Program;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class EventAdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Events/Index', [
            'events' => Event::query()
                ->with('program:id,title')
                ->withCount('registrations')
                ->orderByDesc('starts_at')
                ->get(),
            'programs' => Program::query()->select('id', 'title')->orderBy('title')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'program_id' => ['nullable', 'exists:programs,id'],
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
            'speaker' => ['nullable', 'string', 'max:180'],
            'location' => ['nullable', 'string', 'max:180'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'registration_status' => ['required', 'in:open,closed,info_only'],
            'quota' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'registration_deadline' => ['nullable', 'date'],
            'is_featured' => ['boolean'],
            'status' => ['required', 'in:draft,published'],
        ]);

        $slug = Str::slug($validated['title']);
        if (Event::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::random(4);
        }

        $event = Event::query()->create([
            ...$validated,
            'slug' => $slug,
            'cover_image' => '/images/main.jpeg',
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'event.created',
            'subject_type' => Event::class,
            'subject_id' => $event->id,
            'description' => "Menambahkan agenda: {$event->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.event_created', ['title' => $event->title]));
    }

    public function update(Request $request, Event $event): RedirectResponse
    {
        $validated = $request->validate([
            'program_id' => ['nullable', 'exists:programs,id'],
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
            'speaker' => ['nullable', 'string', 'max:180'],
            'location' => ['nullable', 'string', 'max:180'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'registration_status' => ['required', 'in:open,closed,info_only'],
            'quota' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'registration_deadline' => ['nullable', 'date'],
            'is_featured' => ['boolean'],
            'status' => ['required', 'in:draft,published'],
        ]);

        $event->update($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'event.updated',
            'subject_type' => Event::class,
            'subject_id' => $event->id,
            'description' => "Memperbarui agenda: {$event->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.event_updated', ['title' => $event->title]));
    }

    public function destroy(Request $request, Event $event): RedirectResponse
    {
        $title = $event->title;
        $event->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'event.deleted',
            'subject_type' => Event::class,
            'subject_id' => $event->id,
            'description' => "Menghapus agenda: {$title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.event_deleted', ['title' => $title]));
    }
}
