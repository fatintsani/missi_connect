import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Download, Eye, Handshake, Printer, Trash2, Upload, Users } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { BulkImportModal } from '@/components/ui/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type { CollaborationItem, VolunteerItem } from '@/types';

interface CommunityAdminProps {
    volunteers: VolunteerItem[];
    collaborations: CollaborationItem[];
    filters: { status: string; search: string };
    stats: {
        total_volunteers: number;
        pending_volunteers: number;
        active_volunteers: number;
        total_collaborations: number;
    };
}

export default function CommunityAdmin({
    volunteers,
    collaborations,
    filters,
    stats,
}: CommunityAdminProps) {
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [tab, setTab] = useState<'volunteers' | 'collaborations'>('volunteers');
    const [search, setSearch] = useState(filters.search || '');
    const [selectedVolunteer, setSelectedVolunteer] = useState<VolunteerItem | null>(null);
    const [selectedCollab, setSelectedCollab] = useState<CollaborationItem | null>(null);
    const [importTarget, setImportTarget] = useState<'volunteers' | 'collaborations' | null>(null);

    const volForm = useForm({ status: 'pending', admin_notes: '' });
    const colForm = useForm({ status: 'pending', admin_notes: '' });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            '/admin/community',
            {
                ...(merged.status ? { status: merged.status } : {}),
                ...(merged.search ? { search: merged.search } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const openVolunteer = (v: VolunteerItem) => {
        setSelectedVolunteer(v);
        volForm.setData({ status: v.status, admin_notes: v.admin_notes || '' });
    };

    const openCollab = (c: CollaborationItem) => {
        setSelectedCollab(c);
        colForm.setData({ status: c.status, admin_notes: c.admin_notes || '' });
    };

    const submitVolunteer = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedVolunteer) return;
        volForm.put(`/admin/community/volunteers/${selectedVolunteer.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelectedVolunteer(null),
        });
    };

    const submitCollab = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCollab) return;
        colForm.put(`/admin/community/collaborations/${selectedCollab.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelectedCollab(null),
        });
    };

    const deleteVolunteer = async (v: VolunteerItem) => {
        const confirmed = await confirmDialog({
            title: 'Hapus Data Relawan?',
            message: `Data "${v.full_name}" akan dihapus.`,
            confirmLabel: 'Hapus',
            cancelLabel: 'Batal',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/community/volunteers/${v.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title={t.admin.pagesMeta.communityTitle}>
            <Head title={`${t.admin.pagesMeta.communityTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.communityTitle}
                    description={t.admin.pagesMeta.communityDesc}
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Total Pendaftar</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.total_volunteers}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Menunggu Review</p>
                        <p className="mt-1 text-2xl font-bold text-terracotta">
                            {stats.pending_volunteers}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Relawan Aktif / Disetujui</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.active_volunteers}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Usulan Kolaborasi</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.total_collaborations}
                        </p>
                    </Card>
                </div>

                {/* Tabs & Filter */}
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant={tab === 'volunteers' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setTab('volunteers')}
                    >
                        <Users className="h-3.5 w-3.5" />
                        <span>
                            {locale === 'id' ? 'Relawan & Anggota' : 'Volunteers & Members'} ({volunteers.length})
                        </span>
                    </Button>
                    <Button
                        variant={tab === 'collaborations' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setTab('collaborations')}
                    >
                        <Handshake className="h-3.5 w-3.5" />
                        <span>
                            {locale === 'id' ? 'Kolaborasi' : 'Collaborations'} ({collaborations.length})
                        </span>
                    </Button>
                </div>

                {tab === 'volunteers' ? (
                    <AdminDataTable
                        data={volunteers}
                        getRowKey={(v) => v.id}
                        searchPlaceholder={t.table.searchPlaceholder}
                        initialSearch={search}
                        onSearchSubmit={(q) => {
                            setSearch(q);
                            applyFilter({ search: q });
                        }}
                        filters={[
                            {
                                key: 'status',
                                label: locale === 'id' ? 'Semua Status' : 'All Statuses',
                                value: filters.status,
                                options: [
                                    { value: 'pending', label: 'Pending' },
                                    { value: 'approved', label: 'Approved' },
                                    { value: 'active', label: 'Active' },
                                    { value: 'declined', label: 'Declined' },
                                ],
                                onChange: (val) => applyFilter({ status: val }),
                            },
                        ]}
                        toolbarRight={
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    onClick={() => setImportTarget('volunteers')}
                                    title="Import Relawan CSV"
                                    aria-label="Import Relawan CSV"
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    href="/admin/community/volunteers/export"
                                    external
                                    variant="info"
                                    size="icon-sm"
                                    title={t.admin.actions.exportCsv}
                                    aria-label={t.admin.actions.exportCsv}
                                >
                                    <Download className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    href="/admin/community/volunteers/letter"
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
                        columns={[
                            {
                                key: 'name',
                                label: t.admin.cols.volunteer,
                                sortable: true,
                                sortValue: (v) => v.full_name,
                                render: (v) => (
                                    <div className="min-w-[180px]">
                                        <p className="font-semibold text-dark-green">{v.full_name}</p>
                                        <p className="text-xs text-grey">
                                            {v.email} • {v.phone}
                                        </p>
                                    </div>
                                ),
                            },
                            {
                                key: 'division',
                                label: t.admin.cols.division,
                                sortable: true,
                                sortValue: (v) => v.preferred_division,
                                render: (v) => (
                                    <span className="text-xs font-medium text-dark-green/85">
                                        {v.preferred_division}
                                    </span>
                                ),
                            },
                            {
                                key: 'created_at',
                                label: t.admin.cols.date,
                                sortable: true,
                                sortValue: (v) => v.created_at,
                                render: (v) => (
                                    <span className="text-xs text-grey whitespace-nowrap">
                                        {formatDate(v.created_at, locale)}
                                    </span>
                                ),
                            },
                            {
                                key: 'status',
                                label: t.admin.cols.status,
                                sortable: true,
                                sortValue: (v) => v.status,
                                render: (v) => (
                                    <Badge
                                        variant={
                                            v.status === 'active' || v.status === 'approved'
                                                ? 'soft-green'
                                                : v.status === 'declined'
                                                  ? 'terracotta'
                                                  : 'outline'
                                        }
                                    >
                                        {v.status}
                                    </Badge>
                                ),
                            },
                            {
                                key: 'actions',
                                label: t.admin.cols.actions,
                                align: 'right',
                                render: (v) => (
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                        <Button
                                            variant="info"
                                            size="icon-sm"
                                            onClick={() => openVolunteer(v)}
                                            title={t.admin.actions.review}
                                            aria-label={t.admin.actions.review}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="icon-sm"
                                            onClick={() => deleteVolunteer(v)}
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
                ) : (
                    <AdminDataTable
                        data={collaborations}
                        getRowKey={(c) => c.id}
                        searchPlaceholder={t.table.searchPlaceholder}
                        searchValue={(c) =>
                            `${c.organization_name} ${c.contact_name} ${c.collaboration_code}`
                        }
                        toolbarRight={
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    onClick={() => setImportTarget('collaborations')}
                                    title="Import Kolaborasi CSV"
                                    aria-label="Import Kolaborasi CSV"
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    href="/admin/community/collaborations/export"
                                    external
                                    variant="info"
                                    size="icon-sm"
                                    title={t.admin.actions.exportCsv}
                                    aria-label={t.admin.actions.exportCsv}
                                >
                                    <Download className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    href="/admin/community/collaborations/letter"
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
                        columns={[
                            {
                                key: 'org',
                                label: t.admin.cols.organization,
                                sortable: true,
                                sortValue: (c) => c.organization_name,
                                render: (c) => (
                                    <div className="min-w-[190px]">
                                        <p className="font-semibold text-dark-green">
                                            {c.organization_name}
                                        </p>
                                        <p className="text-xs text-grey">
                                            {c.contact_name} ({c.phone})
                                        </p>
                                    </div>
                                ),
                            },
                            {
                                key: 'type',
                                label: t.admin.cols.collabType,
                                sortable: true,
                                sortValue: (c) => c.collaboration_type,
                                render: (c) => (
                                    <span className="text-xs font-medium text-dark-green/85">
                                        {c.collaboration_type}
                                    </span>
                                ),
                            },
                            {
                                key: 'status',
                                label: t.admin.cols.status,
                                sortable: true,
                                sortValue: (c) => c.status,
                                render: (c) => <Badge variant="outline">{c.status}</Badge>,
                            },
                            {
                                key: 'actions',
                                label: t.admin.cols.actions,
                                align: 'right',
                                render: (c) => (
                                    <Button
                                        variant="info"
                                        size="icon-sm"
                                        onClick={() => openCollab(c)}
                                        title={t.admin.actions.review}
                                        aria-label={t.admin.actions.review}
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                ),
                            },
                        ]}
                    />
                )}
            </div>

            <Modal
                open={Boolean(selectedVolunteer)}
                onClose={() => setSelectedVolunteer(null)}
                title={selectedVolunteer ? `Aplikasi: ${selectedVolunteer.full_name}` : 'Aplikasi'}
            >
                {selectedVolunteer && (
                    <form onSubmit={submitVolunteer} className="space-y-4">
                        <div className="rounded-xl border border-grey-border bg-ivory/50 p-4 text-xs space-y-1.5">
                            <p>
                                <strong>Divisi:</strong> {selectedVolunteer.preferred_division}
                            </p>
                            <p>
                                <strong>Ketersediaan:</strong>{' '}
                                {selectedVolunteer.availability || '-'}
                            </p>
                            <p>
                                <strong>Pengalaman:</strong> {selectedVolunteer.experience || '-'}
                            </p>
                            <p>
                                <strong>Motivasi:</strong> {selectedVolunteer.motivation || '-'}
                            </p>
                        </div>

                        <Select
                            label="Status Aplikasi"
                            value={volForm.data.status}
                            onChange={(e) => volForm.setData('status', e.target.value)}
                        >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="active">Active</option>
                            <option value="declined">Declined</option>
                        </Select>

                        <Textarea
                            label="Catatan Admin"
                            rows={2}
                            value={volForm.data.admin_notes}
                            onChange={(e) => volForm.setData('admin_notes', e.target.value)}
                        />

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelectedVolunteer(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" variant="primary" loading={volForm.processing}>
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Simpan</span>
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            <Modal
                open={Boolean(selectedCollab)}
                onClose={() => setSelectedCollab(null)}
                title={selectedCollab ? `Kolaborasi: ${selectedCollab.organization_name}` : ''}
            >
                {selectedCollab && (
                    <form onSubmit={submitCollab} className="space-y-4">
                        <div className="rounded-xl border border-grey-border bg-ivory/50 p-4 text-xs space-y-1.5">
                            <p>
                                <strong>Narahubung:</strong> {selectedCollab.contact_name} (
                                {selectedCollab.email})
                            </p>
                            <p>
                                <strong>Ringkasan:</strong> {selectedCollab.proposal_summary}
                            </p>
                        </div>

                        <Select
                            label="Status Kolaborasi"
                            value={colForm.data.status}
                            onChange={(e) => colForm.setData('status', e.target.value)}
                        >
                            <option value="pending">Pending</option>
                            <option value="reviewing">Reviewing</option>
                            <option value="approved">Approved</option>
                            <option value="declined">Declined</option>
                        </Select>

                        <Textarea
                            label="Catatan Admin"
                            rows={2}
                            value={colForm.data.admin_notes}
                            onChange={(e) => colForm.setData('admin_notes', e.target.value)}
                        />

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelectedCollab(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" variant="primary" loading={colForm.processing}>
                                Simpan
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            <BulkImportModal
                open={importTarget === 'volunteers'}
                onClose={() => setImportTarget(null)}
                title="Import Data Relawan & Anggota"
                description="Unggah file CSV untuk menambahkan banyak data relawan/anggota komunitas sekaligus."
                importUrl="/admin/community/volunteers/import"
                templateUrl="/admin/community/volunteers/template"
                columnsHint={[
                    'type',
                    'full_name',
                    'email',
                    'phone',
                    'age',
                    'occupation',
                    'preferred_division',
                    'availability',
                    'motivation',
                    'status',
                ]}
            />

            <BulkImportModal
                open={importTarget === 'collaborations'}
                onClose={() => setImportTarget(null)}
                title="Import Data Kolaborasi"
                description="Unggah file CSV untuk menambahkan banyak pengajuan kolaborasi sekaligus."
                importUrl="/admin/community/collaborations/import"
                templateUrl="/admin/community/collaborations/template"
                columnsHint={[
                    'organization_name',
                    'contact_name',
                    'email',
                    'phone',
                    'collaboration_type',
                    'preferred_date',
                    'proposal_summary',
                    'status',
                ]}
            />
        </AdminLayout>
    );
}
