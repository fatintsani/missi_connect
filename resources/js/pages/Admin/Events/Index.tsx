import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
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

    const form = useForm({
        program_id: '',
        title: '',
        category: 'kajian',
        description: '',
        speaker: '',
        location: 'Masjid Missi Islam Majalengka',
        starts_at: '',
        registration_status: 'open' as 'open' | 'closed' | 'info_only',
        quota: '',
        registration_deadline: '',
        is_featured: true,
        status: 'published' as 'draft' | 'published',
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
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/events/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/admin/events', {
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
                <div className="flex items-center justify-between">
                    <p className="text-sm text-grey">{t.admin.eventsDesc}</p>
                    <Button variant="primary" size="sm" onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        <span>{t.admin.addEvent}</span>
                    </Button>
                </div>

                <div className="grid gap-4">
                    {events.map((ev) => (
                        <Card key={ev.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={ev.status === 'published' ? 'soft-green' : 'terracotta'}>
                                        {ev.status}
                                    </Badge>
                                    <Badge variant="outline" className="capitalize">
                                        {ev.category}
                                    </Badge>
                                    <span className="text-xs text-grey">{formatDate(ev.starts_at, locale)}</span>
                                </div>
                                <h3 className="text-base font-bold text-dark-green">{ev.title}</h3>
                                {ev.speaker && <p className="text-xs text-grey">Pemateri: {ev.speaker}</p>}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <Button variant="outline" size="sm" onClick={() => openEdit(ev)}>
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Edit</span>
                                </Button>
                                <Button variant="danger" size="sm" onClick={() => destroy(ev)}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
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
