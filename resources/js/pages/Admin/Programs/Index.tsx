import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ClipboardList, Edit3, ListChecks, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Checkbox, FileUpload, Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { stripHtmlToText } from '@/components/ui/RichTextContent';
import { useI18n } from '@/i18n';
import type { FormField, FormFieldType, Program } from '@/types';

interface ProgramWithMeta extends Program {
    form_fields?: FormField[];
    form_fields_count?: number;
    registrations_count?: number;
}

interface ProgramsAdminProps {
    programs: ProgramWithMeta[];
    categories: string[];
}

export default function ProgramsAdmin({ programs, categories }: ProgramsAdminProps) {
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<ProgramWithMeta | null>(null);
    const [builderProgramId, setBuilderProgramId] = useState<number | null>(null);
    const [editingField, setEditingField] = useState<FormField | null>(null);

    const builderProgram = programs.find((p) => p.id === builderProgramId) ?? null;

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
        quota: string;
        registration_deadline: string;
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
        quota: '',
        registration_deadline: '',
        is_featured: false,
        status: 'draft',
        cover_file: null,
    });

    const fieldForm = useForm<{
        label: string;
        type: FormFieldType;
        placeholder: string;
        help_text: string;
        options_text: string;
        is_required: boolean;
        sort_order: number;
        is_active: boolean;
    }>({
        label: '',
        type: 'text',
        placeholder: '',
        help_text: '',
        options_text: '',
        is_required: false,
        sort_order: 1,
        is_active: true,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (program: ProgramWithMeta) => {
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
            quota: program.quota ? String(program.quota) : '',
            registration_deadline: program.registration_deadline
                ? program.registration_deadline.slice(0, 16)
                : '',
            is_featured: program.is_featured,
            status: program.status,
            cover_file: null,
        });
        setModalOpen(true);
    };

    const openFieldBuilder = (program: ProgramWithMeta) => {
        setBuilderProgramId(program.id);
        setEditingField(null);
        fieldForm.setData({
            label: '',
            type: 'text',
            placeholder: '',
            help_text: '',
            options_text: '',
            is_required: false,
            sort_order: (program.form_fields?.length ?? 0) + 1,
            is_active: true,
        });
    };

    const startEditField = (field: FormField) => {
        setEditingField(field);
        fieldForm.setData({
            label: field.label,
            type: field.type,
            placeholder: field.placeholder || '',
            help_text: field.help_text || '',
            options_text: (field.options || []).join(', '),
            is_required: field.is_required,
            sort_order: field.sort_order,
            is_active: field.is_active,
        });
    };

    const submitField = (e: React.FormEvent) => {
        e.preventDefault();
        if (!builderProgram) return;
        if (editingField) {
            fieldForm.put(`/admin/form-fields/${editingField.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingField(null);
                    fieldForm.reset();
                },
            });
        } else {
            fieldForm.post(`/admin/programs/${builderProgram.id}/fields`, {
                preserveScroll: true,
                onSuccess: () => fieldForm.reset(),
            });
        }
    };

    const deleteField = async (field: FormField) => {
        const confirmed = await confirmDialog({
            title: locale === 'id' ? 'Hapus Kolom Formulir?' : 'Delete Form Field?',
            message:
                locale === 'id'
                    ? `Kolom "${field.label}" akan dihapus dari formulir program.`
                    : `Field "${field.label}" will be removed from the form.`,
            confirmLabel: locale === 'id' ? 'Hapus' : 'Delete',
            cancelLabel: locale === 'id' ? 'Batal' : 'Cancel',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/form-fields/${field.id}`, { preserveScroll: true });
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
                <AdminPageHeader
                    title={t.admin.pagesMeta.programsTitle}
                    description={t.admin.pagesMeta.programsDesc}
                    actions={
                        <Button
                            variant="primary"
                            size="icon"
                            onClick={openCreate}
                            title={t.admin.addProgram}
                            aria-label={t.admin.addProgram}
                        >
                            <Plus className="h-4 w-4" />
                        </Button>
                    }
                />

                <AdminDataTable
                    data={programs}
                    getRowKey={(p) => p.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    searchValue={(p) => `${p.title} ${p.summary} ${p.category}`}
                    filters={[
                        {
                            key: 'category',
                            label: locale === 'id' ? 'Semua Kategori' : 'All Categories',
                            options: categories.map((c) => ({ value: c, label: c })),
                            match: (p, val) => p.category === val,
                        },
                        {
                            key: 'status',
                            label: locale === 'id' ? 'Semua Status' : 'All Statuses',
                            options: [
                                { value: 'published', label: 'Published' },
                                { value: 'draft', label: 'Draft' },
                            ],
                            match: (p, val) => p.status === val,
                        },
                    ]}
                    emptyTitle={t.table.emptyTitle}
                    emptyDescription={t.table.emptyDescription}
                    columns={[
                        {
                            key: 'title',
                            label: t.admin.cols.program,
                            sortable: true,
                            sortValue: (p) => p.title,
                            render: (p) => (
                                <div className="flex items-center gap-3 min-w-[240px]">
                                    <img
                                        src={p.cover_image || '/images/main.jpeg'}
                                        alt={p.title}
                                        className="h-11 w-14 shrink-0 rounded-lg border border-grey-border object-cover"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-dark-green">
                                            {p.title}
                                        </p>
                                        <p className="truncate text-xs text-grey max-w-xs">
                                            {stripHtmlToText(p.summary)}
                                        </p>
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'category',
                            label: t.admin.cols.category,
                            sortable: true,
                            sortValue: (p) => p.category,
                            render: (p) => (
                                <span className="text-xs font-medium text-dark-green/85">
                                    {p.category}
                                </span>
                            ),
                        },
                        {
                            key: 'quota',
                            label: t.admin.cols.quota,
                            sortable: true,
                            sortValue: (p) => p.registrations_count ?? 0,
                            render: (p) => (
                                <span className="text-xs font-medium text-grey tabular-nums">
                                    {p.registrations_count ?? 0}
                                    {p.quota ? ` / ${p.quota}` : ''}
                                </span>
                            ),
                        },
                        {
                            key: 'status',
                            label: t.admin.cols.status,
                            sortable: true,
                            sortValue: (p) => p.status,
                            render: (p) => (
                                <Badge variant={p.status === 'published' ? 'soft-green' : 'terracotta'}>
                                    {p.status}
                                </Badge>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (p) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    <Button
                                        variant="secondary"
                                        size="icon-sm"
                                        onClick={() => openFieldBuilder(p)}
                                        title={`${t.admin.actions.formFields} (${p.form_fields_count ?? 0})`}
                                        aria-label={`${t.admin.actions.formFields} (${p.form_fields_count ?? 0})`}
                                    >
                                        <ListChecks className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        href={`/admin/registrations?program_id=${p.id}`}
                                        variant="info"
                                        size="icon-sm"
                                        title={`${t.admin.actions.participants} (${p.registrations_count ?? 0})`}
                                        aria-label={`${t.admin.actions.participants} (${p.registrations_count ?? 0})`}
                                    >
                                        <ClipboardList className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openEdit(p)}
                                        title={t.admin.actions.edit}
                                        aria-label={t.admin.actions.edit}
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="icon-sm"
                                        onClick={() => deleteProgram(p)}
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
                        <div className="pt-6">
                            <Checkbox
                                label="Program Unggulan"
                                checked={form.data.is_featured}
                                onChange={(checked) => form.setData('is_featured', checked)}
                            />
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            id="prog-quota"
                            type="number"
                            min={1}
                            label="Kuota Peserta (Opsional)"
                            placeholder="Kosongkan jika tidak terbatas"
                            value={form.data.quota}
                            onChange={(e) => form.setData('quota', e.target.value)}
                            error={form.errors.quota}
                        />
                        <Input
                            id="prog-deadline"
                            type="datetime-local"
                            label="Batas Akhir Pendaftaran (Opsional)"
                            value={form.data.registration_deadline}
                            onChange={(e) => form.setData('registration_deadline', e.target.value)}
                            error={form.errors.registration_deadline}
                        />
                    </div>
                    <FileUpload
                        label="Gambar Sampul (Opsional, maks 2MB)"
                        accept="image/jpeg,image/png,image/webp"
                        file={form.data.cover_file}
                        onChange={(file) => form.setData('cover_file', file)}
                        placeholder="Pilih gambar sampul"
                    />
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

            <Modal
                open={Boolean(builderProgram)}
                onClose={() => setBuilderProgramId(null)}
                title={
                    builderProgram
                        ? `Formulir Pendaftaran: ${builderProgram.title}`
                        : 'Formulir Pendaftaran'
                }
                maxWidth="2xl"
            >
                {builderProgram && (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                Kolom Tambahan Aktif ({builderProgram.form_fields?.length ?? 0})
                            </p>
                            {(!builderProgram.form_fields ||
                                builderProgram.form_fields.length === 0) && (
                                <p className="rounded-xl border border-dashed border-grey-border p-4 text-xs text-grey">
                                    Belum ada kolom kustom. Secara bawaan formulir sudah memiliki Nama, Email, No. Telepon, dan Catatan.
                                </p>
                            )}
                            <div className="space-y-2">
                                {(builderProgram.form_fields || []).map((field) => (
                                    <div
                                        key={field.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-grey-border bg-ivory/40 px-4 py-3"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold text-dark-green">
                                                    {field.label}
                                                </span>
                                                <Badge variant="outline">{field.type}</Badge>
                                                {field.is_required && (
                                                    <Badge variant="terracotta">Wajib</Badge>
                                                )}
                                                {!field.is_active && (
                                                    <Badge variant="outline">Nonaktif</Badge>
                                                )}
                                            </div>
                                            {field.options && field.options.length > 0 && (
                                                <p className="mt-1 truncate text-xs text-grey">
                                                    Opsi: {field.options.join(', ')}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => startEditField(field)}
                                            >
                                                <Edit3 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="danger"
                                                size="sm"
                                                onClick={() => deleteField(field)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <form
                            onSubmit={submitField}
                            className="space-y-4 border-t border-grey-border pt-4"
                        >
                            <p className="text-sm font-bold text-dark-green">
                                {editingField ? 'Edit Kolom Formulir' : 'Tambah Kolom Baru'}
                            </p>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="Label Pertanyaan"
                                    required
                                    placeholder="Contoh: Asal Domisili"
                                    value={fieldForm.data.label}
                                    onChange={(e) => fieldForm.setData('label', e.target.value)}
                                    error={fieldForm.errors.label}
                                />
                                <Select
                                    label="Tipe Input"
                                    value={fieldForm.data.type}
                                    onChange={(e) =>
                                        fieldForm.setData('type', e.target.value as FormFieldType)
                                    }
                                >
                                    <option value="text">Teks Singkat</option>
                                    <option value="textarea">Teks Panjang</option>
                                    <option value="number">Angka</option>
                                    <option value="email">Email</option>
                                    <option value="phone">Telepon</option>
                                    <option value="date">Tanggal</option>
                                    <option value="select">Pilihan Dropdown (Select)</option>
                                    <option value="radio">Pilihan Radio</option>
                                    <option value="checkbox">Centang (Checkbox)</option>
                                </Select>
                            </div>
                            {(fieldForm.data.type === 'select' ||
                                fieldForm.data.type === 'radio') && (
                                <Input
                                    label="Daftar Pilihan (pisahkan dengan koma)"
                                    placeholder="Pilihan 1, Pilihan 2, Pilihan 3"
                                    value={fieldForm.data.options_text}
                                    onChange={(e) =>
                                        fieldForm.setData('options_text', e.target.value)
                                    }
                                />
                            )}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="Placeholder (Opsional)"
                                    value={fieldForm.data.placeholder}
                                    onChange={(e) =>
                                        fieldForm.setData('placeholder', e.target.value)
                                    }
                                />
                                <Input
                                    type="number"
                                    label="Urutan"
                                    value={String(fieldForm.data.sort_order)}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'sort_order',
                                            Number(e.target.value) || 0,
                                        )
                                    }
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-6">
                                <Checkbox
                                    label="Wajib diisi"
                                    checked={fieldForm.data.is_required}
                                    onChange={(checked) =>
                                        fieldForm.setData('is_required', checked)
                                    }
                                />
                                <Checkbox
                                    label="Aktif ditampilkan"
                                    checked={fieldForm.data.is_active}
                                    onChange={(checked) =>
                                        fieldForm.setData('is_active', checked)
                                    }
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                {editingField && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setEditingField(null);
                                            fieldForm.reset();
                                        }}
                                    >
                                        Batal Edit
                                    </Button>
                                )}
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={fieldForm.processing}
                                >
                                    {editingField ? 'Simpan Perubahan' : 'Tambah Kolom'}
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}
