import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    ClipboardCheck,
    Download,
    Eye,
    Printer,
    Trash2,
    Upload,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { BulkImportModal } from '@/components/ui/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Checkbox, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type { Paginated, Registration, RegistrationStatus } from '@/types';

interface RegistrationsAdminProps {
    registrations: Paginated<Registration>;
    programs: { id: number; title: string }[];
    filters: {
        program_id: string;
        status: string;
        search: string;
    };
    stats: {
        total: number;
        pending: number;
        confirmed: number;
        waitlisted: number;
        checked_in: number;
    };
}

export default function RegistrationsAdmin({
    registrations,
    programs,
    filters,
    stats,
}: RegistrationsAdminProps) {
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [selected, setSelected] = useState<Registration | null>(null);
    const [importModalOpen, setImportModalOpen] = useState(false);

    const reviewForm = useForm<{
        status: RegistrationStatus;
        admin_notes: string;
        checked_in: boolean;
    }>({
        status: 'pending',
        admin_notes: '',
        checked_in: false,
    });

    const applyFilters = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            '/admin/registrations',
            {
                ...(merged.program_id ? { program_id: merged.program_id } : {}),
                ...(merged.status ? { status: merged.status } : {}),
                ...(merged.search ? { search: merged.search } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const exportQuery = new URLSearchParams({
        ...(filters.program_id ? { program_id: filters.program_id } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.search ? { search: filters.search } : {}),
    }).toString();
    const exportHref = `/admin/registrations/export?${exportQuery}`;
    const letterHref = `/admin/registrations/letter?${exportQuery}`;

    const openReview = (reg: Registration) => {
        setSelected(reg);
        reviewForm.setData({
            status: reg.status,
            admin_notes: reg.admin_notes || '',
            checked_in: Boolean(reg.checked_in_at),
        });
    };

    const submitReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        reviewForm.put(`/admin/registrations/${selected.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    const quickConfirm = (reg: Registration) => {
        router.put(
            `/admin/registrations/${reg.id}`,
            {
                status: 'confirmed',
                admin_notes: reg.admin_notes || '',
                checked_in: Boolean(reg.checked_in_at),
            },
            { preserveScroll: true },
        );
    };

    const toggleCheckIn = (reg: Registration) => {
        router.put(
            `/admin/registrations/${reg.id}`,
            {
                status: reg.status,
                admin_notes: reg.admin_notes || '',
                checked_in: !reg.checked_in_at,
            },
            { preserveScroll: true },
        );
    };

    const destroyRegistration = async (reg: Registration) => {
        const confirmed = await confirmDialog({
            title: locale === 'id' ? 'Hapus Pendaftaran?' : 'Delete Registration?',
            message:
                locale === 'id'
                    ? `Data pendaftaran ${reg.registration_code} (${reg.participant_name}) akan dihapus.`
                    : `Registration ${reg.registration_code} (${reg.participant_name}) will be removed.`,
            confirmLabel: locale === 'id' ? 'Hapus' : 'Delete',
            cancelLabel: locale === 'id' ? 'Batal' : 'Cancel',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/registrations/${reg.id}`, { preserveScroll: true });
    };

    const statusBadgeVariant = (status: RegistrationStatus) => {
        switch (status) {
            case 'confirmed':
                return 'soft-green' as const;
            case 'waitlisted':
                return 'terracotta' as const;
            case 'cancelled':
                return 'outline' as const;
            default:
                return 'dark-green' as const;
        }
    };

    return (
        <AdminLayout title={t.admin.pagesMeta.registrationsTitle}>
            <Head title={`${t.admin.pagesMeta.registrationsTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.registrationsTitle}
                    description={t.admin.pagesMeta.registrationsDesc}
                />

                {/* Summary Stats */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Total Pendaftar</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">{stats.total}</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Menunggu Verifikasi</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">{stats.pending}</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Terkonfirmasi</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">{stats.confirmed}</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Waitlist</p>
                        <p className="mt-1 text-2xl font-bold text-terracotta">{stats.waitlisted}</p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Sudah Check-In</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">{stats.checked_in}</p>
                    </Card>
                </div>

                <AdminDataTable
                    data={registrations.data}
                    getRowKey={(r) => r.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    initialSearch={search}
                    onSearchSubmit={(q) => {
                        setSearch(q);
                        applyFilters({ search: q });
                    }}
                    filters={[
                        {
                            key: 'program_id',
                            label: locale === 'id' ? 'Semua Program' : 'All Programs',
                            value: filters.program_id,
                            options: programs.map((p) => ({ value: String(p.id), label: p.title })),
                            onChange: (val) => applyFilters({ program_id: val }),
                        },
                        {
                            key: 'status',
                            label: locale === 'id' ? 'Semua Status' : 'All Statuses',
                            value: filters.status,
                            options: [
                                { value: 'pending', label: 'Pending' },
                                { value: 'confirmed', label: 'Confirmed' },
                                { value: 'waitlisted', label: 'Waitlisted' },
                                { value: 'cancelled', label: 'Cancelled' },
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
                        currentPage: registrations.current_page,
                        lastPage: registrations.last_page,
                        total: registrations.total,
                        links: registrations.links,
                    }}
                    columns={[
                        {
                            key: 'date',
                            label: t.admin.cols.date,
                            sortable: true,
                            sortValue: (r) => r.created_at,
                            render: (r) => (
                                <span className="text-xs text-grey whitespace-nowrap">
                                    {formatDate(r.created_at, locale)}
                                </span>
                            ),
                        },
                        {
                            key: 'participant',
                            label: t.admin.cols.participant,
                            sortable: true,
                            sortValue: (r) => r.participant_name,
                            render: (r) => (
                                <div className="min-w-[170px]">
                                    <p className="font-semibold text-dark-green">
                                        {r.participant_name}
                                    </p>
                                    <p className="text-xs text-grey">
                                        {r.participant_email}
                                        {r.participant_phone ? ` • ${r.participant_phone}` : ''}
                                    </p>
                                </div>
                            ),
                        },
                        {
                            key: 'program',
                            label: t.admin.cols.programEvent,
                            sortable: true,
                            sortValue: (r) => r.program?.title || '',
                            render: (r) => (
                                <div className="text-xs">
                                    <p className="font-medium text-dark-green/85">
                                        {r.program?.title || '-'}
                                    </p>
                                    {r.event && <p className="text-grey">{r.event.title}</p>}
                                </div>
                            ),
                        },
                        {
                            key: 'status',
                            label: t.admin.cols.status,
                            sortable: true,
                            sortValue: (r) => r.status,
                            render: (r) => (
                                <Badge variant={statusBadgeVariant(r.status)}>
                                    {r.checked_in_at ? `${r.status} • Checked-In` : r.status}
                                </Badge>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (r) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    {r.status !== 'confirmed' && (
                                        <Button
                                            variant="success"
                                            size="icon-sm"
                                            onClick={() => quickConfirm(r)}
                                            title={t.admin.actions.confirm}
                                            aria-label={t.admin.actions.confirm}
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                        </Button>
                                    )}
                                    <Button
                                        variant={r.checked_in_at ? 'warning' : 'secondary'}
                                        size="icon-sm"
                                        onClick={() => toggleCheckIn(r)}
                                        title={r.checked_in_at ? t.admin.actions.cancelCheckIn : t.admin.actions.checkIn}
                                        aria-label={r.checked_in_at ? t.admin.actions.cancelCheckIn : t.admin.actions.checkIn}
                                    >
                                        <ClipboardCheck className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="info"
                                        size="icon-sm"
                                        onClick={() => openReview(r)}
                                        title={t.admin.actions.view}
                                        aria-label={t.admin.actions.view}
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="icon-sm"
                                        onClick={() => destroyRegistration(r)}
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
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={
                    selected
                        ? `Detail Pendaftaran: ${selected.registration_code}`
                        : 'Detail Pendaftaran'
                }
                maxWidth="2xl"
            >
                {selected && (
                    <div className="space-y-5">
                        <div className="grid gap-3 rounded-xl border border-grey-border bg-ivory/50 p-4 text-sm sm:grid-cols-2">
                            <div>
                                <p className="text-xs text-grey">Nama Peserta</p>
                                <p className="font-semibold text-dark-green">
                                    {selected.participant_name}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-grey">Email & Telepon</p>
                                <p className="font-semibold text-dark-green">
                                    {selected.participant_email} /{' '}
                                    {selected.participant_phone || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-grey">Program</p>
                                <p className="font-semibold text-dark-green">
                                    {selected.program?.title || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-grey">Agenda</p>
                                <p className="font-semibold text-dark-green">
                                    {selected.event?.title || 'Pendaftaran Umum'}
                                </p>
                            </div>
                        </div>

                        {selected.answers && Object.keys(selected.answers).length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                    Jawaban Formulir Kustom
                                </p>
                                <div className="grid gap-2 rounded-xl border border-grey-border p-4 text-sm sm:grid-cols-2">
                                    {Object.entries(selected.answers).map(([key, value]) => (
                                        <div key={key}>
                                            <p className="text-xs text-grey">{key}</p>
                                            <p className="font-medium text-dark-green">
                                                {typeof value === 'boolean'
                                                    ? value
                                                        ? 'Ya'
                                                        : 'Tidak'
                                                    : String(value ?? '-')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selected.notes && (
                            <div className="space-y-1">
                                <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                    Catatan Peserta
                                </p>
                                <p className="rounded-xl border border-grey-border bg-white p-3 text-sm text-dark-green">
                                    {selected.notes}
                                </p>
                            </div>
                        )}

                        <form
                            onSubmit={submitReview}
                            className="space-y-4 border-t border-grey-border pt-4"
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Select
                                    label="Status Pendaftaran"
                                    value={reviewForm.data.status}
                                    onChange={(e) =>
                                        reviewForm.setData(
                                            'status',
                                            e.target.value as RegistrationStatus,
                                        )
                                    }
                                >
                                    <option value="pending">Pending</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="waitlisted">Waitlisted</option>
                                    <option value="cancelled">Cancelled</option>
                                </Select>
                                <div className="pt-7">
                                    <Checkbox
                                        label="Peserta Sudah Check-In / Hadir"
                                        checked={reviewForm.data.checked_in}
                                        onChange={(checked) =>
                                            reviewForm.setData('checked_in', checked)
                                        }
                                    />
                                </div>
                            </div>

                            <Textarea
                                label="Catatan Admin (Internal)"
                                rows={3}
                                value={reviewForm.data.admin_notes}
                                onChange={(e) =>
                                    reviewForm.setData('admin_notes', e.target.value)
                                }
                            />

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setSelected(null)}
                                >
                                    Tutup
                                </Button>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={reviewForm.processing}
                                >
                                    Simpan Perubahan
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
            </Modal>

            <BulkImportModal
                open={importModalOpen}
                onClose={() => setImportModalOpen(false)}
                title="Import Data Pendaftaran Program"
                description="Unggah file CSV untuk menambahkan banyak peserta program sekaligus."
                importUrl="/admin/registrations/import"
                templateUrl="/admin/registrations/template"
                columnsHint={[
                    'program_slug',
                    'participant_name',
                    'participant_email',
                    'participant_phone',
                    'status',
                    'notes',
                    'admin_notes',
                ]}
            />
        </AdminLayout>
    );
}
