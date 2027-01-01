import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useFeedback } from '@/components/ui/Feedback';
import { Checkbox, FileUpload, Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type { MosqueEvent } from '@/types';

interface EventsAdminProps {
    events: MosqueEvent[];
    programs: { id: number; title: string }[];
}

export default function EventsAdmin({ events, programs }: EventsAdminProps) {
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<MosqueEvent | null>(null);

    const form = useForm<{
        program_id: string;
        title: string;
        category: string;
        description: string;
        speaker: string;
        location: string;
        starts_at: string;
        registration_status: 'open' | 'closed' | 'info_only';
        quota: string;
        registration_deadline: string;
        is_featured: boolean;
        status: 'draft' | 'published';
        cover_image: string;
        cover_image_file: File | null;
        remove_cover_image: boolean;
    }>({
        program_id: '',
        title: '',
        category: 'kajian',
        description: '',
        speaker: '',
        location: 'Masjid Missi Islam Majalengka',
        starts_at: '',
        registration_status: 'open',
        quota: '',
        registration_deadline: '',
        is_featured: true,
        status: 'published',
        cover_image: '',
        cover_image_file: null,
        remove_cover_image: false,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (ev: MosqueEvent) => {
        setEditing(ev);
        form.setData({
            program_id: ev.program_id ? String(ev.program_id) : '',
            title: ev.title,
            category: ev.category,
            description: ev.description || '',
            speaker: ev.speaker || '',
            location: ev.location || '',
            starts_at: ev.starts_at.slice(0, 16),
            registration_status: ev.registration_status,
            quota: ev.quota ? String(ev.quota) : '',
            registration_deadline: ev.registration_deadline
                ? ev.registration_deadline.slice(0, 16)
                : '',
            is_featured: ev.is_featured,
            status: ev.status,
            cover_image: ev.cover_image || '',
            cover_image_file: null,
            remove_cover_image: false,
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            router.post(
                `/admin/events/${editing.id}`,
                { _method: 'put', ...form.data },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => setModalOpen(false),
                },
            );
        } else {
            form.post('/admin/events', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const destroy = async (ev: MosqueEvent) => {
        const confirmed = await confirmDialog({
            title: locale === 'id' ? 'Hapus Agenda?' : 'Delete Event?',
            message:
                locale === 'id'
                    ? `Agenda "${ev.title}" akan dihapus secara permanen.`
                    : `Event "${ev.title}" will be permanently removed.`,
            confirmLabel: locale === 'id' ? 'Hapus' : 'Delete',
            cancelLabel: locale === 'id' ? 'Batal' : 'Cancel',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/events/${ev.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title={t.admin.eventsTitle}>
            <Head title={`${t.admin.eventsTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.eventsTitle}
                    description={t.admin.pagesMeta.eventsDesc}
                    actions={
                        <Button
                            variant="primary"
                            size="icon"
                            onClick={openCreate}
                            title={t.admin.addEvent}
                            aria-label={t.admin.addEvent}
                        >
                            <Plus className="h-4 w-4" />
                        </Button>
                    }
                />

                <AdminDataTable
                    data={events}
                    getRowKey={(ev) => ev.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    searchValue={(ev) => `${ev.title} ${ev.speaker ?? ''} ${ev.category}`}
                    filters={[
                        {
                            key: 'category',
                            label: locale === 'id' ? 'Semua Kategori' : 'All Categories',
                            options: [
                                { value: 'kajian', label: 'Kajian' },
                                { value: 'tpq', label: 'TPQ' },
                                { value: 'social', label: locale === 'id' ? 'Sosial' : 'Social' },
                                { value: 'community', label: locale === 'id' ? 'Komunitas' : 'Community' },
                                { value: 'ramadan', label: 'Ramadan' },
                            ],
                            match: (ev, val) => ev.category === val,
                        },
                        {
                            key: 'status',
                            label: locale === 'id' ? 'Semua Status' : 'All Statuses',
                            options: [
                                { value: 'published', label: 'Published' },
                                { value: 'draft', label: 'Draft' },
                            ],
                            match: (ev, val) => ev.status === val,
                        },
                    ]}
                    emptyTitle={t.table.emptyTitle}
                    emptyDescription={t.table.emptyDescription}
                    columns={[
                        {
                            key: 'title',
                            label: t.admin.cols.eventSpeaker,
                            sortable: true,
                            sortValue: (ev) => ev.title,
                            render: (ev) => (
                                <div className="flex items-center gap-3 min-w-[220px]">
                                    <img
                                        src={ev.cover_image || '/images/main.jpeg'}
                                        alt={ev.title}
                                        className="h-11 w-14 shrink-0 rounded-lg border border-grey-border object-cover"
                                    />
                                    <div className="min-w-0">
                                        <p className="font-semibold text-dark-green">{ev.title}</p>
                                        <p className="text-xs text-grey">
                                            {ev.speaker ? `Pemateri: ${ev.speaker}` : ev.location || 'Masjid Missi Islam'}
                                        </p>
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'category',
                            label: t.admin.cols.category,
                            sortable: true,
                            sortValue: (ev) => ev.category,
                            render: (ev) => (
                                <span className="text-xs font-medium capitalize text-dark-green/85">
                                    {ev.category}
                                </span>
                            ),
                        },
                        {
                            key: 'starts_at',
                            label: t.admin.cols.schedule,
                            sortable: true,
                            sortValue: (ev) => ev.starts_at,
                            render: (ev) => (
                                <span className="text-xs text-grey whitespace-nowrap">
                                    {formatDate(ev.starts_at, locale)}
                                </span>
                            ),
                        },
                        {
                            key: 'status',
                            label: t.admin.cols.status,
                            sortable: true,
                            sortValue: (ev) => ev.status,
                            render: (ev) => (
                                <Badge variant={ev.status === 'published' ? 'soft-green' : 'terracotta'}>
                                    {ev.status}
                                </Badge>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (ev) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openEdit(ev)}
                                        title={t.admin.actions.edit}
                                        aria-label={t.admin.actions.edit}
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="icon-sm"
                                        onClick={() => destroy(ev)}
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
                title={editing ? 'Edit Agenda' : 'Tambah Agenda Baru'}
            >
                <form onSubmit={submit} className="space-y-4">
                    <Input
                        label="Judul Agenda"
                        required
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        error={form.errors.title}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Kategori"
                            creatable
                            createLabel="Tambah kategori"
                            value={form.data.category}
                            onChange={(e) => form.setData('category', e.target.value)}
                        >
                            {Array.from(
                                new Set([
                                    'kajian',
                                    'worship',
                                    'education',
                                    'community',
                                    ...events.map((ev) => ev.category).filter(Boolean),
                                ]),
                            ).map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </option>
                            ))}
                        </Select>
                        <Select
                            label="Program Terkait (Opsional)"
                            value={form.data.program_id}
                            onChange={(e) => form.setData('program_id', e.target.value)}
                        >
                            <option value="">Tidak ada</option>
                            {programs.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.title}
                                </option>
                            ))}
                        </Select>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Pemateri"
                            value={form.data.speaker}
                            onChange={(e) => form.setData('speaker', e.target.value)}
                        />
                        <Input
                            label="Lokasi"
                            value={form.data.location}
                            onChange={(e) => form.setData('location', e.target.value)}
                        />
                    </div>
                    <Input
                        type="datetime-local"
                        label="Waktu Mulai"
                        required
                        value={form.data.starts_at}
                        onChange={(e) => form.setData('starts_at', e.target.value)}
                        error={form.errors.starts_at}
                    />
                    <Textarea
                        label="Deskripsi"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            type="number"
                            min={1}
                            label="Kuota Peserta (Opsional)"
                            placeholder="Kosongkan jika tidak terbatas"
                            value={form.data.quota}
                            onChange={(e) => form.setData('quota', e.target.value)}
                        />
                        <Input
                            type="datetime-local"
                            label="Batas Akhir Pendaftaran (Opsional)"
                            value={form.data.registration_deadline}
                            onChange={(e) => form.setData('registration_deadline', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Status Pendaftaran"
                            value={form.data.registration_status}
                            onChange={(e) =>
                                form.setData('registration_status', e.target.value as 'open' | 'closed' | 'info_only')
                            }
                        >
                            <option value="open">Open</option>
                            <option value="info_only">Terbuka Umum</option>
                            <option value="closed">Closed</option>
                        </Select>
                        <Select
                            label="Status Publikasi"
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value as 'draft' | 'published')}
                        >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                        </Select>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FileUpload
                            label="Foto Agenda / Kajian (JPG/PNG/WEBP maks 4MB)"
                            accept="image/jpeg,image/png,image/webp"
                            file={form.data.cover_image_file}
                            onChange={(file) => {
                                form.setData('cover_image_file', file);
                                if (file) form.setData('remove_cover_image', false);
                            }}
                            placeholder="Pilih foto agenda"
                        />
                        <div className="space-y-2">
                            <Input
                                label="Atau URL Foto (Opsional)"
                                placeholder="/images/main.jpeg atau https://..."
                                value={form.data.cover_image}
                                onChange={(e) => {
                                    form.setData('cover_image', e.target.value);
                                    if (e.target.value) form.setData('remove_cover_image', false);
                                }}
                            />
                            {editing?.cover_image && (
                                <Checkbox
                                    label="Kembalikan ke gambar default"
                                    checked={form.data.remove_cover_image}
                                    onChange={(checked) => form.setData('remove_cover_image', checked)}
                                />
                            )}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={form.processing}>
                            Simpan Agenda
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
