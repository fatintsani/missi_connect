<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Role;
use App\Models\User;
use App\Services\MailNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserRoleAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $roleSlug = $request->string('role')->toString();
        $search = $request->string('search')->toString();

        $users = User::query()
            ->with('roles:id,name,slug')
            ->when($roleSlug !== '', fn ($q) => $q->whereHas('roles', fn ($r) => $r->where('slug', $roleSlug)))
            ->when($search !== '', function ($q) use ($search) {
                $term = '%'.$search.'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('name', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('username', 'like', $term);
                });
            })
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'avatar' => $user->avatar,
                'roles' => $user->roles->map(fn (Role $r) => [
                    'id' => $r->id,
                    'name' => $r->name,
                    'slug' => $r->slug,
                ]),
                'created_at' => $user->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/UsersRoles/Index', [
            'users' => $users,
            'roles' => Role::query()->withCount('users')->orderBy('id')->get(),
            'filters' => ['role' => $roleSlug, 'search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => ['nullable', 'string', 'max:60', 'unique:users,username'],
            'email' => ['required', 'email', 'max:180', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'avatar' => ['nullable', 'image', 'max:2048'],
            'role_ids' => ['required', 'array', 'min:1'],
            'role_ids.*' => ['integer', Rule::exists('roles', 'id')],
        ]);

        $avatarPath = null;
        if ($request->hasFile('avatar')) {
            $stored = $request->file('avatar')->store('avatars', 'public');
            $avatarPath = '/storage/'.$stored;
        }

        $user = User::query()->create([
            'name' => $validated['name'],
            'username' => $validated['username'] ?? null,
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'avatar' => $avatarPath,
            'email_verified_at' => now(),
        ]);

        $user->roles()->sync($validated['role_ids']);

        $roleNames = Role::query()->whereIn('id', $validated['role_ids'])->pluck('name')->all();
        app(MailNotificationService::class)->sendWelcomeAccount(
            user: $user,
            plainPassword: $validated['password'],
            roleNames: $roleNames,
            createdByAdmin: true,
        );

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'user.created',
            'subject_type' => User::class,
            'subject_id' => $user->id,
            'description' => "Menambahkan akun pengguna {$user->name} ({$user->email})",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.user_created'));
    }

    public function updateRoles(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role_ids' => ['required', 'array', 'min:1'],
            'role_ids.*' => ['integer', Rule::exists('roles', 'id')],
        ]);

        $superAdminRole = Role::query()->where('slug', 'super-admin')->first();
        if (
            $superAdminRole &&
            $user->id === $request->user()->id &&
            ! in_array($superAdminRole->id, $validated['role_ids'], true)
        ) {
            return back()->with('error', __('messages.cannot_remove_own_super_admin'));
        }

        $user->roles()->sync($validated['role_ids']);

        $roleNames = Role::query()->whereIn('id', $validated['role_ids'])->pluck('name')->all();
        app(MailNotificationService::class)->sendWelcomeAccount(
            user: $user,
            plainPassword: $validated['password'],
            roleNames: $roleNames,
            createdByAdmin: true,
        );

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'user.roles_updated',
            'subject_type' => User::class,
            'subject_id' => $user->id,
            'description' => "Memperbarui peran akun {$user->name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.user_roles_updated'));
    }

    public function updateAvatar(Request $request, User $user): RedirectResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'max:2048'],
        ]);

        $stored = $request->file('avatar')->store('avatars', 'public');
        $user->update([
            'avatar' => '/storage/'.$stored,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'user.avatar_updated',
            'subject_type' => User::class,
            'subject_id' => $user->id,
            'description' => "Memperbarui foto profil akun {$user->name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Foto profil akun berhasil diperbarui.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()->id) {
            return back()->with('error', __('messages.cannot_delete_self'));
        }

        $email = $user->email;
        $id = $user->id;
        $user->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'user.deleted',
            'subject_type' => User::class,
            'subject_id' => $id,
            'description' => "Menghapus akun pengguna {$email}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.user_deleted'));
    }
}
