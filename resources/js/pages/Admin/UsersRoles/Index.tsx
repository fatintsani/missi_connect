import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Camera, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Checkbox, FileUpload, Input, Select } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';

interface UserItem {
    id: number;
    name: string;
    username: string | null;
    email: string;
    avatar?: string | null;
    roles: { id: number; name: string; slug: string }[];
}

interface RoleItem {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    users_count: number;
}

interface UsersRolesAdminProps {
    users: UserItem[];
    roles: RoleItem[];
    filters: { role: string; search: string };
}

export default function UsersRolesAdmin({ users, roles, filters }: UsersRolesAdminProps) {
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [createModal, setCreateModal] = useState(false);
    const [editingUser, setEditingUser] = useState<UserItem | null>(null);

    const createForm = useForm<{
        name: string;
        username: string;
        email: string;
        password: string;
        avatar: File | null;
        role_ids: number[];
    }>({
        name: '',
        username: '',
        email: '',
        password: '',
        avatar: null,
        role_ids: roles[0] ? [roles[0].id] : [],
    });

    const roleForm = useForm<{ role_ids: number[] }>({
        role_ids: [],
    });

    const handleAvatarUpload = (userId: number, file: File | null) => {
        if (!file) return;
        router.post(
            `/admin/users-roles/${userId}/avatar`,
            { avatar: file },
            { forceFormData: true, preserveScroll: true },
        );
    };

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            '/admin/users-roles',
            {
                ...(merged.role ? { role: merged.role } : {}),
                ...(merged.search ? { search: merged.search } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const toggleId = (list: number[], id: number) =>
        list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

    const openEditRoles = (user: UserItem) => {
        setEditingUser(user);
        roleForm.setData(
            'role_ids',
            user.roles.map((r) => r.id),
        );
    };

    const submitCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/users-roles', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setCreateModal(false);
                createForm.reset();
            },
        });
    };

    const submitRoles = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        roleForm.put(`/admin/users-roles/${editingUser.id}/roles`, {
            preserveScroll: true,
            onSuccess: () => setEditingUser(null),
        });
    };

    const deleteUser = async (user: UserItem) => {
        const confirmed = await confirmDialog({
            title: 'Hapus Akun Pengguna?',
            message: `Akun "${user.name}" (${user.email}) akan dihapus.`,
            confirmLabel: 'Hapus',
            cancelLabel: 'Batal',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/users-roles/${user.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Users & Roles">
            <Head title="Users & Roles | MissiConnect Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-grey">
                        Pengelolaan akun pengurus, pengajar TPQ, wali santri, dan hak akses peran.
                    </p>
                    <Button variant="primary" size="sm" onClick={() => setCreateModal(true)}>
                        <Plus className="h-4 w-4" />
                        <span>Tambah Pengguna</span>
                    </Button>
                </div>

                {/* Role Overview */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {roles.map((r) => (
                        <Card key={r.id} className="p-4 space-y-1">
                            <p className="text-xs font-mono text-grey">{r.slug}</p>
                            <p className="text-sm font-bold text-dark-green">{r.name}</p>
                            <p className="text-xs text-grey">{r.users_count} pengguna</p>
                        </Card>
                    ))}
                </div>

                {/* Filter */}
                <Card className="p-4">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilter({ search });
                            }}
                            className="relative flex-1"
                        >
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-grey" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, username, atau email..."
                                className="h-10 w-full rounded-xl border border-grey-border bg-white pl-9 pr-3 text-sm text-dark-green"
                            />
                        </form>
                        <Select
                            value={filters.role}
                            onChange={(e) => applyFilter({ role: e.target.value })}
                            className="min-w-[160px]"
                        >
                            <option value="">Semua Peran</option>
                            {roles.map((r) => (
                                <option key={r.id} value={r.slug}>
                                    {r.name}
                                </option>
                            ))}
                        </Select>
                    </div>
                </Card>

                <div className="space-y-3">
                    {users.map((u) => (
                        <Card
                            key={u.id}
                            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="flex items-center gap-3.5">
                                {u.avatar ? (
                                    <img
                                        src={u.avatar}
                                        alt={u.name}
                                        referrerPolicy="no-referrer"
                                        className="h-11 w-11 shrink-0 rounded-full border border-grey-border object-cover"
                                    />
                                ) : (
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dark-green text-xs font-bold text-ivory">
                                        {u.name
                                            .split(' ')
                                            .map((p) => p[0])
                                            .join('')
                                            .slice(0, 2)
                                            .toUpperCase()}
                                    </span>
                                )}
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {u.roles.map((r) => (
                                            <Badge key={r.id} variant="soft-green">
                                                {r.name}
                                            </Badge>
                                        ))}
                                    </div>
                                    <h3 className="text-base font-bold text-dark-green">{u.name}</h3>
                                    <p className="text-xs text-grey">
                                        {u.email}
                                        {u.username ? ` • @${u.username}` : ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-grey-border bg-white px-3 text-xs font-semibold text-dark-green transition-colors hover:bg-ivory">
                                    <Camera className="h-3.5 w-3.5" />
                                    <span>Foto Profil</span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={(e) =>
                                            handleAvatarUpload(u.id, e.target.files?.[0] ?? null)
                                        }
                                    />
                                </label>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openEditRoles(u)}
                                >
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    <span>Atur Peran</span>
                                </Button>
                                <Button variant="danger" size="sm" onClick={() => deleteUser(u)}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            <Modal
                open={createModal}
                onClose={() => setCreateModal(false)}
                title="Tambah Akun Pengguna Baru"
            >
                <form onSubmit={submitCreate} className="space-y-4">
                    <Input
                        label="Nama Lengkap"
                        required
                        value={createForm.data.name}
                        onChange={(e) => createForm.setData('name', e.target.value)}
                        error={createForm.errors.name}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Username (Opsional)"
                            value={createForm.data.username}
                            onChange={(e) => createForm.setData('username', e.target.value)}
                            error={createForm.errors.username}
                        />
                        <Input
                            type="email"
                            label="Email"
                            required
                            value={createForm.data.email}
                            onChange={(e) => createForm.setData('email', e.target.value)}
                            error={createForm.errors.email}
                        />
                    </div>
                    <Input
                        type="password"
                        label="Kata Sandi (min. 8 karakter)"
                        required
                        value={createForm.data.password}
                        onChange={(e) => createForm.setData('password', e.target.value)}
                        error={createForm.errors.password}
                    />
                    <FileUpload
                        label="Foto Profil (Opsional, JPG/PNG/WebP maks 2MB)"
                        accept="image/png,image/jpeg,image/webp"
                        file={createForm.data.avatar}
                        onChange={(file) => createForm.setData('avatar', file)}
                        placeholder="Pilih foto profil"
                        error={createForm.errors.avatar}
                    />
                    <div className="space-y-2">
                        <p className="text-xs font-semibold text-dark-green">Pilih Peran</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {roles.map((r) => (
                                <div
                                    key={r.id}
                                    className="rounded-xl border border-grey-border px-3 py-2"
                                >
                                    <Checkbox
                                        label={r.name}
                                        checked={createForm.data.role_ids.includes(r.id)}
                                        onChange={() =>
                                            createForm.setData(
                                                'role_ids',
                                                toggleId(createForm.data.role_ids, r.id),
                                            )
                                        }
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setCreateModal(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={createForm.processing}>
                            Simpan Akun
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                open={Boolean(editingUser)}
                onClose={() => setEditingUser(null)}
                title={editingUser ? `Atur Peran: ${editingUser.name}` : 'Atur Peran'}
            >
                {editingUser && (
                    <form onSubmit={submitRoles} className="space-y-4">
                        <div className="space-y-2">
                            {roles.map((r) => (
                                <label
                                    key={r.id}
                                    className="flex items-center justify-between rounded-xl border border-grey-border px-4 py-3 text-sm cursor-pointer"
                                >
                                    <div>
                                        <p className="font-semibold text-dark-green">{r.name}</p>
                                        {r.description && (
                                            <p className="text-xs text-grey">{r.description}</p>
                                        )}
                                    </div>
                                    <Checkbox
                                        label=""
                                        checked={roleForm.data.role_ids.includes(r.id)}
                                        onChange={() =>
                                            roleForm.setData(
                                                'role_ids',
                                                toggleId(roleForm.data.role_ids, r.id),
                                            )
                                        }
                                    />
                                </label>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingUser(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" variant="primary" loading={roleForm.processing}>
                                Simpan Peran
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>
        </AdminLayout>
    );
}
