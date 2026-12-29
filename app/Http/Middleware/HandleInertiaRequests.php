<?php

namespace App\Http\Middleware;

use App\Models\Program;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'locale' => app()->getLocale(),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'roles' => $user->roles()->pluck('slug')->all(),
                    'passkeys' => $user->passkeys()->select('id', 'name', 'last_used_at')->get(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'site' => fn () => $this->getSiteSettings(),
            'navPrograms' => fn () => $this->getNavPrograms(),
        ];
    }

    /**
     * Load published programs for the public navigation menu dynamically.
     *
     * @return array<int, array<string, mixed>>
     */
    protected function getNavPrograms(): array
    {
        if (! Schema::hasTable('programs')) {
            return [];
        }

        return Program::query()
            ->published()
            ->select(['id', 'title', 'slug', 'summary', 'category'])
            ->orderByDesc('is_featured')
            ->latest('published_at')
            ->take(5)
            ->get()
            ->toArray();
    }

    /**
     * Load public site settings safely even before migrations run.
     *
     * @return array<string, mixed>
     */
    protected function getSiteSettings(): array
    {
        if (! Schema::hasTable('settings')) {
            return [];
        }

        return Setting::query()
            ->whereIn('group', ['brand', 'contact', 'social'])
            ->pluck('value', 'key')
            ->all();
    }
}
