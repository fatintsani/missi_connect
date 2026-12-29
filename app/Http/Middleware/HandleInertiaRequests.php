<?php

namespace App\Http\Middleware;

use App\Models\ContactMessage;
use App\Models\Donation;
use App\Models\Program;
use App\Models\Registration;
use App\Models\Setting;
use App\Models\Volunteer;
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
                    'avatar' => $user->avatar,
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
            'adminNotifications' => fn () => $user && $request->is('admin*') ? $this->getAdminNotifications() : null,
        ];
    }

    /**
     * Load unread/pending notification counts and recent items for the admin header modal.
     *
     * @return array<string, mixed>
     */
    protected function getAdminNotifications(): array
    {
        $messagesCount = Schema::hasTable('contact_messages')
            ? ContactMessage::query()->where('status', 'new')->count()
            : 0;
        $registrationsCount = Schema::hasTable('registrations')
            ? Registration::query()->where('status', 'pending')->count()
            : 0;
        $donationsCount = Schema::hasTable('donations')
            ? Donation::query()->whereIn('status', ['pending', 'review'])->count()
            : 0;
        $volunteersCount = Schema::hasTable('volunteers')
            ? Volunteer::query()->where('status', 'pending')->count()
            : 0;

        $items = [];

        if (Schema::hasTable('contact_messages')) {
            foreach (ContactMessage::query()->where('status', 'new')->latest()->take(3)->get() as $msg) {
                $items[] = [
                    'id' => "msg-{$msg->id}",
                    'type' => 'message',
                    'title' => $msg->subject ?: 'Pesan Baru',
                    'subtitle' => $msg->name,
                    'href' => '/admin/cms',
                    'created_at' => $msg->created_at?->toISOString(),
                ];
            }
        }

        if (Schema::hasTable('donations')) {
            foreach (Donation::query()->whereIn('status', ['pending', 'review'])->latest()->take(3)->get() as $don) {
                $items[] = [
                    'id' => "don-{$don->id}",
                    'type' => 'donation',
                    'title' => 'Donasi Menunggu Verifikasi',
                    'subtitle' => ($don->donor_name ?: 'Hamba Allah').' · Rp '.number_format((int) $don->amount, 0, ',', '.'),
                    'href' => '/admin/donations',
                    'created_at' => $don->created_at?->toISOString(),
                ];
            }
        }

        if (Schema::hasTable('registrations')) {
            foreach (Registration::query()->where('status', 'pending')->latest()->take(3)->get() as $reg) {
                $items[] = [
                    'id' => "reg-{$reg->id}",
                    'type' => 'registration',
                    'title' => 'Pendaftaran Baru',
                    'subtitle' => $reg->full_name ?? $reg->registration_code ?? 'Peserta',
                    'href' => '/admin/registrations',
                    'created_at' => $reg->created_at?->toISOString(),
                ];
            }
        }

        if (Schema::hasTable('volunteers')) {
            foreach (Volunteer::query()->where('status', 'pending')->latest()->take(2)->get() as $vol) {
                $items[] = [
                    'id' => "vol-{$vol->id}",
                    'type' => 'volunteer',
                    'title' => 'Pendaftaran Relawan',
                    'subtitle' => $vol->name,
                    'href' => '/admin/community',
                    'created_at' => $vol->created_at?->toISOString(),
                ];
            }
        }

        usort($items, fn (array $a, array $b) => strcmp($b['created_at'] ?? '', $a['created_at'] ?? ''));

        return [
            'totalUnread' => $messagesCount + $registrationsCount + $donationsCount + $volunteersCount,
            'counts' => [
                'messages' => $messagesCount,
                'registrations' => $registrationsCount,
                'donations' => $donationsCount,
                'volunteers' => $volunteersCount,
            ],
            'items' => array_slice($items, 0, 8),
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
