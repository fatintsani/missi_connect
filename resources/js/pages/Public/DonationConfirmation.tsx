import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Check, CheckCircle2, Copy, Printer, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { DonationStatus } from '@/types';

interface DonationConfirmationProps {
    donation: {
        id: number;
        donation_code: string;
        display_name: string;
        is_anonymous: boolean;
        amount: number;
        payment_method: string;
        payment_reference: string | null;
        has_evidence: boolean;
        notes: string | null;
        status: DonationStatus;
        verified_at: string | null;
        rejection_reason: string | null;
        created_at: string;
        campaign?: {
            id: number;
            title: string;
            slug: string;
            category: string;
        } | null;
        verifications: {
            id: number;
            from_status: string;
            to_status: string;
            notes: string | null;
            created_at: string;
        }[];
    };
}

export default function DonationConfirmation({ donation }: DonationConfirmationProps) {
    const { locale } = useI18n();
    const isId = locale === 'id';
    const [copied, setCopied] = useState(false);

    const statusBadge = () => {
        switch (donation.status) {
            case 'verified':
                return { variant: 'soft-green' as const, label: isId ? 'Terverifikasi' : 'Verified' };
            case 'review':
                return { variant: 'dark-green' as const, label: isId ? 'Sedang Ditinjau' : 'In Review' };
            case 'rejected':
                return { variant: 'terracotta' as const, label: isId ? 'Ditolak' : 'Rejected' };
            default:
                return { variant: 'outline' as const, label: isId ? 'Menunggu Verifikasi' : 'Pending' };
        }
    };

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(donation.donation_code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard may be unavailable
        }
    };

    const badge = statusBadge();

    return (
        <PublicLayout>
            <Head
                title={`${isId ? 'Status Donasi' : 'Donation Status'} - ${donation.donation_code}`}
            />

            <section className="py-10 lg:py-16">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <Reveal>
                        <div className="rounded-2xl border border-grey-border bg-white p-6 sm:p-10">
                            <div className="flex flex-col items-start justify-between gap-4 border-b border-grey-border pb-6 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-soft-green/35 text-dark-green">
                                        {donation.status === 'verified' ? (
                                            <ShieldCheck className="h-6 w-6" />
                                        ) : (
                                            <CheckCircle2 className="h-6 w-6" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                            {isId
                                                ? 'Pelacakan & Bukti Donasi'
                                                : 'Donation Tracking & Receipt'}
                                        </p>
                                        <h1 className="text-xl font-bold text-dark-green sm:text-2xl">
                                            {donation.campaign?.title || 'Donasi Masjid Missi Islam'}
                                        </h1>
                                    </div>
                                </div>
                                <Badge variant={badge.variant}>{badge.label}</Badge>
                            </div>

                            <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-grey-border bg-ivory/65 p-5 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-xs font-medium text-grey">
                                        {isId ? 'Kode Donasi' : 'Donation Code'}
                                    </p>
                                    <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-dark-green">
                                        {donation.donation_code}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 print:hidden">
                                    <Button variant="outline" size="sm" onClick={copyCode}>
                                        {copied ? (
                                            <Check className="h-3.5 w-3.5" />
                                        ) : (
                                            <Copy className="h-3.5 w-3.5" />
                                        )}
                                        <span>
                                            {copied
                                                ? isId
                                                    ? 'Tersalin'
                                                    : 'Copied'
                                                : isId
                                                  ? 'Salin Kode'
                                                  : 'Copy Code'}
                                        </span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => window.print()}
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>{isId ? 'Cetak' : 'Print'}</span>
                                    </Button>
                                </div>
                            </div>

                            {donation.status === 'rejected' && donation.rejection_reason && (
                                <div className="mt-5 rounded-xl border border-terracotta/30 bg-terracotta/10 p-4 text-sm text-dark-green">
                                    <p className="font-semibold">
                                        {isId ? 'Alasan Penolakan:' : 'Rejection Reason:'}
                                    </p>
                                    <p className="mt-1 text-xs text-grey">
                                        {donation.rejection_reason}
                                    </p>
                                </div>
                            )}

                            <dl className="mt-6 grid gap-4 border-t border-grey-border pt-6 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-xs text-grey">
                                        {isId ? 'Nama Donatur' : 'Donor Name'}
                                    </dt>
                                    <dd className="font-semibold text-dark-green">
                                        {donation.display_name}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-grey">
                                        {isId ? 'Nominal' : 'Amount'}
                                    </dt>
                                    <dd className="text-lg font-bold text-dark-green">
                                        {formatCurrencyIDR(donation.amount)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-grey">
                                        {isId ? 'Metode Pembayaran' : 'Payment Method'}
                                    </dt>
                                    <dd className="font-medium uppercase text-dark-green">
                                        {donation.payment_method.replace('_', ' ')}
                                        {donation.payment_reference
                                            ? ` (${donation.payment_reference})`
                                            : ''}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-grey">
                                        {isId ? 'Tanggal Konfirmasi' : 'Submitted At'}
                                    </dt>
                                    <dd className="font-medium text-dark-green">
                                        {formatDate(donation.created_at, locale)}
                                    </dd>
                                </div>
                            </dl>

                            {donation.verifications.length > 0 && (
                                <div className="mt-6 space-y-3 border-t border-grey-border pt-6">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                        {isId ? 'Riwayat Verifikasi' : 'Verification Timeline'}
                                    </p>
                                    <div className="space-y-2">
                                        {donation.verifications.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-start justify-between gap-3 rounded-xl border border-grey-border bg-ivory/40 px-4 py-3 text-xs"
                                            >
                                                <div>
                                                    <p className="font-semibold text-dark-green uppercase">
                                                        {item.to_status}
                                                    </p>
                                                    {item.notes && (
                                                        <p className="mt-0.5 text-grey">
                                                            {item.notes}
                                                        </p>
                                                    )}
                                                </div>
                                                <span className="shrink-0 text-grey">
                                                    {formatDate(item.created_at, locale)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-grey-border pt-6 print:hidden">
                                <Link
                                    href={
                                        donation.campaign
                                            ? `/contribute/${donation.campaign.slug}`
                                            : '/contribute'
                                    }
                                    className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    <span>
                                        {isId ? 'Kembali ke Kampanye' : 'Back to Campaign'}
                                    </span>
                                </Link>
                                <Button href="/contribute" variant="outline" size="sm">
                                    {isId ? 'Lihat Semua Kampanye' : 'View All Campaigns'}
                                </Button>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </PublicLayout>
    );
}
