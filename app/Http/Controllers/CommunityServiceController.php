<?php

namespace App\Http\Controllers;

use App\Models\Collaboration;
use App\Models\Volunteer;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommunityServiceController extends Controller
{
    public function show(Request $request): Response
    {
        $mode = $request->string('mode')->toString();
        if (! in_array($mode, ['community', 'volunteer', 'collaborate'], true)) {
            $mode = 'volunteer';
        }

        return Inertia::render('Public/CommunityApply', [
            'mode' => $mode,
            'divisions' => [
                'Media & Dokumentasi',
                'Event & Kepanitiaan',
                'Sosial & Kemanusiaan',
                'Pendidikan & Remaja',
                'Operasional & Logistik Masjid',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $mode = $request->string('mode')->toString();

        if ($mode === 'collaborate') {
            $validated = $request->validate([
                'organization_name' => ['required', 'string', 'max:180'],
                'contact_name' => ['required', 'string', 'max:180'],
                'email' => ['required', 'email', 'max:180'],
                'phone' => ['required', 'string', 'max:40'],
                'collaboration_type' => ['required', 'string', 'max:120'],
                'proposal_summary' => ['required', 'string', 'max:2000'],
                'preferred_date' => ['nullable', 'date'],
            ]);

            $collab = Collaboration::query()->create([
                ...$validated,
                'collaboration_code' => Collaboration::generateCode(),
                'status' => 'pending',
            ]);

            app(MailNotificationService::class)->sendCollaborationSubmitted($collab);

            return back()->with('success', __('messages.collaboration_submitted', ['code' => $collab->collaboration_code]));
        }

        $validated = $request->validate([
            'mode' => ['required', 'in:community,volunteer'],
            'full_name' => ['required', 'string', 'max:180'],
            'email' => ['required', 'email', 'max:180'],
            'phone' => ['required', 'string', 'max:40'],
            'age' => ['nullable', 'integer', 'min:12', 'max:99'],
            'occupation' => ['nullable', 'string', 'max:120'],
            'preferred_division' => ['required', 'string', 'max:120'],
            'experience' => ['nullable', 'string', 'max:1000'],
            'availability' => ['nullable', 'string', 'max:180'],
            'motivation' => ['nullable', 'string', 'max:1000'],
        ]);

        $volunteer = Volunteer::query()->create([
            'application_code' => Volunteer::generateCode(),
            'type' => $validated['mode'],
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'age' => $validated['age'] ?? null,
            'occupation' => $validated['occupation'] ?? null,
            'preferred_division' => $validated['preferred_division'],
            'experience' => $validated['experience'] ?? null,
            'availability' => $validated['availability'] ?? null,
            'motivation' => $validated['motivation'] ?? null,
            'status' => 'pending',
        ]);

        app(MailNotificationService::class)->sendVolunteerSubmitted($volunteer);

        return back()->with('success', __('messages.volunteer_submitted', ['code' => $volunteer->application_code]));
    }
}
