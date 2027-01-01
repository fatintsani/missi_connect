import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Camera, Download, Plus, Printer, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { BulkImportModal } from '@/components/ui/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Checkbox, FileUpload, Input, Select } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';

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
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [createModal, setCreateModal] = useState(false);
    const [editingUser, setEditingUser] = useState<UserItem | null>(null);
    const [importModalOpen, setImportModalOpen] = useState(false);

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
        <AdminLayout title={t.admin.pagesMeta.usersTitle}>
            <Head title={`${t.admin.pagesMeta.usersTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.usersTitle}
                    description={t.admin.pagesMeta.usersDesc}
                    actions={
                        <Button
                            variant="primary"
                            size="icon"
                            onClick={() => setCreateModal(true)}
                            title={t.admin.actions.add}
                            aria-label={t.admin.actions.add}
                        >
                            <Plus className="h-4 w-4" />
                        </Button>
                    }
                />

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
                <AdminDataTable
                    data={users}
                    getRowKey={(u) => u.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    initialSearch={search}
                    onSearchSubmit={(q) => {
                        setSearch(q);
                        applyFilter({ search: q });
                    }}
                    filters={[
                        {
                            key: 'role',
                            label: locale === 'id' ? 'Semua Peran' : 'All Roles',
                            value: filters.role,
                            options: roles.map((r) => ({ value: r.slug, label: r.name })),
                            onChange: (val) => applyFilter({ role: val }),
                        },
                    ]}
                    toolbarRight={
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon-sm"
                                onClick={() => setImportModalOpen(true)}
                                title="Import CSV"
                                aria-label="Import CSV"
                            >
                                <Upload className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                href="/admin/users-roles/export"
                                external
                                variant="info"
                                size="icon-sm"
                                title={t.admin.actions.exportCsv}
                                aria-label={t.admin.actions.exportCsv}
                            >
                                <Download className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                href="/admin/users-roles/letter"
                                external
                                target="_blank"
                                variant="outline"
                                size="icon-sm"
                                title="Cetak / Simpan PDF Surat"
                                aria-label="Cetak / Simpan PDF Surat"
                            >
                                <Printer className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    }
                    emptyTitle={t.table.emptyTitle}
                    emptyDescription={t.table.emptyDescription}
                    columns={[
                        {
                            key: 'user',
                            label: t.admin.cols.user,
                            sortable: true,
                            sortValue: (u) => u.name,
                            render: (u) => (
                                <div className="flex items-center gap-3 min-w-[220px]">
                                    {u.avatar ? (
                                        <img
                                            src={u.avatar}
                                            alt={u.name}
                                            referrerPolicy="no-referrer"
                                            className="h-10 w-10 shrink-0 rounded-full border border-grey-border object-cover"
                                        />
                                    ) : (
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dark-green text-xs font-bold text-ivory">
                                            {u.name
                                                .split(' ')
                                                .map((p) => p[0])
                                                .join('')
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </span>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-dark-green">
                                            {u.name}
                                        </p>
                                        <p className="truncate text-xs text-grey">
                                            {u.email}
                                            {u.username ? ` • @${u.username}` : ''}
                                        </p>
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'roles',
                            label: t.admin.cols.roles,
                            render: (u) => (
                                <div className="flex flex-wrap gap-1">
                                    {u.roles.map((r) => (
                                        <Badge key={r.id} variant="soft-green">
                                            {r.name}
                                        </Badge>
                                    ))}
                                </div>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (u) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    <label
                                        title={t.admin.actions.uploadPhoto}
                                        aria-label={t.admin.actions.uploadPhoto}
                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-grey-border bg-white text-dark-green transition-colors hover:bg-ivory"
                                    >
                                        <Camera className="h-3.5 w-3.5" />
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
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openEditRoles(u)}
                                        title={t.admin.actions.manageRoles}
                                        aria-label={t.admin.actions.manageRoles}
                                    >
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="icon-sm"
                                        onClick={() => deleteUser(u)}
                                        title={t.admin.actions.delete}
                                        aria-label={t.admin.actions.delete}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            ),
                        },
                    ]}
                />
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

            <BulkImportModal
                open={importModalOpen}
                onClose={() => setImportModalOpen(false)}
                title="Import Akun Pengguna"
                description="Unggah file CSV untuk membuat banyak akun pengguna sekaligus."
                importUrl="/admin/users-roles/import"
                templateUrl="/admin/users-roles/template"
                columnsHint={['name', 'username', 'email', 'password', 'roles']}
            />
        </AdminLayout>
    );
}
