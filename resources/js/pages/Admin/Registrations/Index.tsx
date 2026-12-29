import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    ClipboardCheck,
    Download,
    Eye,
    Search,
    Trash2,
    Users,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useFeedback } from '@/components/ui/Feedback';
import { Select, Textarea } from '@/components/ui/FormControls';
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
    const { locale } = useI18n();
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [selected, setSelected] = useState<Registration | null>(null);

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

    const exportHref = `/admin/registrations/export?${new URLSearchParams({
        ...(filters.program_id ? { program_id: filters.program_id } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.search ? { search: filters.search } : {}),
    }).toString()}`;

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
        <AdminLayout title="Registrations Management">
            <Head title="Registrations Management | MissiConnect Admin" />

            <div className="space-y-6">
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

                {/* Filter & Export Bar */}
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
                                    placeholder="Cari kode, nama, email, atau telepon..."
                                    className="h-10 w-full rounded-xl border border-grey-border bg-white pl-9 pr-3 text-sm text-dark-green focus:border-dark-green focus:outline-none"
                                />
                            </form>

                            <select
                                value={filters.program_id}
                                onChange={(e) => applyFilters({ program_id: e.target.value })}
                                className="h-10 rounded-xl border border-grey-border bg-white px-3 text-sm text-dark-green focus:border-dark-green focus:outline-none"
                            >
                                <option value="">Semua Program</option>
                                {programs.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.title}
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
                                <option value="confirmed">Confirmed</option>
                                <option value="waitlisted">Waitlisted</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            {(filters.program_id || filters.status || filters.search) && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilters({ program_id: '', status: '', search: '' });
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

                {/* Registrations List */}
                {registrations.data.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="Belum ada data pendaftaran"
                        description="Pendaftaran peserta program akan tampil di sini secara otomatis."
                    />
                ) : (
                    <div className="space-y-3">
                        {registrations.data.map((reg) => (
                            <Card
                                key={reg.id}
                                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-dark-green">
                                            {reg.registration_code}
                                        </span>
                                        <Badge variant={statusBadgeVariant(reg.status)}>
                                            {reg.status}
                                        </Badge>
                                        {reg.checked_in_at && (
                                            <Badge variant="soft-green">Checked-In</Badge>
                                        )}
                                        {reg.program && (
                                            <Badge variant="outline">{reg.program.title}</Badge>
                                        )}
                                    </div>
                                    <h3 className="text-base font-bold text-dark-green">
                                        {reg.participant_name}
                                    </h3>
                                    <p className="text-xs text-grey">
                                        {reg.participant_email}
                                        {reg.participant_phone ? ` • ${reg.participant_phone}` : ''}
                                        {reg.event ? ` • Agenda: ${reg.event.title}` : ''}
                                        {` • ${formatDate(reg.created_at, locale)}`}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    {reg.status !== 'confirmed' && (
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => quickConfirm(reg)}
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            <span>Konfirmasi</span>
                                        </Button>
                                    )}
                                    <Button
                                        variant={reg.checked_in_at ? 'outline' : 'secondary'}
                                        size="sm"
                                        onClick={() => toggleCheckIn(reg)}
                                    >
                                        <ClipboardCheck className="h-3.5 w-3.5" />
                                        <span>
                                            {reg.checked_in_at ? 'Batal Check-In' : 'Check-In'}
                                        </span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => openReview(reg)}
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                        <span>Detail</span>
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => destroyRegistration(reg)}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {registrations.last_page > 1 && (
                    <div className="flex items-center justify-between pt-2 text-xs text-grey">
                        <span>
                            Halaman {registrations.current_page} dari {registrations.last_page} (
                            {registrations.total} data)
                        </span>
                        <div className="flex gap-1.5">
                            {registrations.links.map((link, idx) => (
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
                                <label className="flex items-center gap-2 pt-7 text-sm font-medium text-dark-green cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={reviewForm.data.checked_in}
                                        onChange={(e) =>
                                            reviewForm.setData('checked_in', e.target.checked)
                                        }
                                    />
                                    <span>Peserta Sudah Check-In / Hadir</span>
                                </label>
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
        </AdminLayout>
    );
}
