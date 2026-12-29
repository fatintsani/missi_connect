<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TpqAnnouncement;
use App\Models\TpqClass;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TpqAdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Tpq/Index', [
            'students' => Student::query()
                ->with(['parents:id,full_name,phone,relationship', 'classes:id,name,level'])
                ->latest()
                ->get(),
            'classes' => TpqClass::query()
                ->with('teacher:id,full_name')
                ->withCount('students')
                ->orderBy('name')
                ->get(),
            'teachers' => Teacher::query()
                ->with('user:id,email')
                ->withCount('classes')
                ->orderBy('full_name')
                ->get(),
            'announcements' => TpqAnnouncement::query()
                ->latest('published_at')
                ->get(),
            'stats' => [
                'active_students' => Student::query()->where('status', 'active')->count(),
                'pending_students' => Student::query()->where('status', 'pending')->count(),
                'active_classes' => TpqClass::query()->where('status', 'active')->count(),
                'active_teachers' => Teacher::query()->where('status', 'active')->count(),
            ],
        ]);
    }

    public function updateStudent(Request $request, Student $student): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Student::STATUSES)],
            'level' => ['required', 'string', 'max:60'],
            'tpq_class_id' => ['nullable', 'exists:tpq_classes,id'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($student, $validated) {
            $student->update([
                'status' => $validated['status'],
                'level' => $validated['level'],
                'notes' => $validated['notes'] ?? $student->notes,
            ]);

            if (! empty($validated['tpq_class_id'])) {
                Enrollment::query()->updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'tpq_class_id' => (int) $validated['tpq_class_id'],
                    ],
                    [
                        'enrolled_at' => now()->toDateString(),
                        'status' => 'active',
                    ]
                );
            }
        });

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_student.updated',
            'subject_type' => Student::class,
            'subject_id' => $student->id,
            'description' => "Memperbarui data santri {$student->full_name} ({$student->status})",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_student_updated'));
    }

    public function storeClass(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'level' => ['required', 'string', 'max:60'],
            'teacher_id' => ['nullable', 'exists:teachers,id'],
            'schedule_text' => ['required', 'string', 'max:180'],
            'room' => ['nullable', 'string', 'max:120'],
            'capacity' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        $class = TpqClass::query()->create([
            ...$validated,
            'status' => 'active',
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_class.created',
            'subject_type' => TpqClass::class,
            'subject_id' => $class->id,
            'description' => "Menambahkan kelas TPQ: {$class->name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_class_created'));
    }

    public function storeTeacher(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:180'],
            'phone' => ['nullable', 'string', 'max:40'],
            'specialization' => ['nullable', 'string', 'max:180'],
            'user_email' => ['nullable', 'email', 'exists:users,email'],
        ]);

        $userId = null;
        if (! empty($validated['user_email'])) {
            $userId = User::query()->where('email', $validated['user_email'])->value('id');
        }

        $teacher = Teacher::query()->create([
            'user_id' => $userId,
            'full_name' => $validated['full_name'],
            'phone' => $validated['phone'] ?? null,
            'specialization' => $validated['specialization'] ?? null,
            'status' => 'active',
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_teacher.created',
            'subject_type' => Teacher::class,
            'subject_id' => $teacher->id,
            'description' => "Menambahkan pengajar TPQ: {$teacher->full_name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_teacher_created'));
    }

    public function storeAnnouncement(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'content' => ['required', 'string', 'max:2000'],
            'target_audience' => ['required', 'in:all,parents,teachers'],
        ]);

        TpqAnnouncement::query()->create([
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'content' => $validated['content'],
            'target_audience' => $validated['target_audience'],
            'published_at' => now(),
        ]);

        return back()->with('success', __('messages.tpq_announcement_created'));
    }

    public function destroyAnnouncement(TpqAnnouncement $tpqAnnouncement): RedirectResponse
    {
        $tpqAnnouncement->delete();

        return back()->with('success', __('messages.tpq_announcement_deleted'));
    }
}
