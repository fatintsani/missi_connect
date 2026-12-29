import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Edit3, Megaphone, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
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
    const { locale } = useI18n();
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
        <AdminLayout title="Campaign Management">
            <Head title="Campaign Management | MissiConnect Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button href="/admin/donations" variant="outline" size="sm">
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali ke Verifikasi Donasi</span>
                    </Button>
                    <Button variant="primary" size="sm" onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        <span>Tambah Kampanye</span>
                    </Button>
                </div>

                <div className="grid gap-4">
                    {campaigns.map((camp) => (
                        <Card
                            key={camp.id}
                            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        variant={
                                            camp.status === 'active' ? 'soft-green' : 'outline'
                                        }
                                    >
                                        {camp.status}
                                    </Badge>
                                    <Badge variant="outline">{camp.category}</Badge>
                                    {camp.is_featured && <Badge variant="dark-green">Featured</Badge>}
                                </div>
                                <h3 className="text-base font-bold text-dark-green">{camp.title}</h3>
                                <p className="text-xs text-grey">
                                    Terkumpul Terverifikasi:{' '}
                                    <strong className="text-dark-green">
                                        {formatCurrencyIDR(camp.verified_amount)}
                                    </strong>{' '}
                                    / Target {formatCurrencyIDR(camp.target_amount)} •{' '}
                                    {camp.verified_donations_count ?? 0} donasi terverifikasi
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setUpdatesCampaignId(camp.id)}
                                >
                                    <Megaphone className="h-3.5 w-3.5" />
                                    <span>Kabar ({camp.updates?.length ?? 0})</span>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openEdit(camp)}
                                >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Edit</span>
                                </Button>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => destroyCampaign(camp)}
                                >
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
                        <label className="flex items-center gap-2 pt-7 text-sm font-medium text-dark-green cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.data.is_featured}
                                onChange={(e) => form.setData('is_featured', e.target.checked)}
                            />
                            <span>Kampanye Unggulan</span>
                        </label>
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
                    <div>
                        <label className="mb-1 block text-sm font-medium text-dark-green">
                            Gambar QRIS (Opsional, JPG/PNG/WEBP maks 2MB)
                        </label>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => form.setData('qris_file', e.target.files?.[0] || null)}
                            className="text-xs text-grey"
                        />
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
                                        <p className="mt-1 text-xs text-grey">{upd.content}</p>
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
