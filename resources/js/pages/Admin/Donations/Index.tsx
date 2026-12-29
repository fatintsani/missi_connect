import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Download,
    ExternalLink,
    Eye,
    HeartHandshake,
    Megaphone,
    Search,
    ShieldCheck,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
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
    const { locale } = useI18n();
    const [search, setSearch] = useState(filters.search || '');
    const [selected, setSelected] = useState<Donation | null>(null);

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

    const exportHref = `/admin/donations/export?${new URLSearchParams({
        ...(filters.campaign_id ? { campaign_id: filters.campaign_id } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.payment_method ? { payment_method: filters.payment_method } : {}),
        ...(filters.search ? { search: filters.search } : {}),
    }).toString()}`;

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
        <AdminLayout title="Donations & Verification">
            <Head title="Donations & Verification | MissiConnect Admin" />

            <div className="space-y-6">
                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-grey">
                        Verifikasi konfirmasi donasi dan kelola transparansi dana terkumpul.
                    </p>
                    <Button href="/admin/campaigns" variant="primary" size="sm">
                        <Megaphone className="h-4 w-4" />
                        <span>Kelola Kampanye & QRIS</span>
                    </Button>
                </div>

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

                {/* Filter & Export */}
                <Card className="p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilters({ search });
                                }}
                                className="relative flex-1"
                            >
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-grey" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari kode, donatur, email, atau referensi..."
                                    className="h-10 w-full rounded-xl border border-grey-border bg-white pl-9 pr-3 text-sm text-dark-green focus:border-dark-green focus:outline-none"
                                />
                            </form>

                            <select
                                value={filters.campaign_id}
                                onChange={(e) => applyFilters({ campaign_id: e.target.value })}
                                className="h-10 rounded-xl border border-grey-border bg-white px-3 text-sm text-dark-green focus:border-dark-green focus:outline-none"
                            >
                                <option value="">Semua Kampanye</option>
                                {campaigns.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={filters.status}
                                onChange={(e) => applyFilters({ status: e.target.value })}
                                className="h-10 rounded-xl border border-grey-border bg-white px-3 text-sm text-dark-green focus:border-dark-green focus:outline-none"
                            >
                                <option value="">Semua Status</option>
                                <option value="pending">Pending</option>
                                <option value="review">Review</option>
                                <option value="verified">Verified</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            {(filters.campaign_id ||
                                filters.status ||
                                filters.payment_method ||
                                filters.search) && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilters({
                                            campaign_id: '',
                                            status: '',
                                            payment_method: '',
                                            search: '',
                                        });
                                    }}
                                >
                                    Reset
                                </Button>
                            )}
                            <a
                                href={exportHref}
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-dark-green bg-dark-green px-3.5 text-xs font-semibold text-white transition-colors hover:bg-dark-green/90"
                            >
                                <Download className="h-3.5 w-3.5" />
                                <span>Export CSV</span>
                            </a>
                        </div>
                    </div>
                </Card>

                {/* List */}
                {donations.data.length === 0 ? (
                    <EmptyState
                        icon={HeartHandshake}
                        title="Belum ada data donasi"
                        description="Konfirmasi donasi dari halaman publik akan muncul di sini untuk diverifikasi."
                    />
                ) : (
                    <div className="space-y-3">
                        {donations.data.map((don) => (
                            <Card
                                key={don.id}
                                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-dark-green">
                                            {don.donation_code}
                                        </span>
                                        <Badge variant={statusBadgeVariant(don.status)}>
                                            {don.status}
                                        </Badge>
                                        <Badge variant="outline" className="uppercase">
                                            {don.payment_method.replace('_', ' ')}
                                        </Badge>
                                        {don.campaign && (
                                            <Badge variant="soft-green">{don.campaign.title}</Badge>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <h3 className="text-base font-bold text-dark-green">
                                            {don.donor_name}
                                            {don.is_anonymous ? ' (Anonim)' : ''}
                                        </h3>
                                        <span className="text-sm font-bold text-terracotta">
                                            {formatCurrencyIDR(don.amount)}
                                        </span>
                                    </div>
                                    <p className="text-xs text-grey">
                                        {don.donor_email || 'Tanpa email'}
                                        {don.donor_phone ? ` • ${don.donor_phone}` : ''}
                                        {don.payment_reference
                                            ? ` • Ref: ${don.payment_reference}`
                                            : ''}
                                        {` • ${formatDate(don.created_at, locale)}`}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    {don.status !== 'verified' && (
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => quickVerify(don)}
                                        >
                                            <ShieldCheck className="h-3.5 w-3.5" />
                                            <span>Verifikasi</span>
                                        </Button>
                                    )}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => openReview(don)}
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                        <span>Detail & Bukti</span>
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {donations.last_page > 1 && (
                    <div className="flex items-center justify-between pt-2 text-xs text-grey">
                        <span>
                            Halaman {donations.current_page} dari {donations.last_page} (
                            {donations.total} data)
                        </span>
                        <div className="flex gap-1.5">
                            {donations.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() => link.url && router.visit(link.url)}
                                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                                        link.active
                                            ? 'border-dark-green bg-dark-green text-white'
                                            : 'border-grey-border bg-white text-dark-green hover:bg-ivory disabled:opacity-40'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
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
        </AdminLayout>
    );
}
