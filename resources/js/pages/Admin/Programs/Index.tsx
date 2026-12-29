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
import type { Program } from '@/types';

interface ProgramsAdminProps {
    programs: Program[];
    categories: string[];
}

export default function ProgramsAdmin({ programs, categories }: ProgramsAdminProps) {
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Program | null>(null);

    const form = useForm<{
        title: string;
        category: string;
        summary: string;
        description: string;
        objectives: string;
        target_participants: string;
        location: string;
        schedule_text: string;
        registration_status: 'open' | 'closed' | 'upcoming';
        is_featured: boolean;
        status: 'draft' | 'published';
        cover_file: File | null;
    }>({
        title: '',
        category: categories[0] || 'Education',
        summary: '',
        description: '',
        objectives: '',
        target_participants: '',
        location: '',
        schedule_text: '',
        registration_status: 'open',
        is_featured: false,
        status: 'draft',
        cover_file: null,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (program: Program) => {
        setEditing(program);
        form.setData({
            title: program.title,
            category: program.category,
            summary: program.summary,
            description: program.description,
            objectives: program.objectives || '',
            target_participants: program.target_participants || '',
            location: program.location || '',
            schedule_text: program.schedule_text || '',
            registration_status: program.registration_status,
            is_featured: program.is_featured,
            status: program.status,
            cover_file: null,
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            router.post(
                `/admin/programs/${editing.id}`,
                {
                    _method: 'put',
                    ...form.data,
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => setModalOpen(false),
                },
            );
        } else {
            form.post('/admin/programs', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const deleteProgram = async (program: Program) => {
        const confirmed = await confirmDialog({
            title: locale === 'id' ? 'Hapus Program?' : 'Delete Program?',
            message:
                locale === 'id'
                    ? `Program "${program.title}" akan dihapus secara permanen.`
                    : `Program "${program.title}" will be permanently removed.`,
            confirmLabel: locale === 'id' ? 'Hapus' : 'Delete',
            cancelLabel: locale === 'id' ? 'Batal' : 'Cancel',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/programs/${program.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title={t.admin.programsTitle}>
            <Head title={`${t.admin.programsTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <p className="text-sm text-grey">{t.admin.programsDesc}</p>
                    <Button variant="primary" size="sm" onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        <span>{t.admin.addProgram}</span>
                    </Button>
                </div>

                <div className="grid gap-4">
                    {programs.map((program) => (
                        <Card key={program.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={program.status === 'published' ? 'soft-green' : 'terracotta'}>
                                        {program.status}
                                    </Badge>
                                    <Badge variant="outline">{program.category}</Badge>
                                    {program.is_featured && <Badge variant="dark-green">Featured</Badge>}
                                </div>
                                <h3 className="text-base font-bold text-dark-green">{program.title}</h3>
                                <p className="text-xs text-grey">{program.summary}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <Button variant="outline" size="sm" onClick={() => openEdit(program)}>
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Edit</span>
                                </Button>
                                <Button variant="danger" size="sm" onClick={() => deleteProgram(program)}>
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
                title={editing ? 'Edit Program' : 'Tambah Program Baru'}
                maxWidth="2xl"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            id="prog-title"
                            label="Nama Program"
                            required
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            error={form.errors.title}
                        />
                        <Select
                            id="prog-cat"
                            label="Kategori"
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
                    <Textarea
                        id="prog-summary"
                        label="Ringkasan Singkat"
                        required
                        value={form.data.summary}
                        onChange={(e) => form.setData('summary', e.target.value)}
                    />
                    <Textarea
                        id="prog-desc"
                        label="Deskripsi Lengkap"
                        required
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            id="prog-schedule"
                            label="Jadwal"
                            value={form.data.schedule_text}
                            onChange={(e) => form.setData('schedule_text', e.target.value)}
                        />
                        <Input
                            id="prog-location"
                            label="Lokasi"
                            value={form.data.location}
                            onChange={(e) => form.setData('location', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Select
                            id="prog-reg"
                            label="Pendaftaran"
                            value={form.data.registration_status}
                            onChange={(e) =>
                                form.setData('registration_status', e.target.value as 'open' | 'closed' | 'upcoming')
                            }
                        >
                            <option value="open">Open</option>
                            <option value="upcoming">Upcoming</option>
                            <option value="closed">Closed</option>
                        </Select>
                        <Select
                            id="prog-status"
                            label="Publikasi"
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value as 'draft' | 'published')}
                        >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                        </Select>
                        <label className="flex items-center gap-2 pt-6 text-sm font-medium text-dark-green cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.data.is_featured}
                                onChange={(e) => form.setData('is_featured', e.target.checked)}
                            />
                            <span>Program Unggulan</span>
                        </label>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-dark-green mb-1">
                            Gambar Sampul (Opsional, maks 2MB)
                        </label>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => form.setData('cover_file', e.target.files?.[0] || null)}
                            className="text-xs text-grey"
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={form.processing}>
                            Simpan Program
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
