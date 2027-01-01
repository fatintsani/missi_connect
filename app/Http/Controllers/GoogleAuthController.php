<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class GoogleAuthController extends Controller
{
    public function redirect(Request $request): RedirectResponse
    {
        $clientId = config('services.google.client_id');
        $redirectUri = config('services.google.redirect') ?: url('/auth/google/callback');

        if (! $clientId) {
            return redirect('/login')->with('error', __('messages.google_not_configured'));
        }

        $state = Str::random(40);
        $request->session()->put('google_oauth_state', $state);

        $query = http_build_query([
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'prompt' => 'select_account',
        ]);

        return redirect('https://accounts.google.com/o/oauth2/v2/auth?'.$query);
    }

    public function callback(Request $request): RedirectResponse
    {
        $expectedState = $request->session()->pull('google_oauth_state');
        if (! $expectedState || ! hash_equals($expectedState, (string) $request->query('state'))) {
            return redirect('/login')->with('error', __('messages.google_failed'));
        }

        $code = (string) $request->query('code');
        if ($code === '') {
            return redirect('/login')->with('error', __('messages.google_failed'));
        }

        $clientId = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');
        $redirectUri = config('services.google.redirect') ?: url('/auth/google/callback');

        $tokenRes = Http::asForm()->post('https://oauth2.googleapis.com/token', [
            'code' => $code,
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'redirect_uri' => $redirectUri,
            'grant_type' => 'authorization_code',
        ]);

        if (! $tokenRes->successful() || ! $tokenRes->json('access_token')) {
            return redirect('/login')->with('error', __('messages.google_failed'));
        }

        $userRes = Http::withToken($tokenRes->json('access_token'))
            ->get('https://www.googleapis.com/oauth2/v3/userinfo');

        if (! $userRes->successful() || ! $userRes->json('email')) {
            return redirect('/login')->with('error', __('messages.google_failed'));
        }

        $email = strtolower((string) $userRes->json('email'));
        $googleId = (string) $userRes->json('sub');
        $name = (string) ($userRes->json('name') ?: explode('@', $email)[0]);
        $picture = $userRes->json('picture') ? (string) $userRes->json('picture') : null;

        $user = User::query()
            ->where('google_id', $googleId)
            ->orWhere('email', $email)
            ->first();

        if (! $user) {
            $baseUsername = preg_replace('/[^a-z0-9_]/', '', strtolower(explode('@', $email)[0])) ?: 'member';
            $username = $baseUsername;
            $suffix = 1;
            while (User::query()->where('username', $username)->exists()) {
                $username = "{$baseUsername}_{$suffix}";
                $suffix++;
            }

            $user = User::query()->create([
                'name' => $name,
                'username' => $username,
                'email' => $email,
                'google_id' => $googleId,
                'avatar' => $picture,
                'email_verified_at' => now(),
                'password' => Hash::make(Str::random(32)),
            ]);

            $memberRole = Role::query()->firstOrCreate(
                ['slug' => 'member'],
                ['name' => 'Community Member', 'description' => 'Registered MissiConnect member']
            );
            $user->roles()->syncWithoutDetaching([$memberRole->id]);

            app(MailNotificationService::class)->sendWelcomeAccount($user, null, [$memberRole->name]);
        } else {
            $updates = [];
            if (! $user->google_id) {
                $updates['google_id'] = $googleId;
            }
            if ($picture && (! $user->avatar || str_starts_with($user->avatar, 'https://lh3.googleusercontent.com'))) {
                $updates['avatar'] = $picture;
            }
            if ($updates !== []) {
                $user->update($updates);
            }
        }

        Auth::login($user, true);
        $request->session()->regenerate();
        $request->session()->forget('url.intended');

        $target = '/';
        if ($user->isAdmin()) {
            $target = '/admin';
        } elseif ($user->isTeacher() || $user->isParent()) {
            $target = '/tpq/portal';
        }

        return redirect($target)
            ->with('success', __('messages.auth_welcome', ['name' => $user->name]));
    }
}
