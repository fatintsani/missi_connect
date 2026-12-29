<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Program;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProgramAdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Programs/Index', [
            'programs' => Program::query()
                ->with(['formFields'])
                ->withCount(['formFields', 'registrations'])
                ->latest('updated_at')
                ->get(),
            'categories' => array_values(array_unique(array_merge([
                'Worship and Islamic Activities',
                'Education',
                'Social and Humanity',
                'Youth and Community',
                'Empowerment',
            ], Program::query()->whereNotNull('category')->distinct()->pluck('category')->all()))),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateProgram($request);

        $slug = Str::slug($validated['title']);
        if (Program::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::random(4);
        }

        $coverPath = '/images/main.jpeg';
        if ($request->hasFile('cover_file')) {
            $stored = $request->file('cover_file')->store('programs', 'public');
            $coverPath = Storage::url($stored);
        }

        $program = Program::query()->create([
            'title' => $validated['title'],
            'slug' => $slug,
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'description' => $validated['description'],
            'objectives' => $validated['objectives'] ?? null,
            'target_participants' => $validated['target_participants'] ?? null,
            'location' => $validated['location'] ?? null,
            'schedule_text' => $validated['schedule_text'] ?? null,
            'cover_image' => $coverPath,
            'registration_status' => $validated['registration_status'],
            'quota' => $validated['quota'] ?? null,
            'registration_deadline' => $validated['registration_deadline'] ?? null,
            'is_featured' => $validated['is_featured'] ?? false,
            'status' => $validated['status'],
            'published_at' => $validated['status'] === 'published' ? now() : null,
            'created_by' => $request->user()->id,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'program.created',
            'subject_type' => Program::class,
            'subject_id' => $program->id,
            'description' => "Menambahkan program: {$program->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.program_created', ['title' => $program->title]));
    }

    public function update(Request $request, Program $program): RedirectResponse
    {
        $validated = $this->validateProgram($request);

        $coverPath = $program->cover_image;
        if ($request->hasFile('cover_file')) {
            $stored = $request->file('cover_file')->store('programs', 'public');
            $coverPath = Storage::url($stored);
        }

        $program->update([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'description' => $validated['description'],
            'objectives' => $validated['objectives'] ?? null,
            'target_participants' => $validated['target_participants'] ?? null,
            'location' => $validated['location'] ?? null,
            'schedule_text' => $validated['schedule_text'] ?? null,
            'cover_image' => $coverPath,
            'registration_status' => $validated['registration_status'],
            'quota' => $validated['quota'] ?? null,
            'registration_deadline' => $validated['registration_deadline'] ?? null,
            'is_featured' => $validated['is_featured'] ?? false,
            'status' => $validated['status'],
            'published_at' => $validated['status'] === 'published' ? ($program->published_at ?? now()) : null,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'program.updated',
            'subject_type' => Program::class,
            'subject_id' => $program->id,
            'description' => "Memperbarui program: {$program->title} ({$program->status})",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.program_updated', ['title' => $program->title]));
    }

    public function destroy(Request $request, Program $program): RedirectResponse
    {
        $title = $program->title;
        $program->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'program.deleted',
            'subject_type' => Program::class,
            'subject_id' => $program->id,
            'description' => "Menghapus program: {$title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.program_deleted', ['title' => $title]));
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateProgram(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'summary' => ['required', 'string', 'max:500'],
            'description' => ['required', 'string'],
            'objectives' => ['nullable', 'string'],
            'target_participants' => ['nullable', 'string', 'max:180'],
            'location' => ['nullable', 'string', 'max:180'],
            'schedule_text' => ['nullable', 'string', 'max:180'],
            'registration_status' => ['required', 'in:open,closed,upcoming'],
            'quota' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'registration_deadline' => ['nullable', 'date'],
            'is_featured' => ['boolean'],
            'status' => ['required', 'in:draft,published'],
            'cover_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:2048'],
        ]);
    }
}
