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
            'adminNotifications' => fn () => $user && $request->is('admin*') ? $this->getAdminNotifications($request) : null,
        ];
    }

    /**
     * Load unread/pending notification counts and recent items for the admin header modal.
     *
     * @return array<string, mixed>
     */
    protected function getAdminNotifications(Request $request): array
    {
        $readIds = $request->session()->get('admin_read_notifications', []);
        $readAllAt = $request->session()->get('admin_read_all_at');

        $isRead = static function (string $id, ?string $createdAt) use ($readIds, $readAllAt): bool {
            if (in_array($id, $readIds, true)) {
                return true;
            }
            if ($readAllAt && $createdAt && strcmp($createdAt, (string) $readAllAt) <= 0) {
                return true;
            }

            return false;
        };

        $messagesCount = 0;
        $registrationsCount = 0;
        $donationsCount = 0;
        $volunteersCount = 0;

        $items = [];

        if (Schema::hasTable('contact_messages')) {
            $messages = ContactMessage::query()->where('status', 'new')->latest()->get();
            foreach ($messages as $idx => $msg) {
                $id = "msg-{$msg->id}";
                $createdAt = $msg->created_at?->toISOString();
                $read = $isRead($id, $createdAt);
                if (! $read) {
                    $messagesCount++;
                }
                if ($idx < 5) {
                    $items[] = [
                        'id' => $id,
                        'type' => 'message',
                        'title' => $msg->subject ?: 'Pesan Baru',
                        'subtitle' => $msg->name,
                        'href' => '/admin/cms',
                        'is_read' => $read,
                        'created_at' => $createdAt,
                    ];
                }
            }
        }

        if (Schema::hasTable('donations')) {
            $donations = Donation::query()->whereIn('status', ['pending', 'review'])->latest()->get();
            foreach ($donations as $idx => $don) {
                $id = "don-{$don->id}";
                $createdAt = $don->created_at?->toISOString();
                $read = $isRead($id, $createdAt);
                if (! $read) {
                    $donationsCount++;
                }
                if ($idx < 5) {
                    $items[] = [
                        'id' => $id,
                        'type' => 'donation',
                        'title' => 'Donasi Menunggu Verifikasi',
                        'subtitle' => ($don->donor_name ?: 'Hamba Allah').' · Rp '.number_format((int) $don->amount, 0, ',', '.'),
                        'href' => '/admin/donations',
                        'is_read' => $read,
                        'created_at' => $createdAt,
                    ];
                }
            }
        }

        if (Schema::hasTable('registrations')) {
            $registrations = Registration::query()->where('status', 'pending')->latest()->get();
            foreach ($registrations as $idx => $reg) {
                $id = "reg-{$reg->id}";
                $createdAt = $reg->created_at?->toISOString();
                $read = $isRead($id, $createdAt);
                if (! $read) {
                    $registrationsCount++;
                }
                if ($idx < 5) {
                    $items[] = [
                        'id' => $id,
                        'type' => 'registration',
                        'title' => 'Pendaftaran Baru',
                        'subtitle' => $reg->full_name ?? $reg->registration_code ?? 'Peserta',
                        'href' => '/admin/registrations',
                        'is_read' => $read,
                        'created_at' => $createdAt,
                    ];
                }
            }
        }

        if (Schema::hasTable('volunteers')) {
            $volunteers = Volunteer::query()->where('status', 'pending')->latest()->get();
            foreach ($volunteers as $idx => $vol) {
                $id = "vol-{$vol->id}";
                $createdAt = $vol->created_at?->toISOString();
                $read = $isRead($id, $createdAt);
                if (! $read) {
                    $volunteersCount++;
                }
                if ($idx < 4) {
                    $items[] = [
                        'id' => $id,
                        'type' => 'volunteer',
                        'title' => 'Pendaftaran Relawan',
                        'subtitle' => $vol->name,
                        'href' => '/admin/community',
                        'is_read' => $read,
                        'created_at' => $createdAt,
                    ];
                }
            }
        }

        usort($items, function (array $a, array $b) {
            if (($a['is_read'] ?? false) !== ($b['is_read'] ?? false)) {
                return ($a['is_read'] ?? false) ? 1 : -1;
            }

            return strcmp($b['created_at'] ?? '', $a['created_at'] ?? '');
        });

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
