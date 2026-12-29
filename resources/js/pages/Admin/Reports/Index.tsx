import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, Search, ShieldAlert } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { Paginated } from '@/types';

interface AuditLogItem {
    id: number;
    action: string;
    description: string;
    ip_address: string | null;
    created_at: string;
    user?: { id: number; name: string; email: string } | null;
}

interface ReportsAdminProps {
    summary: {
        programs: Record<string, number>;
        donations: Record<string, number>;
        finance: Record<string, number>;
        community_tpq: Record<string, number>;
        facilities: Record<string, number>;
    };
    logs: Paginated<AuditLogItem>;
    filters: { action: string; search: string };
}

export default function ReportsAdmin({ summary, logs, filters }: ReportsAdminProps) {
    const { locale } = useI18n();
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            '/admin/reports',
            {
                ...(merged.action ? { action: merged.action } : {}),
                ...(merged.search ? { search: merged.search } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <AdminLayout title="Reports & Audit Logs">
            <Head title="Reports & Audit Logs | MissiConnect Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-grey">
                        Laporan terpadu ekosistem MissiConnect dan jejak audit aktivitas admin.
                    </p>
                    <a
                        href="/admin/reports/export"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-dark-green bg-dark-green px-3.5 text-xs font-semibold text-white hover:bg-dark-green/90"
                    >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export Ringkasan CSV</span>
                    </a>
                </div>

                {/* Cross-module summary */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <Card className="p-5 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                            Program & Pendaftaran
                        </p>
                        <div className="space-y-1 text-sm">
                            <p>
                                Program Terbit:{' '}
                                <strong className="text-dark-green">
                                    {summary.programs.published_programs}
                                </strong>
                            </p>
                            <p>
                                Total Pendaftar:{' '}
                                <strong className="text-dark-green">
                                    {summary.programs.total_registrations}
                                </strong>{' '}
                                ({summary.programs.confirmed_registrations} terkonfirmasi)
                            </p>
                        </div>
                    </Card>

                    <Card className="p-5 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                            Donasi & Keuangan
                        </p>
                        <div className="space-y-1 text-sm">
                            <p>
                                Donasi Terverifikasi:{' '}
                                <strong className="text-dark-green">
                                    {formatCurrencyIDR(summary.donations.verified_donations_total)}
                                </strong>
                            </p>
                            <p>
                                Saldo Kas Bersih:{' '}
                                <strong className="text-terracotta">
                                    {formatCurrencyIDR(summary.finance.net_balance)}
                                </strong>
                            </p>
                        </div>
                    </Card>

                    <Card className="p-5 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                            Komunitas, TPQ & Fasilitas
                        </p>
                        <div className="space-y-1 text-sm">
                            <p>
                                Relawan Aktif:{' '}
                                <strong className="text-dark-green">
                                    {summary.community_tpq.active_volunteers}
                                </strong>{' '}
                                • Santri Aktif:{' '}
                                <strong className="text-dark-green">
                                    {summary.community_tpq.active_students}
                                </strong>
                            </p>
                            <p>
                                Fasilitas Perlu Perawatan:{' '}
                                <strong className="text-terracotta">
                                    {summary.facilities.needs_maintenance}
                                </strong>
                            </p>
                        </div>
                    </Card>
                </div>

                {/* Audit Logs */}
                <Card className="p-5 space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="h-4 w-4 text-terracotta" />
                            <h2 className="text-base font-bold text-dark-green">
                                Audit Logs Aktivitas Sistem
                            </h2>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilter({ search });
                                }}
                                className="relative"
                            >
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-grey" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari deskripsi log..."
                                    className="h-9 rounded-xl border border-grey-border bg-white pl-8 pr-3 text-xs text-dark-green"
                                />
                            </form>
                            <div className="min-w-[150px]">
                                <Select
                                    value={filters.action}
                                    onChange={(e) => applyFilter({ action: e.target.value })}
                                    className="h-9 py-1.5 text-xs"
                                >
                                    <option value="">Semua Modul</option>
                                    <option value="program">Program</option>
                                    <option value="donation">Donasi</option>
                                    <option value="finance">Keuangan</option>
                                    <option value="facility">Fasilitas</option>
                                    <option value="tpq">TPQ</option>
                                    <option value="user">Pengguna</option>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        {logs.data.map((log) => (
                            <div
                                key={log.id}
                                className="flex flex-col gap-1 rounded-xl border border-grey-border bg-ivory/40 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant="outline">{log.action}</Badge>
                                        <span className="font-semibold text-dark-green">
                                            {log.user?.name || 'System'}
                                        </span>
                                    </div>
                                    <p className="text-dark-green/90">{log.description}</p>
                                </div>
                                <span className="shrink-0 text-grey">
                                    {formatDate(log.created_at, locale)}
                                </span>
                            </div>
                        ))}
                    </div>

                    {logs.last_page > 1 && (
                        <div className="flex justify-end gap-1.5 pt-2">
                            {logs.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() => link.url && router.visit(link.url)}
                                    className={`rounded-lg border px-2.5 py-1 text-xs ${
                                        link.active
                                            ? 'border-dark-green bg-dark-green text-white'
                                            : 'border-grey-border bg-white text-dark-green disabled:opacity-40'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </AdminLayout>
    );
}
