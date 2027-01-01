<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login', [
            'initialMode' => 'login',
        ]);
    }

    public function showRegister(): Response
    {
        return Inertia::render('Auth/Login', [
            'initialMode' => 'register',
        ]);
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render('Auth/Login', [
            'initialMode' => 'forgot',
        ]);
    }

    public function sendResetLink(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        Password::sendResetLink($validated);

        return back()->with('success', __('messages.forgot_password_sent'));
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $status = Password::reset(
            $validated,
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return redirect('/login')->with('success', __('messages.password_reset_success'));
        }

        return back()->withErrors([
            'email' => __('messages.password_reset_failed'),
        ]);
    }

    public function login(Request $request): SymfonyResponse
    {
        $validated = $request->validate([
            'login' => ['required', 'string', 'max:160'],
            'password' => ['required', 'string'],
        ]);

        $loginValue = trim($validated['login']);
        $field = filter_var($loginValue, FILTER_VALIDATE_EMAIL) ? 'email' : 'username';

        if (! Auth::attempt([$field => $loginValue, 'password' => $validated['password']], $request->boolean('remember'))) {
            return back()->withErrors([
                'login' => __('messages.auth_invalid'),
            ])->onlyInput('login');
        }

        $request->session()->regenerate();
        $request->session()->forget('url.intended');

        $user = $request->user();
        $target = '/';
        if ($user?->isAdmin()) {
            $target = '/admin';
        } elseif ($user && ($user->isTeacher() || $user->isParent())) {
            $target = '/tpq/portal';
        } else {
            $request->session()->flash('success', __('messages.auth_welcome', ['name' => $user?->name ?? '']));
        }

        return Inertia::location($target);
    }

    public function register(Request $request): SymfonyResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => ['required', 'string', 'min:3', 'max:60', 'alpha_dash', 'unique:users,username'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'avatar' => ['nullable', 'image', 'max:2048'],
        ]);

        $avatarPath = null;
        if ($request->hasFile('avatar')) {
            $stored = $request->file('avatar')->store('avatars', 'public');
            $avatarPath = '/storage/'.$stored;
        }

        $user = User::query()->create([
            'name' => $validated['name'],
            'username' => strtolower($validated['username']),
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password']),
            'avatar' => $avatarPath,
        ]);

        $memberRole = Role::query()->firstOrCreate(
            ['slug' => 'member'],
            ['name' => 'Community Member', 'description' => 'Registered MissiConnect member']
        );
        $user->roles()->syncWithoutDetaching([$memberRole->id]);

        app(MailNotificationService::class)->sendWelcomeAccount($user, null, [$memberRole->name]);

        $request->session()->flash('success', __('messages.auth_registered', ['name' => $user->name]));

        return Inertia::location('/login');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
