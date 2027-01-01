<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\FormField;
use App\Models\Program;
use App\Models\Registration;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProgramRegistrationController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        $program = Program::query()
            ->published()
            ->where('slug', $slug)
            ->firstOrFail();

        $events = Event::query()
            ->published()
            ->where('program_id', $program->id)
            ->orderBy('starts_at')
            ->get();

        $selectedEventId = $request->integer('event') ?: null;
        if ($selectedEventId && ! $events->contains('id', $selectedEventId)) {
            $selectedEventId = null;
        }

        $formFields = FormField::query()
            ->active()
            ->where('program_id', $program->id)
            ->get();

        return Inertia::render('Public/ProgramRegister', [
            'program' => [
                ...$program->toArray(),
                'active_registrations_count' => $program->activeRegistrationsCount(),
                'remaining_quota' => $program->remainingQuota(),
                'is_registration_open' => $program->isRegistrationOpen(),
            ],
            'events' => $events->map(fn (Event $ev) => [
                ...$ev->toArray(),
                'remaining_quota' => $ev->remainingQuota(),
                'is_registration_open' => $ev->isRegistrationOpen(),
            ]),
            'selectedEventId' => $selectedEventId,
            'formFields' => $formFields,
        ]);
    }

    public function store(Request $request, string $slug): RedirectResponse
    {
        $program = Program::query()
            ->published()
            ->where('slug', $slug)
            ->firstOrFail();

        $formFields = FormField::query()
            ->active()
            ->where('program_id', $program->id)
            ->get();

        $rules = [
            'participant_name' => ['required', 'string', 'max:180'],
            'participant_email' => ['required', 'email', 'max:180'],
            'participant_phone' => ['required', 'string', 'max:40'],
            'event_id' => [
                'nullable',
                'integer',
                Rule::exists('events', 'id')->where(fn ($q) => $q->where('program_id', $program->id)->where('status', 'published')),
            ],
            'notes' => ['nullable', 'string', 'max:1000'],
            'answers' => ['nullable', 'array'],
        ];

        $customAttributes = [];

        foreach ($formFields as $field) {
            $key = "answers.{$field->name}";
            $customAttributes[$key] = $field->label;
            $fieldRules = $field->is_required ? ['required'] : ['nullable'];

            match ($field->type) {
                'number' => $fieldRules[] = 'numeric',
                'email' => $fieldRules[] = 'email',
                'date' => $fieldRules[] = 'date',
                'checkbox' => $fieldRules[] = 'boolean',
                'select', 'radio' => $fieldRules[] = Rule::in($field->options ?? []),
                default => $fieldRules[] = 'string',
            };

            if ($field->type === 'textarea') {
                $fieldRules[] = 'max:2000';
            } elseif (in_array($field->type, ['text', 'phone', 'email'], true)) {
                $fieldRules[] = 'max:255';
            }

            $rules[$key] = $fieldRules;
        }

        $validated = $request->validate($rules, [], $customAttributes);

        $registration = DB::transaction(function () use ($request, $program, $formFields, $validated) {
            $lockedProgram = Program::query()
                ->whereKey($program->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedProgram->isRegistrationOpen()) {
                throw ValidationException::withMessages([
                    'program' => __('messages.registration_closed'),
                ]);
            }

            $eventId = $validated['event_id'] ?? null;
            $lockedEvent = null;
            if ($eventId) {
                $lockedEvent = Event::query()->whereKey($eventId)->lockForUpdate()->first();
                if ($lockedEvent && $lockedEvent->registration_status === 'closed') {
                    throw ValidationException::withMessages([
                        'event_id' => __('messages.registration_closed'),
                    ]);
                }
            }

            $isWaitlisted = false;
            if ($lockedProgram->quota !== null && $lockedProgram->activeRegistrationsCount() >= $lockedProgram->quota) {
                $isWaitlisted = true;
            }
            if ($lockedEvent && $lockedEvent->quota !== null && $lockedEvent->activeRegistrationsCount() >= $lockedEvent->quota) {
                $isWaitlisted = true;
            }

            $answers = [];
            $rawAnswers = $validated['answers'] ?? [];
            foreach ($formFields as $field) {
                if (array_key_exists($field->name, $rawAnswers)) {
                    $answers[$field->name] = $rawAnswers[$field->name];
                }
            }

            return Registration::query()->create([
                'registration_code' => Registration::generateCode(),
                'program_id' => $lockedProgram->id,
                'event_id' => $eventId,
                'user_id' => $request->user()?->id,
                'participant_name' => $validated['participant_name'],
                'participant_email' => $validated['participant_email'],
                'participant_phone' => $validated['participant_phone'],
                'status' => $isWaitlisted ? 'waitlisted' : 'pending',
                'answers' => $answers,
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        app(MailNotificationService::class)->sendProgramRegistrationCreated($registration);

        return redirect()
            ->route('registrations.show', $registration->registration_code)
            ->with('success', __('messages.registration_submitted', ['code' => $registration->registration_code]));
    }

    public function confirmation(string $code): Response
    {
        $registration = Registration::query()
            ->with(['program:id,title,slug,category,location,schedule_text', 'event:id,title,starts_at,location'])
            ->where('registration_code', $code)
            ->firstOrFail();

        $formFields = $registration->program_id
            ? FormField::query()->where('program_id', $registration->program_id)->orderBy('sort_order')->get(['name', 'label', 'type'])
            : collect();

        return Inertia::render('Public/RegistrationConfirmation', [
            'registration' => $registration,
            'formFields' => $formFields,
        ]);
    }
}
