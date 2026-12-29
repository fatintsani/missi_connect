<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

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

    public function login(Request $request): RedirectResponse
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

        $user = $request->user();
        if ($user?->isAdmin()) {
            return redirect()->intended('/admin');
        }

        if ($user && ($user->isTeacher() || $user->isParent())) {
            return redirect()->intended('/tpq/portal');
        }

        $request->session()->forget('url.intended');

        return redirect('/')->with('success', __('messages.auth_welcome', ['name' => $user?->name ?? '']));
    }

    public function register(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => ['required', 'string', 'min:3', 'max:60', 'alpha_dash', 'unique:users,username'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::query()->create([
            'name' => $validated['name'],
            'username' => strtolower($validated['username']),
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password']),
        ]);

        $memberRole = Role::query()->firstOrCreate(
            ['slug' => 'member'],
            ['name' => 'Community Member', 'description' => 'Registered MissiConnect member']
        );
        $user->roles()->syncWithoutDetaching([$memberRole->id]);

        return redirect('/login')->with('success', __('messages.auth_registered', ['name' => $user->name]));
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
