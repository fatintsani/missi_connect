<?php

namespace App\Http\Controllers;

use App\Models\LearningRecord;
use App\Models\TpqAnnouncement;
use App\Models\TpqAttendance;
use App\Models\TpqClass;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TpqPortalController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user, 403);

        $isAdmin = $user->isAdmin();
        $isTeacher = $user->isTeacher();
        $isParent = $user->isParent();

        abort_unless($isAdmin || $isTeacher || $isParent, 403);

        $teacherClasses = collect();
        if ($isAdmin) {
            $teacherClasses = TpqClass::query()
                ->with([
                    'teacher:id,full_name',
                    'students' => fn ($q) => $q->orderBy('full_name'),
                    'attendances' => fn ($q) => $q->with('student:id,full_name')->latest('attendance_date')->take(30),
                    'learningRecords' => fn ($q) => $q->with('student:id,full_name')->latest('recorded_date')->take(30),
                ])
                ->where('status', 'active')
                ->orderBy('name')
                ->get();
        } elseif ($isTeacher) {
            $teacher = $user->teacher;
            $teacherClasses = TpqClass::query()
                ->where('teacher_id', $teacher?->id)
                ->with([
                    'teacher:id,full_name',
                    'students' => fn ($q) => $q->orderBy('full_name'),
                    'attendances' => fn ($q) => $q->with('student:id,full_name')->latest('attendance_date')->take(30),
                    'learningRecords' => fn ($q) => $q->with('student:id,full_name')->latest('recorded_date')->take(30),
                ])
                ->where('status', 'active')
                ->orderBy('name')
                ->get();
        }

        $linkedStudents = collect();
        if ($isParent && $user->tpqParent) {
            $linkedStudents = $user->tpqParent->students()
                ->with([
                    'classes.teacher:id,full_name',
                    'attendances' => fn ($q) => $q->with('tpqClass:id,name')->latest('attendance_date')->take(20),
                    'learningRecords' => fn ($q) => $q->with(['tpqClass:id,name', 'teacher:id,full_name'])->latest('recorded_date')->take(20),
                ])
                ->orderBy('full_name')
                ->get();
        }

        $audiences = ['all'];
        if ($isParent) {
            $audiences[] = 'parents';
        }
        if ($isTeacher || $isAdmin) {
            $audiences[] = 'teachers';
        }

        $announcements = TpqAnnouncement::query()
            ->whereIn('target_audience', $audiences)
            ->latest('published_at')
            ->take(10)
            ->get();

        return Inertia::render('Tpq/Portal', [
            'roleContext' => [
                'isAdmin' => $isAdmin,
                'isTeacher' => $isTeacher,
                'isParent' => $isParent,
            ],
            'teacherClasses' => $teacherClasses,
            'linkedStudents' => $linkedStudents,
            'announcements' => $announcements,
        ]);
    }

    public function storeAttendance(Request $request, TpqClass $tpqClass): RedirectResponse
    {
        $user = $request->user();
        abort_unless(
            $user && ($user->isAdmin() || ($user->isTeacher() && $tpqClass->teacher_id === $user->teacher?->id)),
            403
        );

        $validated = $request->validate([
            'attendance_date' => ['required', 'date'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.student_id' => ['required', 'integer'],
            'records.*.status' => ['required', Rule::in(TpqAttendance::STATUSES)],
            'records.*.notes' => ['nullable', 'string', 'max:255'],
        ]);

        $enrolledStudentIds = $tpqClass->students()->pluck('students.id')->all();

        DB::transaction(function () use ($tpqClass, $user, $validated, $enrolledStudentIds) {
            foreach ($validated['records'] as $record) {
                if (! in_array((int) $record['student_id'], $enrolledStudentIds, true)) {
                    abort(403, 'Student is not enrolled in this class.');
                }

                TpqAttendance::query()->updateOrCreate(
                    [
                        'tpq_class_id' => $tpqClass->id,
                        'student_id' => (int) $record['student_id'],
                        'attendance_date' => $validated['attendance_date'],
                    ],
                    [
                        'recorded_by' => $user->id,
                        'status' => $record['status'],
                        'notes' => $record['notes'] ?? null,
                    ]
                );
            }
        });

        return back()->with('success', __('messages.tpq_attendance_saved'));
    }

    public function storeLearningRecord(Request $request, TpqClass $tpqClass): RedirectResponse
    {
        $user = $request->user();
        abort_unless(
            $user && ($user->isAdmin() || ($user->isTeacher() && $tpqClass->teacher_id === $user->teacher?->id)),
            403
        );

        $validated = $request->validate([
            'student_id' => ['required', 'integer'],
            'recorded_date' => ['required', 'date'],
            'material' => ['required', 'string', 'max:180'],
            'progress_status' => ['required', Rule::in(LearningRecord::PROGRESS_STATUSES)],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $isEnrolled = $tpqClass->students()->where('students.id', (int) $validated['student_id'])->exists();
        abort_unless($isEnrolled, 403, 'Student is not enrolled in this class.');

        $record = LearningRecord::query()->create([
            'student_id' => (int) $validated['student_id'],
            'tpq_class_id' => $tpqClass->id,
            'teacher_id' => $user->teacher?->id ?? $tpqClass->teacher_id,
            'recorded_date' => $validated['recorded_date'],
            'material' => $validated['material'],
            'progress_status' => $validated['progress_status'],
            'notes' => $validated['notes'] ?? null,
        ]);

        app(MailNotificationService::class)->sendTpqLearningRecordCreated($record);

        return back()->with('success', __('messages.tpq_learning_saved'));
    }
}
