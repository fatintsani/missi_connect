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
use App\Services\MailNotificationService;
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

    public function storeStudent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:180'],
            'nickname' => ['nullable', 'string', 'max:80'],
            'gender' => ['required', Rule::in(['L', 'P'])],
            'birth_date' => ['nullable', 'date'],
            'level' => ['required', 'string', 'max:60'],
            'status' => ['required', Rule::in(Student::STATUSES)],
            'tpq_class_id' => ['nullable', 'exists:tpq_classes,id'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $student = DB::transaction(function () use ($validated) {
            $student = Student::query()->create([
                'student_code' => Student::generateCode(),
                'full_name' => $validated['full_name'],
                'nickname' => $validated['nickname'] ?? null,
                'gender' => $validated['gender'],
                'birth_date' => $validated['birth_date'] ?? null,
                'level' => $validated['level'],
                'status' => $validated['status'],
                'notes' => $validated['notes'] ?? null,
            ]);

            if (! empty($validated['tpq_class_id'])) {
                Enrollment::query()->create([
                    'student_id' => $student->id,
                    'tpq_class_id' => (int) $validated['tpq_class_id'],
                    'enrolled_at' => now()->toDateString(),
                    'status' => 'active',
                ]);
            }

            return $student;
        });

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_student.created',
            'subject_type' => Student::class,
            'subject_id' => $student->id,
            'description' => "Menambahkan santri {$student->full_name} ({$student->status})",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_student_created'));
    }

    public function updateStudent(Request $request, Student $student): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['sometimes', 'required', 'string', 'max:180'],
            'nickname' => ['nullable', 'string', 'max:80'],
            'gender' => ['sometimes', 'required', Rule::in(['L', 'P'])],
            'birth_date' => ['nullable', 'date'],
            'status' => ['required', Rule::in(Student::STATUSES)],
            'level' => ['required', 'string', 'max:60'],
            'tpq_class_id' => ['nullable', 'exists:tpq_classes,id'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $previousStatus = $student->status;

        DB::transaction(function () use ($request, $student, $validated) {
            $student->update([
                'full_name' => $validated['full_name'] ?? $student->full_name,
                'nickname' => array_key_exists('nickname', $validated) ? $validated['nickname'] : $student->nickname,
                'gender' => $validated['gender'] ?? $student->gender,
                'birth_date' => array_key_exists('birth_date', $validated) ? $validated['birth_date'] : $student->birth_date,
                'status' => $validated['status'],
                'level' => $validated['level'],
                'notes' => array_key_exists('notes', $validated) ? $validated['notes'] : $student->notes,
            ]);

            if ($request->has('tpq_class_id')) {
                if (! empty($validated['tpq_class_id'])) {
                    $student->classes()->sync([
                        (int) $validated['tpq_class_id'] => [
                            'enrolled_at' => now()->toDateString(),
                            'status' => 'active',
                        ],
                    ]);
                } else {
                    $student->classes()->detach();
                }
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

        if ($previousStatus !== $student->status) {
            app(MailNotificationService::class)->sendTpqStudentStatusUpdated($student->fresh());
        }

        return back()->with('success', __('messages.tpq_student_updated'));
    }

    public function destroyStudent(Request $request, Student $student): RedirectResponse
    {
        $studentName = $student->full_name;
        $studentId = $student->id;

        $student->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_student.deleted',
            'subject_type' => Student::class,
            'subject_id' => $studentId,
            'description' => "Menghapus data santri {$studentName}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_student_deleted'));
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

    public function updateClass(Request $request, TpqClass $tpqClass): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'level' => ['required', 'string', 'max:60'],
            'teacher_id' => ['nullable', 'exists:teachers,id'],
            'schedule_text' => ['required', 'string', 'max:180'],
            'room' => ['nullable', 'string', 'max:120'],
            'capacity' => ['required', 'integer', 'min:1', 'max:100'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $tpqClass->update($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_class.updated',
            'subject_type' => TpqClass::class,
            'subject_id' => $tpqClass->id,
            'description' => "Memperbarui kelas TPQ: {$tpqClass->name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_class_updated'));
    }

    public function destroyClass(Request $request, TpqClass $tpqClass): RedirectResponse
    {
        $className = $tpqClass->name;
        $classId = $tpqClass->id;

        $tpqClass->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_class.deleted',
            'subject_type' => TpqClass::class,
            'subject_id' => $classId,
            'description' => "Menghapus kelas TPQ: {$className}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_class_deleted'));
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

    public function updateTeacher(Request $request, Teacher $teacher): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:180'],
            'phone' => ['nullable', 'string', 'max:40'],
            'specialization' => ['nullable', 'string', 'max:180'],
            'user_email' => ['nullable', 'email', 'exists:users,email'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $userId = null;
        if (! empty($validated['user_email'])) {
            $userId = User::query()->where('email', $validated['user_email'])->value('id');
        }

        $teacher->update([
            'user_id' => $userId,
            'full_name' => $validated['full_name'],
            'phone' => $validated['phone'] ?? null,
            'specialization' => $validated['specialization'] ?? null,
            'status' => $validated['status'],
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_teacher.updated',
            'subject_type' => Teacher::class,
            'subject_id' => $teacher->id,
            'description' => "Memperbarui data pengajar TPQ: {$teacher->full_name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_teacher_updated'));
    }

    public function destroyTeacher(Request $request, Teacher $teacher): RedirectResponse
    {
        $teacherName = $teacher->full_name;
        $teacherId = $teacher->id;

        $teacher->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_teacher.deleted',
            'subject_type' => Teacher::class,
            'subject_id' => $teacherId,
            'description' => "Menghapus data pengajar TPQ: {$teacherName}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_teacher_deleted'));
    }

    public function storeAnnouncement(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'content' => ['required', 'string', 'max:2000'],
            'target_audience' => ['required', 'in:all,parents,teachers'],
        ]);

        $announcement = TpqAnnouncement::query()->create([
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'content' => $validated['content'],
            'target_audience' => $validated['target_audience'],
            'published_at' => now(),
        ]);

        app(MailNotificationService::class)->sendTpqAnnouncement($announcement);

        return back()->with('success', __('messages.tpq_announcement_created'));
    }

    public function updateAnnouncement(Request $request, TpqAnnouncement $tpqAnnouncement): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'content' => ['required', 'string', 'max:2000'],
            'target_audience' => ['required', 'in:all,parents,teachers'],
        ]);

        $tpqAnnouncement->update($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tpq_announcement.updated',
            'subject_type' => TpqAnnouncement::class,
            'subject_id' => $tpqAnnouncement->id,
            'description' => "Memperbarui pengumuman TPQ: {$tpqAnnouncement->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.tpq_announcement_updated'));
    }

    public function destroyAnnouncement(TpqAnnouncement $tpqAnnouncement): RedirectResponse
    {
        $tpqAnnouncement->delete();

        return back()->with('success', __('messages.tpq_announcement_deleted'));
    }
}
