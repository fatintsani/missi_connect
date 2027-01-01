<?php

namespace App\Http\Controllers;

use App\Mail\TpqParentAccountMail;
use App\Services\MailNotificationService;
use App\Models\Role;
use App\Models\Student;
use App\Models\TpqParent;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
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
            'parent_email' => ['required', 'email', 'max:180'],
            'relationship' => ['required', 'string', 'max:40'],
            'address' => ['required', 'string', 'max:500'],
        ]);

        $email = Str::lower(trim($validated['parent_email']));

        $result = DB::transaction(function () use ($validated, $email) {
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

            $parentRole = Role::query()->firstOrCreate(
                ['slug' => 'parent'],
                ['name' => 'TPQ Parent', 'description' => 'View linked student attendance and learning records']
            );

            $user = User::query()->where('email', $email)->first();
            $plainPassword = null;

            if (! $user) {
                $plainPassword = Str::password(10, symbols: false);
                $username = $this->generateUniqueUsername($validated['parent_name'], $email);

                $user = User::query()->create([
                    'name' => $validated['parent_name'],
                    'username' => $username,
                    'email' => $email,
                    'password' => Hash::make($plainPassword),
                    'email_verified_at' => now(),
                ]);
            } elseif (! $user->username) {
                $user->update([
                    'username' => $this->generateUniqueUsername($validated['parent_name'], $email),
                ]);
            }

            $user->roles()->syncWithoutDetaching([$parentRole->id]);

            $parent = TpqParent::query()->where('user_id', $user->id)->first();

            if (! $parent) {
                $parent = TpqParent::query()->create([
                    'user_id' => $user->id,
                    'full_name' => $validated['parent_name'],
                    'phone' => $validated['parent_phone'],
                    'email' => $email,
                    'relationship' => $validated['relationship'],
                    'address' => $validated['address'],
                ]);
            }

            $student->parents()->syncWithoutDetaching([
                $parent->id => ['is_primary' => true],
            ]);

            return [
                'student' => $student,
                'user' => $user,
                'plainPassword' => $plainPassword,
            ];
        });

        Mail::to($email)->send(new TpqParentAccountMail(
            parentName: $validated['parent_name'],
            studentName: $result['student']->full_name,
            studentCode: $result['student']->student_code,
            email: $result['user']->email,
            username: $result['user']->username,
            plainPassword: $result['plainPassword'],
            loginUrl: url('/login'),
        ));

        app(MailNotificationService::class)->sendTpqRegistrationAdminAlert(
            $result['student'],
            $validated['parent_name'],
            $email,
        );

        $messageKey = $result['plainPassword']
            ? 'messages.tpq_registration_submitted'
            : 'messages.tpq_registration_linked';

        return back()->with('success', __($messageKey, [
            'code' => $result['student']->student_code,
            'email' => $email,
        ]));
    }

    private function generateUniqueUsername(string $parentName, string $email): string
    {
        $base = Str::lower(Str::slug($parentName, '.'));
        if ($base === '') {
            $base = Str::lower(preg_replace('/[^a-zA-Z0-9._-]/', '', Str::before($email, '@')) ?: 'wali');
        }

        $base = Str::limit($base, 45, '');
        $candidate = $base;
        $counter = 1;

        while (User::query()->where('username', $candidate)->exists()) {
            $candidate = $base . $counter;
            $counter++;
        }

        return $candidate;
    }
}
