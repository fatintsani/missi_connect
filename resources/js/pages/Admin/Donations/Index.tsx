import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Download,
    ExternalLink,
    Eye,
    Megaphone,
    Printer,
    ShieldCheck,
    Upload,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { BulkImportModal } from '@/components/ui/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { Donation, DonationStatus, Paginated } from '@/types';

interface DonationsAdminProps {
    donations: Paginated<Donation>;
    campaigns: { id: number; title: string }[];
    filters: {
        campaign_id: string;
        status: string;
        payment_method: string;
        search: string;
    };
    stats: {
        verified_total: number;
        pending_count: number;
        review_count: number;
        verified_count: number;
        rejected_count: number;
    };
}

export default function DonationsAdmin({
    donations,
    campaigns,
    filters,
    stats,
}: DonationsAdminProps) {
    const { locale, t } = useI18n();
    const [search, setSearch] = useState(filters.search || '');
    const [selected, setSelected] = useState<Donation | null>(null);
    const [importModalOpen, setImportModalOpen] = useState(false);

    const verifyForm = useForm<{
        status: DonationStatus;
        notes: string;
        rejection_reason: string;
    }>({
        status: 'verified',
        notes: '',
        rejection_reason: '',
    });

    const applyFilters = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            '/admin/donations',
            {
                ...(merged.campaign_id ? { campaign_id: merged.campaign_id } : {}),
                ...(merged.status ? { status: merged.status } : {}),
                ...(merged.payment_method ? { payment_method: merged.payment_method } : {}),
                ...(merged.search ? { search: merged.search } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const exportQuery = new URLSearchParams({
        ...(filters.campaign_id ? { campaign_id: filters.campaign_id } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.payment_method ? { payment_method: filters.payment_method } : {}),
        ...(filters.search ? { search: filters.search } : {}),
    }).toString();
    const exportHref = `/admin/donations/export?${exportQuery}`;
    const letterHref = `/admin/donations/letter?${exportQuery}`;

    const openReview = (donation: Donation) => {
        setSelected(donation);
        verifyForm.setData({
            status: donation.status,
            notes: '',
            rejection_reason: donation.rejection_reason || '',
        });
    };

    const submitVerification = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        verifyForm.put(`/admin/donations/${selected.id}/verify`, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    const quickVerify = (donation: Donation) => {
        router.put(
            `/admin/donations/${donation.id}/verify`,
            {
                status: 'verified',
                notes: 'Verifikasi cepat oleh admin.',
            },
            { preserveScroll: true },
        );
    };

    const statusBadgeVariant = (status: DonationStatus) => {
        switch (status) {
            case 'verified':
                return 'soft-green' as const;
            case 'review':
                return 'dark-green' as const;
            case 'rejected':
                return 'terracotta' as const;
            default:
                return 'outline' as const;
        }
    };

    return (
        <AdminLayout title={t.admin.pagesMeta.donationsTitle}>
            <Head title={`${t.admin.pagesMeta.donationsTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.donationsTitle}
                    description={t.admin.pagesMeta.donationsDesc}
                    actions={
                        <Button
                            href="/admin/campaigns"
                            variant="info"
                            size="icon"
                            title={t.admin.actions.manageCampaigns}
                            aria-label={t.admin.actions.manageCampaigns}
                        >
                            <Megaphone className="h-4 w-4" />
                        </Button>
                    }
                />

                {/* Stats */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <Card className="p-4 lg:col-span-1">
                        <p className="text-xs font-medium text-grey">Dana Terverifikasi</p>
                        <p className="mt-1 text-lg font-bold text-dark-green">
                            {formatCurrencyIDR(stats.verified_total)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Pending</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.pending_count}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">In Review</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.review_count}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Verified</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.verified_count}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Rejected</p>
                        <p className="mt-1 text-2xl font-bold text-terracotta">
                            {stats.rejected_count}
                        </p>
                    </Card>
                </div>

                <AdminDataTable
                    data={donations.data}
                    getRowKey={(d) => d.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    initialSearch={search}
                    onSearchSubmit={(q) => {
                        setSearch(q);
                        applyFilters({ search: q });
                    }}
                    filters={[
                        {
                            key: 'campaign_id',
                            label: locale === 'id' ? 'Semua Kampanye' : 'All Campaigns',
                            value: filters.campaign_id,
                            options: campaigns.map((c) => ({ value: String(c.id), label: c.title })),
                            onChange: (val) => applyFilters({ campaign_id: val }),
                        },
                        {
                            key: 'status',
                            label: locale === 'id' ? 'Semua Status' : 'All Statuses',
                            value: filters.status,
                            options: [
                                { value: 'pending', label: 'Pending' },
                                { value: 'review', label: 'Review' },
                                { value: 'verified', label: 'Verified' },
                                { value: 'rejected', label: 'Rejected' },
                            ],
                            onChange: (val) => applyFilters({ status: val }),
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
                                href={exportHref}
                                external
                                variant="info"
                                size="icon-sm"
                                title={t.admin.actions.exportCsv}
                                aria-label={t.admin.actions.exportCsv}
                            >
                                <Download className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                href={letterHref}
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
                    serverPagination={{
                        currentPage: donations.current_page,
                        lastPage: donations.last_page,
                        total: donations.total,
                        links: donations.links,
                    }}
                    columns={[
                        {
                            key: 'date',
                            label: t.admin.cols.date,
                            sortable: true,
                            sortValue: (d) => d.created_at,
                            render: (d) => (
                                <span className="text-xs text-grey whitespace-nowrap">
                                    {formatDate(d.created_at, locale)}
                                </span>
                            ),
                        },
                        {
                            key: 'donor',
                            label: t.admin.cols.donorCampaign,
                            sortable: true,
                            sortValue: (d) => d.donor_name,
                            render: (d) => (
                                <div className="min-w-[180px]">
                                    <p className="font-semibold text-dark-green">
                                        {d.donor_name}
                                        {d.is_anonymous ? (locale === 'id' ? ' (Anonim)' : ' (Anonymous)') : ''}
                                    </p>
                                    <p className="truncate text-xs text-grey max-w-xs">
                                        {d.campaign?.title || (locale === 'id' ? 'Donasi Umum' : 'General Donation')}
                                    </p>
                                </div>
                            ),
                        },
                        {
                            key: 'amount',
                            label: t.admin.cols.amount,
                            sortable: true,
                            sortValue: (d) => d.amount,
                            render: (d) => (
                                <div>
                                    <p className="font-bold text-terracotta tabular-nums">
                                        {formatCurrencyIDR(d.amount)}
                                    </p>
                                    <p className="text-[11px] uppercase text-grey">
                                        {d.payment_method.replace('_', ' ')}
                                    </p>
                                </div>
                            ),
                        },
                        {
                            key: 'status',
                            label: t.admin.cols.status,
                            sortable: true,
                            sortValue: (d) => d.status,
                            render: (d) => (
                                <Badge variant={statusBadgeVariant(d.status)}>{d.status}</Badge>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (d) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    {d.status !== 'verified' && (
                                        <Button
                                            variant="success"
                                            size="icon-sm"
                                            onClick={() => quickVerify(d)}
                                            title={t.admin.actions.verify}
                                            aria-label={t.admin.actions.verify}
                                        >
                                            <ShieldCheck className="h-3.5 w-3.5" />
                                        </Button>
                                    )}
                                    <Button
                                        variant="info"
                                        size="icon-sm"
                                        onClick={() => openReview(d)}
                                        title={t.admin.actions.view}
                                        aria-label={t.admin.actions.view}
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            ),
                        },
                    ]}
                />
            </div>

            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={
                    selected ? `Verifikasi Donasi: ${selected.donation_code}` : 'Verifikasi Donasi'
                }
                maxWidth="2xl"
            >
                {selected && (
                    <div className="space-y-5">
                        <div className="grid gap-3 rounded-xl border border-grey-border bg-ivory/50 p-4 text-sm sm:grid-cols-2">
                            <div>
                                <p className="text-xs text-grey">Donatur</p>
                                <p className="font-semibold text-dark-green">
                                    {selected.donor_name}
                                    {selected.is_anonymous ? ' (Tampil Anonim)' : ''}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-grey">Nominal</p>
                                <p className="text-base font-bold text-dark-green">
                                    {formatCurrencyIDR(selected.amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-grey">Kampanye</p>
                                <p className="font-semibold text-dark-green">
                                    {selected.campaign?.title || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-grey">Bukti Pembayaran</p>
                                {selected.evidence_path ? (
                                    <a
                                        href={`/admin/donations/${selected.id}/evidence`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
                                    >
                                        <span>Buka File Bukti (Privat)</span>
                                        <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                ) : (
                                    <p className="text-xs text-grey">Tidak ada lampiran</p>
                                )}
                            </div>
                        </div>

                        {selected.verifications && selected.verifications.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                    Riwayat Verifikasi
                                </p>
                                <div className="max-h-36 space-y-1.5 overflow-y-auto">
                                    {selected.verifications.map((v) => (
                                        <div
                                            key={v.id}
                                            className="flex items-center justify-between rounded-lg border border-grey-border px-3 py-2 text-xs"
                                        >
                                            <span>
                                                <strong>{v.from_status}</strong> →{' '}
                                                <strong>{v.to_status}</strong>
                                                {v.notes ? ` — ${v.notes}` : ''}
                                            </span>
                                            <span className="text-grey">
                                                {formatDate(v.created_at, locale)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <form
                            onSubmit={submitVerification}
                            className="space-y-4 border-t border-grey-border pt-4"
                        >
                            <Select
                                label="Status Verifikasi"
                                value={verifyForm.data.status}
                                onChange={(e) =>
                                    verifyForm.setData('status', e.target.value as DonationStatus)
                                }
                            >
                                <option value="pending">Pending</option>
                                <option value="review">In Review (Sedang Dicek)</option>
                                <option value="verified">Verified (Sah & Hitung ke Total)</option>
                                <option value="rejected">Rejected (Ditolak)</option>
                            </Select>

                            {verifyForm.data.status === 'rejected' && (
                                <Textarea
                                    label="Alasan Penolakan (Wajib)"
                                    required
                                    rows={2}
                                    value={verifyForm.data.rejection_reason}
                                    onChange={(e) =>
                                        verifyForm.setData('rejection_reason', e.target.value)
                                    }
                                    error={verifyForm.errors.rejection_reason}
                                />
                            )}

                            <Textarea
                                label="Catatan Verifikator (Opsional)"
                                rows={2}
                                value={verifyForm.data.notes}
                                onChange={(e) => verifyForm.setData('notes', e.target.value)}
                            />

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setSelected(null)}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={verifyForm.processing}
                                >
                                    <CheckCircle2 className="h-4 w-4" />
                                    <span>Simpan Status</span>
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
            </Modal>

            <BulkImportModal
                open={importModalOpen}
                onClose={() => setImportModalOpen(false)}
                title="Import Data Donasi"
                description="Unggah file CSV untuk mencatat banyak data donasi sekaligus."
                importUrl="/admin/donations/import"
                templateUrl="/admin/donations/template"
                columnsHint={[
                    'campaign_slug',
                    'donor_name',
                    'donor_email',
                    'donor_phone',
                    'is_anonymous',
                    'amount',
                    'payment_method',
                    'payment_reference',
                    'status',
                    'notes',
                ]}
            />
        </AdminLayout>
    );
}
