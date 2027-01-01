import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Edit3, Megaphone, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Checkbox, FileUpload, Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { Campaign, CampaignUpdate } from '@/types';

interface CampaignWithMeta extends Campaign {
    updates?: CampaignUpdate[];
    donations_count?: number;
    verified_donations_count?: number;
}

interface CampaignsAdminProps {
    campaigns: CampaignWithMeta[];
    categories: string[];
}

export default function CampaignsAdmin({ campaigns, categories }: CampaignsAdminProps) {
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CampaignWithMeta | null>(null);
    const [updatesCampaignId, setUpdatesCampaignId] = useState<number | null>(null);

    const updatesCampaign = campaigns.find((c) => c.id === updatesCampaignId) ?? null;

    const form = useForm<{
        title: string;
        category: string;
        summary: string;
        description: string;
        target_amount: string;
        status: 'active' | 'completed' | 'draft';
        is_featured: boolean;
        bank_name: string;
        account_number: string;
        account_name: string;
        cover_image: string;
        cover_image_file: File | null;
        remove_cover_image: boolean;
        qris_file: File | null;
    }>({
        title: '',
        category: categories[0] || 'Wakaf Jariyah',
        summary: '',
        description: '',
        target_amount: '10000000',
        status: 'active',
        is_featured: false,
        bank_name: 'Bank Syariah Indonesia (BSI)',
        account_number: '',
        account_name: 'Yayasan Masjid Missi Islam Majalengka',
        cover_image: '',
        cover_image_file: null,
        remove_cover_image: false,
        qris_file: null,
    });

    const updateForm = useForm({
        title: '',
        content: '',
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (campaign: CampaignWithMeta) => {
        setEditing(campaign);
        form.setData({
            title: campaign.title,
            category: campaign.category,
            summary: campaign.summary,
            description: campaign.description,
            target_amount: String(campaign.target_amount),
            status: campaign.status,
            is_featured: campaign.is_featured,
            bank_name: campaign.bank_info?.bank_name || 'Bank Syariah Indonesia (BSI)',
            account_number: campaign.bank_info?.account_number || '',
            account_name:
                campaign.bank_info?.account_name || 'Yayasan Masjid Missi Islam Majalengka',
            cover_image: campaign.cover_image || '',
            cover_image_file: null,
            remove_cover_image: false,
            qris_file: null,
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            router.post(
                `/admin/campaigns/${editing.id}`,
                { _method: 'put', ...form.data },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => setModalOpen(false),
                },
            );
        } else {
            form.post('/admin/campaigns', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const destroyCampaign = async (campaign: CampaignWithMeta) => {
        const confirmed = await confirmDialog({
            title: 'Hapus Kampanye?',
            message: `Kampanye "${campaign.title}" akan dihapus.`,
            confirmLabel: 'Hapus',
            cancelLabel: 'Batal',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/campaigns/${campaign.id}`, { preserveScroll: true });
    };

    const submitUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!updatesCampaign) return;
        updateForm.post(`/admin/campaigns/${updatesCampaign.id}/updates`, {
            preserveScroll: true,
            onSuccess: () => updateForm.reset(),
        });
    };

    return (
        <AdminLayout title={t.admin.pagesMeta.campaignsTitle}>
            <Head title={`${t.admin.pagesMeta.campaignsTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.campaignsTitle}
                    description={t.admin.pagesMeta.campaignsDesc}
                    actions={
                        <>
                            <Button
                                href="/admin/donations"
                                variant="outline"
                                size="icon"
                                title={t.admin.actions.back}
                                aria-label={t.admin.actions.back}
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="primary"
                                size="icon"
                                onClick={openCreate}
                                title={t.admin.actions.add}
                                aria-label={t.admin.actions.add}
                            >
                                <Plus className="h-4 w-4" />
                            </Button>
                        </>
                    }
                />

                <AdminDataTable
                    data={campaigns}
                    getRowKey={(c) => c.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    searchValue={(c) => `${c.title} ${c.category}`}
                    filters={[
                        {
                            key: 'category',
                            label: locale === 'id' ? 'Semua Kategori' : 'All Categories',
                            options: categories.map((c) => ({ value: c, label: c })),
                            match: (c, val) => c.category === val,
                        },
                        {
                            key: 'status',
                            label: locale === 'id' ? 'Semua Status' : 'All Statuses',
                            options: [
                                { value: 'active', label: 'Active' },
                                { value: 'draft', label: 'Draft' },
                                { value: 'completed', label: 'Completed' },
                            ],
                            match: (c, val) => c.status === val,
                        },
                    ]}
                    emptyTitle={t.table.emptyTitle}
                    emptyDescription={t.table.emptyDescription}
                    columns={[
                        {
                            key: 'title',
                            label: t.admin.cols.campaign,
                            sortable: true,
                            sortValue: (c) => c.title,
                            render: (c) => (
                                <div className="flex items-center gap-3 min-w-[230px]">
                                    <img
                                        src={c.cover_image || c.qris_image || '/images/main.jpeg'}
                                        alt={c.title}
                                        className="h-11 w-14 shrink-0 rounded-lg border border-grey-border bg-ivory/40 object-cover"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-dark-green">
                                            {c.title}
                                        </p>
                                        <p className="text-xs text-grey">{c.category}</p>
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'progress',
                            label: t.admin.cols.progress,
                            sortable: true,
                            sortValue: (c) => c.verified_amount,
                            render: (c) => {
                                const pct =
                                    c.target_amount > 0
                                        ? Math.min(
                                              100,
                                              Math.round((c.verified_amount / c.target_amount) * 100),
                                          )
                                        : 0;
                                return (
                                    <div className="min-w-[160px] space-y-1">
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="font-semibold text-dark-green">
                                                {formatCurrencyIDR(c.verified_amount)}
                                            </span>
                                            <span className="text-grey">{pct}%</span>
                                        </div>
                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory-dark">
                                            <div
                                                className="h-full rounded-full bg-dark-green"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <p className="text-[11px] text-grey">
                                            Target {formatCurrencyIDR(c.target_amount)}
                                        </p>
                                    </div>
                                );
                            },
                        },
                        {
                            key: 'status',
                            label: t.admin.cols.status,
                            sortable: true,
                            sortValue: (c) => c.status,
                            render: (c) => (
                                <Badge variant={c.status === 'active' ? 'soft-green' : 'outline'}>
                                    {c.status}
                                </Badge>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (c) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    <Button
                                        variant="info"
                                        size="icon-sm"
                                        onClick={() => setUpdatesCampaignId(c.id)}
                                        title={`${t.admin.actions.updates} (${c.updates?.length ?? 0})`}
                                        aria-label={`${t.admin.actions.updates} (${c.updates?.length ?? 0})`}
                                    >
                                        <Megaphone className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openEdit(c)}
                                        title={t.admin.actions.edit}
                                        aria-label={t.admin.actions.edit}
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="icon-sm"
                                        onClick={() => destroyCampaign(c)}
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
                title={editing ? 'Edit Kampanye Donasi' : 'Tambah Kampanye Baru'}
                maxWidth="2xl"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Judul Kampanye"
                            required
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            error={form.errors.title}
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
                    <Textarea
                        label="Ringkasan Singkat"
                        required
                        rows={2}
                        value={form.data.summary}
                        onChange={(e) => form.setData('summary', e.target.value)}
                    />
                    <Textarea
                        label="Deskripsi Lengkap"
                        required
                        rows={3}
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Input
                            type="number"
                            min={10000}
                            label="Target Dana (IDR)"
                            required
                            value={form.data.target_amount}
                            onChange={(e) => form.setData('target_amount', e.target.value)}
                        />
                        <Select
                            label="Status"
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData(
                                    'status',
                                    e.target.value as 'active' | 'completed' | 'draft',
                                )
                            }
                        >
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="draft">Draft</option>
                        </Select>
                        <div className="pt-7">
                            <Checkbox
                                label="Kampanye Unggulan"
                                checked={form.data.is_featured}
                                onChange={(checked) => form.setData('is_featured', checked)}
                            />
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Input
                            label="Nama Bank"
                            value={form.data.bank_name}
                            onChange={(e) => form.setData('bank_name', e.target.value)}
                        />
                        <Input
                            label="No. Rekening"
                            value={form.data.account_number}
                            onChange={(e) => form.setData('account_number', e.target.value)}
                        />
                        <Input
                            label="Atas Nama"
                            value={form.data.account_name}
                            onChange={(e) => form.setData('account_name', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FileUpload
                            label="Foto Sampul Kampanye (JPG/PNG/WEBP maks 4MB)"
                            accept="image/jpeg,image/png,image/webp"
                            file={form.data.cover_image_file}
                            onChange={(file) => {
                                form.setData('cover_image_file', file);
                                if (file) form.setData('remove_cover_image', false);
                            }}
                            placeholder="Pilih gambar kampanye"
                        />
                        <FileUpload
                            label="Gambar QRIS (Opsional, JPG/PNG/WEBP maks 2MB)"
                            accept="image/jpeg,image/png,image/webp"
                            file={form.data.qris_file}
                            onChange={(file) => form.setData('qris_file', file)}
                            placeholder="Pilih gambar QRIS"
                        />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                        <Input
                            label="Atau URL Gambar Kampanye (Opsional)"
                            placeholder="/images/main.jpeg atau https://..."
                            value={form.data.cover_image}
                            onChange={(e) => {
                                form.setData('cover_image', e.target.value);
                                if (e.target.value) form.setData('remove_cover_image', false);
                            }}
                        />
                        {editing?.cover_image && (
                            <div className="pb-2">
                                <Checkbox
                                    label="Hapus gambar sampul saat ini"
                                    checked={form.data.remove_cover_image}
                                    onChange={(checked) => form.setData('remove_cover_image', checked)}
                                />
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={form.processing}>
                            Simpan Kampanye
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                open={Boolean(updatesCampaign)}
                onClose={() => setUpdatesCampaignId(null)}
                title={
                    updatesCampaign
                        ? `Kabar Penyaluran: ${updatesCampaign.title}`
                        : 'Kabar Penyaluran'
                }
                maxWidth="2xl"
            >
                {updatesCampaign && (
                    <div className="space-y-5">
                        <div className="space-y-2">
                            {(updatesCampaign.updates || []).map((upd) => (
                                <div
                                    key={upd.id}
                                    className="flex items-start justify-between gap-3 rounded-xl border border-grey-border bg-ivory/40 p-3.5"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-dark-green">
                                            {upd.title}
                                        </p>
                                        <RichTextContent
                                            html={upd.content}
                                            className="mt-1 text-xs text-grey"
                                        />
                                        {upd.published_at && (
                                            <p className="mt-1 text-[11px] text-grey">
                                                {formatDate(upd.published_at, locale)}
                                            </p>
                                        )}
                                    </div>
                                    <Button
                                        type="button"
                                        variant="danger"
                                        size="sm"
                                        onClick={() =>
                                            router.delete(`/admin/campaign-updates/${upd.id}`, {
                                                preserveScroll: true,
                                            })
                                        }
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <form
                            onSubmit={submitUpdate}
                            className="space-y-3 border-t border-grey-border pt-4"
                        >
                            <p className="text-sm font-bold text-dark-green">
                                Publikasikan Kabar Terbaru
                            </p>
                            <Input
                                label="Judul Kabar"
                                required
                                value={updateForm.data.title}
                                onChange={(e) => updateForm.setData('title', e.target.value)}
                            />
                            <Textarea
                                label="Isi Laporan Penyaluran"
                                required
                                rows={3}
                                value={updateForm.data.content}
                                onChange={(e) => updateForm.setData('content', e.target.value)}
                            />
                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={updateForm.processing}
                                >
                                    Publikasikan Kabar
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}
