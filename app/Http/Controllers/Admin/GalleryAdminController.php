<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Gallery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class GalleryAdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Galleries/Index', [
            'items' => Gallery::query()->latest()->get(),
            'categories' => array_values(array_unique(array_merge(
                ['Worship', 'Education', 'Social', 'Community', 'Ramadan', 'Development'],
                Gallery::query()->whereNotNull('category')->distinct()->pluck('category')->all(),
            ))),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'media_type' => ['required', 'in:photo,video'],
            'media_url' => ['nullable', 'string', 'max:255'],
            'image_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:3072'],
            'caption' => ['nullable', 'string', 'max:500'],
            'taken_at' => ['nullable', 'date'],
            'status' => ['required', 'in:draft,published'],
        ]);

        $mediaUrl = $validated['media_url'] ?: '/images/main.jpeg';
        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('gallery', 'public');
            $mediaUrl = Storage::url($path);
        }

        $slug = Str::slug($validated['title']);
        if (Gallery::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::random(4);
        }

        $gallery = Gallery::query()->create([
            'title' => $validated['title'],
            'slug' => $slug,
            'category' => $validated['category'],
            'media_type' => $validated['media_type'],
            'media_url' => $mediaUrl,
            'thumbnail_url' => $validated['media_type'] === 'photo' ? $mediaUrl : '/images/main.jpeg',
            'caption' => $validated['caption'] ?? null,
            'taken_at' => $validated['taken_at'] ?? now()->toDateString(),
            'status' => $validated['status'],
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'gallery.created',
            'subject_type' => Gallery::class,
            'subject_id' => $gallery->id,
            'description' => "Menambahkan galeri: {$gallery->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.gallery_created', ['title' => $gallery->title]));
    }

    public function destroy(Request $request, Gallery $gallery): RedirectResponse
    {
        $title = $gallery->title;
        $gallery->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'gallery.deleted',
            'subject_type' => Gallery::class,
            'subject_id' => $gallery->id,
            'description' => "Menghapus item galeri: {$title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.gallery_deleted', ['title' => $title]));
    }
}
