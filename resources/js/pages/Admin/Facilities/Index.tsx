import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Download, Edit3, Plus, Printer, Trash2, Upload } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { BulkImportModal } from '@/components/ui/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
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
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<FacilityItem | null>(null);
    const [importModalOpen, setImportModalOpen] = useState(false);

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
        <AdminLayout title={t.admin.pagesMeta.facilitiesTitle}>
            <Head title={`${t.admin.pagesMeta.facilitiesTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.facilitiesTitle}
                    description={t.admin.pagesMeta.facilitiesDesc}
                    actions={
                        <Button
                            variant="primary"
                            size="icon"
                            onClick={openCreate}
                            title={t.admin.actions.add}
                            aria-label={t.admin.actions.add}
                        >
                            <Plus className="h-4 w-4" />
                        </Button>
                    }
                />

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

                <AdminDataTable
                    data={facilities}
                    getRowKey={(f) => f.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    initialSearch={search}
                    onSearchSubmit={(q) => {
                        setSearch(q);
                        applyFilter({ search: q });
                    }}
                    filters={[
                        {
                            key: 'condition',
                            label: locale === 'id' ? 'Semua Kondisi' : 'All Conditions',
                            value: filters.condition,
                            options: [
                                { value: 'good', label: locale === 'id' ? 'Baik (Good)' : 'Good' },
                                { value: 'needs_maintenance', label: locale === 'id' ? 'Perlu Perawatan' : 'Needs Maintenance' },
                                { value: 'under_repair', label: locale === 'id' ? 'Dalam Perbaikan' : 'Under Repair' },
                            ],
                            onChange: (val) => applyFilter({ condition: val }),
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
                                href="/admin/facilities/export"
                                external
                                variant="info"
                                size="icon-sm"
                                title={t.admin.actions.exportCsv}
                                aria-label={t.admin.actions.exportCsv}
                            >
                                <Download className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                href="/admin/facilities/letter"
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
                            key: 'name',
                            label: t.admin.cols.facility,
                            sortable: true,
                            sortValue: (f) => f.name,
                            render: (f) => (
                                <span className="font-semibold text-dark-green">{f.name}</span>
                            ),
                        },
                        {
                            key: 'category',
                            label: t.admin.cols.categoryLocation,
                            sortable: true,
                            sortValue: (f) => f.category,
                            render: (f) => (
                                <div className="text-xs">
                                    <p className="font-medium text-dark-green/85">{f.category}</p>
                                    <p className="text-grey">
                                        {f.location || '-'}
                                        {f.capacity ? ` • ${locale === 'id' ? 'Kapasitas' : 'Cap.'} ${f.capacity}` : ''}
                                    </p>
                                </div>
                            ),
                        },
                        {
                            key: 'condition',
                            label: t.admin.cols.condition,
                            sortable: true,
                            sortValue: (f) => f.condition,
                            render: (f) => (
                                <Badge variant={f.condition === 'good' ? 'soft-green' : 'terracotta'}>
                                    {f.condition}
                                </Badge>
                            ),
                        },
                        {
                            key: 'status',
                            label: t.admin.cols.status,
                            sortable: true,
                            sortValue: (f) => f.status,
                            render: (f) => (
                                <span className="text-xs font-medium capitalize text-grey">
                                    {f.status}
                                </span>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (f) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openEdit(f)}
                                        title={t.admin.actions.edit}
                                        aria-label={t.admin.actions.edit}
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="icon-sm"
                                        onClick={() => destroyFac(f)}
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

            <BulkImportModal
                open={importModalOpen}
                onClose={() => setImportModalOpen(false)}
                title="Import Data Fasilitas"
                description="Unggah file CSV untuk menambahkan banyak inventaris fasilitas masjid sekaligus."
                importUrl="/admin/facilities/import"
                templateUrl="/admin/facilities/template"
                columnsHint={[
                    'name',
                    'category',
                    'location',
                    'capacity',
                    'condition',
                    'status',
                    'notes',
                ]}
            />
        </AdminLayout>
    );
}
