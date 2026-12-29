import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    FileEdit,
    KeyRound,
    Settings,
    Trash2,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { isPasskeySupported, registerPasskey } from '@/lib/passkey';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { SharedProps } from '@/types';

interface OverviewProps {
    stats: {
        publishedPrograms: number;
        totalPrograms: number;
        upcomingEvents: number;
        activeCampaigns: number;
        verifiedDonationsTotal: number;
        publishedGalleries: number;
        publishedPages: number;
        enabledSections: number;
        unreadMessages: number;
    };
    campaigns?: {
        id: number;
        title: string;
        category: string;
        verified_amount: number;
        target_amount: number;
        status: string;
    }[];
    recentLogs: {
        id: number;
        action: string;
        description: string;
        created_at: string;
        user?: { name: string } | null;
    }[];
    recentMessages: {
        id: number;
        name: string;
        subject: string;
        status: string;
        created_at: string;
    }[];
}

function MiniSparkline({ points, color = '#0EA5E9' }: { points: number[]; color?: string }) {
    const max = Math.max(...points, 1);
    const width = 56;
    const height = 20;
    const coords = points
        .map((val, idx) => {
            const x = points.length === 1 ? width : (idx / (points.length - 1)) * width;
            const y = height - (val / max) * (height - 4) - 2;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            <polyline
                fill="none"
                stroke={color}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={coords}
            />
        </svg>
    );
}

export default function Overview({ stats, campaigns = [], recentLogs, recentMessages }: OverviewProps) {
    const { locale, t } = useI18n();
    const { auth } = usePage<SharedProps>().props;
    const [passkeyBusy, setPasskeyBusy] = useState(false);
    const [passkeyNotice, setPasskeyNotice] = useState<string | null>(null);

    const handleRegisterPasskey = async () => {
        setPasskeyNotice(null);
        setPasskeyBusy(true);
        try {
            await registerPasskey();
            setPasskeyNotice(locale === 'id' ? 'Passkey berhasil ditambahkan.' : 'Passkey added.');
            router.reload({ only: ['auth'] });
        } catch (err) {
            setPasskeyNotice(err instanceof Error ? err.message : 'Failed.');
        } finally {
            setPasskeyBusy(false);
        }
    };

    const handleDeletePasskey = async (id: number) => {
        const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
        const token = match ? decodeURIComponent(match[1]) : '';
        await fetch(`/passkeys/${id}`, {
            method: 'DELETE',
            headers: { 'X-XSRF-TOKEN': token, Accept: 'application/json' },
        });
        router.reload({ only: ['auth'] });
    };

    const topMetrics = [
        {
            label: t.admin.statVerifiedDonations,
            value: formatCurrencyIDR(stats.verifiedDonationsTotal),
            href: '/admin/roadmap/donations',
            spark: [0, stats.verifiedDonationsTotal > 0 ? 40 : 0, stats.verifiedDonationsTotal > 0 ? 75 : 0, 100],
            color: '#0EA5E9',
        },
        {
            label: t.admin.statPublishedPrograms,
            value: `${stats.publishedPrograms} / ${stats.totalPrograms}`,
            href: '/admin/programs',
            spark: [2, 3, stats.publishedPrograms, stats.totalPrograms],
            color: '#173F35',
        },
        {
            label: t.admin.statUpcomingEvents,
            value: stats.upcomingEvents,
            href: '/admin/events',
            spark: [1, 2, stats.upcomingEvents, stats.upcomingEvents],
            color: '#C96F4A',
        },
        {
            label: t.admin.statNewMessages,
            value: stats.unreadMessages,
            href: '/admin/cms',
            spark: [0, 1, stats.unreadMessages, stats.unreadMessages],
            color: '#0EA5E9',
        },
    ];

    const breakdownRows = [
        { label: t.admin.statPublishedPrograms, value: `${stats.publishedPrograms} / ${stats.totalPrograms}`, href: '/admin/programs' },
        { label: t.admin.statUpcomingEvents, value: String(stats.upcomingEvents), href: '/admin/events' },
        { label: locale === 'id' ? 'Kampanye aktif' : 'Active campaigns', value: String(stats.activeCampaigns), href: '/admin/roadmap/donations' },
        { label: t.admin.statPublishedGalleries, value: String(stats.publishedGalleries), href: '/admin/galleries' },
        { label: locale === 'id' ? 'Halaman terbit' : 'Published pages', value: String(stats.publishedPages), href: '/admin/cms' },
        { label: t.admin.statEnabledSections, value: String(stats.enabledSections), href: '/admin/cms' },
        { label: t.admin.statNewMessages, value: String(stats.unreadMessages), href: '/admin/cms' },
        { label: t.admin.statVerifiedDonations, value: formatCurrencyIDR(stats.verifiedDonationsTotal), href: '/admin/roadmap/donations', bold: true },
    ];

    const chartMax = Math.max(...campaigns.map((c) => c.target_amount || 0), 1);

    return (
        <AdminLayout title={t.admin.overviewTitle}>
            <Head title={`${t.admin.overviewTitle} | MissiConnect Admin`} />

            <div className="space-y-4">
                {/* Shopify-style Filter & Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-grey-border bg-white px-3 py-1.5 text-xs font-medium text-dark-green">
                            <CalendarDays className="h-3.5 w-3.5 text-grey" />
                            <span>{locale === 'id' ? 'Ringkasan Aktif' : 'Live Overview'}</span>
                        </span>
                        <span className="inline-flex items-center rounded-lg border border-grey-border bg-white px-3 py-1.5 text-xs font-medium text-grey">
                            IDR Rp
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button href="/admin/cms" variant="outline" size="sm">
                            <FileEdit className="h-3.5 w-3.5" />
                            <span>{t.admin.manageWebsite}</span>
                        </Button>
                        <Button href="/admin/settings" variant="primary" size="sm">
                            <Settings className="h-3.5 w-3.5" />
                            <span>{t.admin.settings}</span>
                        </Button>
                    </div>
                </div>

                {/* Row 1: 4 Metric Cards with Mini Sparklines */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {topMetrics.map((metric) => (
                        <Link
                            key={metric.label}
                            href={metric.href}
                            className="flex flex-col justify-between rounded-xl border border-grey-border bg-white p-4 transition-colors hover:border-dark-green/40"
                        >
                            <span className="w-fit border-b border-dashed border-grey/40 pb-0.5 text-xs font-medium text-grey">
                                {metric.label}
                            </span>
                            <div className="mt-3 flex items-end justify-between gap-2">
                                <span className="text-xl font-bold tracking-tight text-dark-green">
                                    {metric.value}
                                </span>
                                <MiniSparkline points={metric.spark} color={metric.color} />
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Row 2: Main Analytics Chart (8 cols) + Breakdown Table (4 cols) */}
                <div className="grid gap-4 lg:grid-cols-12">
                    <div className="flex flex-col justify-between rounded-xl border border-grey-border bg-white p-5 lg:col-span-8">
                        <div>
                            <p className="w-fit border-b border-dashed border-grey/40 pb-0.5 text-xs font-semibold text-dark-green">
                                {locale === 'id'
                                    ? 'Donasi terverifikasi & target kampanye'
                                    : 'Verified donations & campaign targets'}
                            </p>
                            <p className="mt-2 text-2xl font-bold tracking-tight text-dark-green">
                                {formatCurrencyIDR(stats.verifiedDonationsTotal)}
                            </p>
                        </div>

                        {campaigns.length === 0 ? (
                            <div className="flex h-52 items-center justify-center text-sm text-grey">
                                {locale === 'id' ? 'Belum ada data kampanye.' : 'No campaign data yet.'}
                            </div>
                        ) : (
                            <div className="mt-6 space-y-4">
                                {/* Clean Horizontal Grid Bar/Line Comparison */}
                                <div className="space-y-3">
                                    {campaigns.map((camp) => {
                                        const pct =
                                            camp.target_amount > 0
                                                ? Math.min(100, Math.round((camp.verified_amount / camp.target_amount) * 100))
                                                : 0;
                                        const targetWidth = Math.max(
                                            12,
                                            Math.round((camp.target_amount / chartMax) * 100),
                                        );
                                        return (
                                            <div key={camp.id} className="space-y-1.5">
                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span className="truncate font-medium text-dark-green">
                                                        {camp.title}
                                                    </span>
                                                    <span className="shrink-0 font-semibold text-grey">
                                                        {formatCurrencyIDR(camp.verified_amount)} /{' '}
                                                        {formatCurrencyIDR(camp.target_amount)} ({pct}%)
                                                    </span>
                                                </div>
                                                <div
                                                    className="h-2 rounded-full bg-ivory-dark"
                                                    style={{ width: `${targetWidth}%` }}
                                                >
                                                    <div
                                                        className="h-full rounded-full bg-[#0EA5E9]"
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="flex items-center justify-center gap-6 border-t border-grey-border/60 pt-3 text-xs text-grey">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />
                                        <span>{t.home.collected}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-ivory-dark" />
                                        <span>{t.home.target}</span>
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Breakdown Table */}
                    <div className="rounded-xl border border-grey-border bg-white p-5 lg:col-span-4">
                        <p className="w-fit border-b border-dashed border-grey/40 pb-0.5 text-xs font-semibold text-dark-green">
                            {locale === 'id' ? 'Ringkasan ekosistem' : 'Ecosystem breakdown'}
                        </p>

                        <div className="mt-4 divide-y divide-grey-border/60">
                            {breakdownRows.map((row) => (
                                <Link
                                    key={row.label}
                                    href={row.href}
                                    className="flex items-center justify-between py-2.5 text-xs transition-colors hover:bg-ivory/40"
                                >
                                    <span
                                        className={
                                            row.bold
                                                ? 'font-semibold text-dark-green'
                                                : 'font-medium text-[#0284C7]'
                                        }
                                    >
                                        {row.label}
                                    </span>
                                    <span className="font-semibold text-dark-green">{row.value}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Row 3: 3-Column Activity, Messages & Passkeys */}
                <div className="grid gap-4 lg:grid-cols-3">
                    {/* Recent Activity */}
                    <div className="rounded-xl border border-grey-border bg-white p-5">
                        <h3 className="w-fit border-b border-dashed border-grey/40 pb-0.5 text-xs font-semibold text-dark-green">
                            {t.admin.recentActivity}
                        </h3>
                        <div className="mt-3 divide-y divide-grey-border/60">
                            {recentLogs.length === 0 ? (
                                <p className="py-8 text-center text-xs text-grey">{t.admin.noActivity}</p>
                            ) : (
                                recentLogs.slice(0, 5).map((log) => (
                                    <div key={log.id} className="py-2.5 text-xs">
                                        <p className="font-medium text-dark-green">{log.description}</p>
                                        <p className="mt-0.5 text-[11px] text-grey">
                                            {log.user?.name || (locale === 'id' ? 'Sistem' : 'System')} ·{' '}
                                            {formatDate(log.created_at, locale)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Recent Messages */}
                    <div className="rounded-xl border border-grey-border bg-white p-5">
                        <div className="flex items-center justify-between">
                            <h3 className="w-fit border-b border-dashed border-grey/40 pb-0.5 text-xs font-semibold text-dark-green">
                                {t.admin.recentMessages}
                            </h3>
                            <Link
                                href="/admin/cms"
                                className="text-xs font-semibold text-[#0284C7] hover:underline"
                            >
                                {t.admin.manageAll}
                            </Link>
                        </div>
                        <div className="mt-3 divide-y divide-grey-border/60">
                            {recentMessages.length === 0 ? (
                                <p className="py-8 text-center text-xs text-grey">{t.admin.noMessages}</p>
                            ) : (
                                recentMessages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className="flex items-center justify-between gap-2 py-2.5 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-dark-green">
                                                {msg.subject}
                                            </p>
                                            <p className="truncate text-[11px] text-grey">
                                                {msg.name} · {formatDate(msg.created_at, locale)}
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-full bg-ivory px-2 py-0.5 text-[10px] font-semibold capitalize text-dark-green">
                                            {msg.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Passkey Security */}
                    <div className="rounded-xl border border-grey-border bg-white p-5">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="w-fit border-b border-dashed border-grey/40 pb-0.5 text-xs font-semibold text-dark-green">
                                {locale === 'id' ? 'Keamanan Passkey' : 'Passkey Security'}
                            </h3>
                            {isPasskeySupported() && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    loading={passkeyBusy}
                                    onClick={handleRegisterPasskey}
                                >
                                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{locale === 'id' ? 'Tambah Passkey' : 'Add Passkey'}</span>
                                </Button>
                            )}
                        </div>
                        <p className="mt-2 text-xs text-grey">
                            {locale === 'id'
                                ? 'Masuk lebih cepat ke portal pengurus tanpa kata sandi.'
                                : 'Sign in faster to the admin portal without a password.'}
                        </p>

                        {passkeyNotice && (
                            <p className="mt-2 text-xs font-medium text-terracotta">{passkeyNotice}</p>
                        )}

                        <div className="mt-3 divide-y divide-grey-border/60">
                            {(auth.user?.passkeys?.length ?? 0) === 0 ? (
                                <p className="py-6 text-center text-xs text-grey">
                                    {locale === 'id'
                                        ? 'Belum ada passkey terdaftar.'
                                        : 'No passkeys registered yet.'}
                                </p>
                            ) : (
                                auth.user?.passkeys?.map((pk) => (
                                    <div
                                        key={pk.id}
                                        className="flex items-center justify-between gap-2 py-2.5 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-dark-green">
                                                {pk.name}
                                            </p>
                                            <p className="text-[11px] text-grey">
                                                {pk.last_used_at
                                                    ? formatDate(pk.last_used_at, locale)
                                                    : locale === 'id'
                                                      ? 'Belum pernah dipakai'
                                                      : 'Never used'}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDeletePasskey(pk.id)}
                                            className="cursor-pointer rounded-md p-1.5 text-grey transition-colors hover:bg-red-50 hover:text-red-700"
                                            aria-label="Hapus passkey"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
