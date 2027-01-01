import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, Printer, ShieldAlert } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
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
    const { locale, t } = useI18n();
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
        <AdminLayout title={t.admin.pagesMeta.reportsTitle}>
            <Head title={`${t.admin.pagesMeta.reportsTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.reportsTitle}
                    description={t.admin.pagesMeta.reportsDesc}
                    actions={
                        <div className="flex items-center gap-2">
                            <Button
                                href="/admin/reports/letter"
                                external
                                target="_blank"
                                variant="outline"
                                size="icon"
                                title="Cetak / Simpan PDF Laporan Terpadu"
                                aria-label="Cetak / Simpan PDF Laporan Terpadu"
                            >
                                <Printer className="h-4 w-4" />
                            </Button>
                            <Button
                                href="/admin/reports/export"
                                external
                                variant="info"
                                size="icon"
                                title={t.admin.actions.exportCsv}
                                aria-label={t.admin.actions.exportCsv}
                            >
                                <Download className="h-4 w-4" />
                            </Button>
                        </div>
                    }
                />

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
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-terracotta" />
                        <h2 className="text-base font-bold text-dark-green">
                            Audit Logs Aktivitas Sistem
                        </h2>
                    </div>

                    <AdminDataTable
                        data={logs.data}
                        getRowKey={(log) => log.id}
                        searchPlaceholder={t.table.searchPlaceholder}
                        initialSearch={search}
                        onSearchSubmit={(q) => {
                            setSearch(q);
                            applyFilter({ search: q });
                        }}
                        filters={[
                            {
                                key: 'action',
                                label: locale === 'id' ? 'Semua Modul' : 'All Modules',
                                value: filters.action,
                                options: [
                                    { value: 'program', label: 'Program' },
                                    { value: 'donation', label: locale === 'id' ? 'Donasi' : 'Donation' },
                                    { value: 'finance', label: locale === 'id' ? 'Keuangan' : 'Finance' },
                                    { value: 'facility', label: locale === 'id' ? 'Fasilitas' : 'Facility' },
                                    { value: 'tpq', label: 'TPQ' },
                                    { value: 'user', label: locale === 'id' ? 'Pengguna' : 'User' },
                                ],
                                onChange: (val) => applyFilter({ action: val }),
                            },
                        ]}
                        emptyTitle={t.table.emptyTitle}
                        emptyDescription={t.table.emptyDescription}
                        serverPagination={{
                            currentPage: logs.current_page,
                            lastPage: logs.last_page,
                            total: logs.total,
                            links: logs.links,
                        }}
                        columns={[
                            {
                                key: 'action',
                                label: t.admin.cols.action,
                                sortable: true,
                                sortValue: (l) => l.action,
                                render: (l) => <Badge variant="outline">{l.action}</Badge>,
                            },
                            {
                                key: 'actor',
                                label: t.admin.cols.actor,
                                sortable: true,
                                sortValue: (l) => l.user?.name || 'System',
                                render: (l) => (
                                    <span className="font-semibold text-dark-green text-xs">
                                        {l.user?.name || 'System'}
                                    </span>
                                ),
                            },
                            {
                                key: 'description',
                                label: t.admin.cols.description,
                                render: (l) => (
                                    <span className="text-xs text-dark-green/90">
                                        {l.description}
                                    </span>
                                ),
                            },
                            {
                                key: 'created_at',
                                label: t.admin.cols.time,
                                align: 'right',
                                sortable: true,
                                sortValue: (l) => l.created_at,
                                render: (l) => (
                                    <span className="text-xs text-grey whitespace-nowrap">
                                        {formatDate(l.created_at, locale)}
                                    </span>
                                ),
                            },
                        ]}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
