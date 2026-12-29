<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\TpqParent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TpqRegistrationController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Public/TpqRegister', [
            'levels' => [
                'Iqro 1-3',
                'Iqro 4-6',
                'Al-Qur\'an',
                'Tahfidz',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'student_name' => ['required', 'string', 'max:180'],
            'nickname' => ['nullable', 'string', 'max:80'],
            'gender' => ['required', 'in:L,P'],
            'birth_date' => ['required', 'date', 'before:today'],
            'level' => ['required', 'string', 'max:60'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'parent_name' => ['required', 'string', 'max:180'],
            'parent_phone' => ['required', 'string', 'max:40'],
            'parent_email' => ['nullable', 'email', 'max:180'],
            'relationship' => ['required', 'string', 'max:40'],
            'address' => ['required', 'string', 'max:500'],
        ]);

        $student = DB::transaction(function () use ($validated) {
            $student = Student::query()->create([
                'student_code' => Student::generateCode(),
                'full_name' => $validated['student_name'],
                'nickname' => $validated['nickname'] ?? null,
                'gender' => $validated['gender'],
                'birth_date' => $validated['birth_date'],
                'level' => $validated['level'],
                'status' => 'pending',
                'notes' => $validated['notes'] ?? null,
            ]);

            $parent = TpqParent::query()->create([
                'full_name' => $validated['parent_name'],
                'phone' => $validated['parent_phone'],
                'email' => $validated['parent_email'] ?? null,
                'relationship' => $validated['relationship'],
                'address' => $validated['address'],
            ]);

            $student->parents()->attach($parent->id, ['is_primary' => true]);

            return $student;
        });

        return back()->with('success', __('messages.tpq_registration_submitted', ['code' => $student->student_code]));
    }
}
