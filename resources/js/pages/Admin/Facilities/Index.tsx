import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Building2, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import type { FacilityItem } from '@/types';

interface FacilitiesAdminProps {
    facilities: FacilityItem[];
    categories: string[];
    filters: { condition: string; search: string };
    stats: {
        total: number;
        good: number;
        needs_maintenance: number;
        available: number;
    };
}

export default function FacilitiesAdmin({
    facilities,
    categories,
    filters,
    stats,
}: FacilitiesAdminProps) {
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<FacilityItem | null>(null);

    const form = useForm({
        name: '',
        category: categories[0] || 'Ruang Ibadah',
        location: '',
        capacity: '',
        condition: 'good' as 'good' | 'needs_maintenance' | 'under_repair',
        status: 'available' as 'available' | 'in_use' | 'maintenance',
        last_checked_at: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            '/admin/facilities',
            {
                ...(merged.condition ? { condition: merged.condition } : {}),
                ...(merged.search ? { search: merged.search } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (fac: FacilityItem) => {
        setEditing(fac);
        form.setData({
            name: fac.name,
            category: fac.category,
            location: fac.location || '',
            capacity: fac.capacity ? String(fac.capacity) : '',
            condition: fac.condition,
            status: fac.status,
            last_checked_at: fac.last_checked_at ? fac.last_checked_at.slice(0, 10) : '',
            notes: fac.notes || '',
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/facilities/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/admin/facilities', {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const destroyFac = async (fac: FacilityItem) => {
        const confirmed = await confirmDialog({
            title: 'Hapus Fasilitas?',
            message: `Fasilitas "${fac.name}" akan dihapus.`,
            confirmLabel: 'Hapus',
            cancelLabel: 'Batal',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/facilities/${fac.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Facility Management">
            <Head title="Facility Management | MissiConnect Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-grey">
                        Inventarisasi ruangan, kondisi aset, dan pemeliharaan fasilitas masjid.
                    </p>
                    <Button variant="primary" size="sm" onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        <span>Tambah Fasilitas</span>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Total Fasilitas</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">{stats.total}</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Kondisi Baik</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">{stats.good}</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Perlu Perawatan</p>
                        <p className="mt-1 text-2xl font-bold text-terracotta">
                            {stats.needs_maintenance}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Siap Digunakan</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">{stats.available}</p>
                    </Card>
                </div>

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
                                placeholder="Cari kode, nama, atau lokasi fasilitas..."
                                className="h-10 w-full rounded-xl border border-grey-border bg-white pl-9 pr-3 text-sm text-dark-green"
                            />
                        </form>
                        <Select
                            value={filters.condition}
                            onChange={(e) => applyFilter({ condition: e.target.value })}
                            className="min-w-[170px]"
                        >
                            <option value="">Semua Kondisi</option>
                            <option value="good">Baik (Good)</option>
                            <option value="needs_maintenance">Perlu Perawatan</option>
                            <option value="under_repair">Dalam Perbaikan</option>
                        </Select>
                    </div>
                </Card>

                {facilities.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title="Belum ada data fasilitas"
                        description="Tambahkan ruangan atau inventaris masjid untuk memantau kondisinya."
                    />
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {facilities.map((fac) => (
                            <Card key={fac.id} className="p-5 space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-xs font-bold text-grey">
                                                {fac.code}
                                            </span>
                                            <Badge
                                                variant={
                                                    fac.condition === 'good'
                                                        ? 'soft-green'
                                                        : 'terracotta'
                                                }
                                            >
                                                {fac.condition}
                                            </Badge>
                                            <Badge variant="outline">{fac.status}</Badge>
                                        </div>
                                        <h3 className="text-base font-bold text-dark-green">
                                            {fac.name}
                                        </h3>
                                        <p className="text-xs text-grey">
                                            {fac.category}
                                            {fac.location ? ` • ${fac.location}` : ''}
                                            {fac.capacity ? ` • Kapasitas ${fac.capacity}` : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openEdit(fac)}
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => destroyFac(fac)}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                                {fac.notes && <p className="text-xs text-grey">{fac.notes}</p>}
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Edit Fasilitas' : 'Tambah Fasilitas Baru'}
                maxWidth="2xl"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Nama Fasilitas / Ruangan"
                            required
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            error={form.errors.name}
                        />
                        <Select
                            label="Kategori"
                            creatable
                            createLabel="Tambah kategori"
                            value={form.data.category}
                            onChange={(e) => form.setData('category', e.target.value)}
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </Select>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Lokasi"
                            value={form.data.location}
                            onChange={(e) => form.setData('location', e.target.value)}
                        />
                        <Input
                            type="number"
                            min={1}
                            label="Kapasitas (Orang)"
                            value={form.data.capacity}
                            onChange={(e) => form.setData('capacity', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Select
                            label="Kondisi"
                            value={form.data.condition}
                            onChange={(e) =>
                                form.setData(
                                    'condition',
                                    e.target.value as 'good' | 'needs_maintenance' | 'under_repair',
                                )
                            }
                        >
                            <option value="good">Baik</option>
                            <option value="needs_maintenance">Perlu Perawatan</option>
                            <option value="under_repair">Dalam Perbaikan</option>
                        </Select>
                        <Select
                            label="Status"
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData(
                                    'status',
                                    e.target.value as 'available' | 'in_use' | 'maintenance',
                                )
                            }
                        >
                            <option value="available">Tersedia</option>
                            <option value="in_use">Digunakan</option>
                            <option value="maintenance">Pemeliharaan</option>
                        </Select>
                        <Input
                            type="date"
                            label="Terakhir Dicek"
                            value={form.data.last_checked_at}
                            onChange={(e) => form.setData('last_checked_at', e.target.value)}
                        />
                    </div>
                    <Textarea
                        label="Catatan"
                        rows={2}
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={form.processing}>
                            Simpan Fasilitas
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
