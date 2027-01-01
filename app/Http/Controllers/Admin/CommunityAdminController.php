<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Collaboration;
use App\Models\Volunteer;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CommunityAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = $request->string('search')->toString();

        $volunteers = Volunteer::query()
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $term = '%'.$search.'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('application_code', 'like', $term)
                        ->orWhere('full_name', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('preferred_division', 'like', $term);
                });
            })
            ->latest()
            ->get();

        $collaborations = Collaboration::query()
            ->when($search !== '', function ($q) use ($search) {
                $term = '%'.$search.'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('collaboration_code', 'like', $term)
                        ->orWhere('organization_name', 'like', $term)
                        ->orWhere('contact_name', 'like', $term);
                });
            })
            ->latest()
            ->get();

        return Inertia::render('Admin/Community/Index', [
            'volunteers' => $volunteers,
            'collaborations' => $collaborations,
            'filters' => ['status' => $status, 'search' => $search],
            'stats' => [
                'total_volunteers' => Volunteer::query()->count(),
                'pending_volunteers' => Volunteer::query()->where('status', 'pending')->count(),
                'active_volunteers' => Volunteer::query()->whereIn('status', ['approved', 'active'])->count(),
                'total_collaborations' => Collaboration::query()->count(),
            ],
        ]);
    }

    public function updateVolunteer(Request $request, Volunteer $volunteer): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Volunteer::STATUSES)],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $previousStatus = $volunteer->status;

        $volunteer->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $volunteer->admin_notes,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'volunteer.updated',
            'subject_type' => Volunteer::class,
            'subject_id' => $volunteer->id,
            'description' => "Memperbarui status relawan {$volunteer->full_name} menjadi {$volunteer->status}",
            'ip_address' => $request->ip(),
        ]);

        if ($previousStatus !== $volunteer->status) {
            app(MailNotificationService::class)->sendVolunteerStatusUpdated($volunteer);
        }

        return back()->with('success', __('messages.volunteer_updated'));
    }

    public function destroyVolunteer(Request $request, Volunteer $volunteer): RedirectResponse
    {
        $name = $volunteer->full_name;
        $id = $volunteer->id;
        $volunteer->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'volunteer.deleted',
            'subject_type' => Volunteer::class,
            'subject_id' => $id,
            'description' => "Menghapus data relawan: {$name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.volunteer_deleted'));
    }

    public function updateCollaboration(Request $request, Collaboration $collaboration): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Collaboration::STATUSES)],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $previousStatus = $collaboration->status;

        $collaboration->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $collaboration->admin_notes,
            'reviewed_by' => $request->user()->id,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'collaboration.updated',
            'subject_type' => Collaboration::class,
            'subject_id' => $collaboration->id,
            'description' => "Memperbarui status kolaborasi {$collaboration->organization_name} menjadi {$collaboration->status}",
            'ip_address' => $request->ip(),
        ]);

        if ($previousStatus !== $collaboration->status) {
            app(MailNotificationService::class)->sendCollaborationStatusUpdated($collaboration);
        }

        return back()->with('success', __('messages.collaboration_updated'));
    }
}
