import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Eye, Handshake, Search, Trash2, Users } from 'lucide-react';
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
    const { locale } = useI18n();
    const { confirmDialog } = useFeedback();
    const [tab, setTab] = useState<'volunteers' | 'collaborations'>('volunteers');
    const [search, setSearch] = useState(filters.search || '');
    const [selectedVolunteer, setSelectedVolunteer] = useState<VolunteerItem | null>(null);
    const [selectedCollab, setSelectedCollab] = useState<CollaborationItem | null>(null);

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
        <AdminLayout title="Community & Volunteers">
            <Head title="Community & Volunteers | MissiConnect Admin" />

            <div className="space-y-6">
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
                <Card className="p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex gap-2">
                            <Button
                                variant={tab === 'volunteers' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setTab('volunteers')}
                            >
                                <Users className="h-3.5 w-3.5" />
                                <span>Relawan & Anggota ({volunteers.length})</span>
                            </Button>
                            <Button
                                variant={tab === 'collaborations' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setTab('collaborations')}
                            >
                                <Handshake className="h-3.5 w-3.5" />
                                <span>Kolaborasi ({collaborations.length})</span>
                            </Button>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilter({ search });
                                }}
                                className="relative"
                            >
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-grey" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama, kode, divisi..."
                                    className="h-9 w-full rounded-xl border border-grey-border bg-white pl-9 pr-3 text-xs text-dark-green focus:border-dark-green focus:outline-none sm:w-56"
                                />
                            </form>
                            {tab === 'volunteers' && (
                                <select
                                    value={filters.status}
                                    onChange={(e) => applyFilter({ status: e.target.value })}
                                    className="h-9 rounded-xl border border-grey-border bg-white px-3 text-xs text-dark-green"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="active">Active</option>
                                    <option value="declined">Declined</option>
                                </select>
                            )}
                        </div>
                    </div>
                </Card>

                {tab === 'volunteers' ? (
                    volunteers.length === 0 ? (
                        <EmptyState
                            icon={Users}
                            title="Belum ada pendaftaran relawan"
                            description="Aplikasi relawan dan komunitas akan tampil di sini."
                        />
                    ) : (
                        <div className="space-y-3">
                            {volunteers.map((v) => (
                                <Card
                                    key={v.id}
                                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-xs font-bold text-dark-green">
                                                {v.application_code}
                                            </span>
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
                                            <Badge variant="dark-green">{v.preferred_division}</Badge>
                                        </div>
                                        <h3 className="text-base font-bold text-dark-green">
                                            {v.full_name}
                                        </h3>
                                        <p className="text-xs text-grey">
                                            {v.email} • {v.phone} •{' '}
                                            {formatDate(v.created_at, locale)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openVolunteer(v)}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            <span>Tinjau</span>
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => deleteVolunteer(v)}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )
                ) : collaborations.length === 0 ? (
                    <EmptyState
                        icon={Handshake}
                        title="Belum ada usulan kolaborasi"
                        description="Pengajuan kerja sama program dari mitra eksternal akan tampil di sini."
                    />
                ) : (
                    <div className="space-y-3">
                        {collaborations.map((c) => (
                            <Card
                                key={c.id}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-dark-green">
                                            {c.collaboration_code}
                                        </span>
                                        <Badge variant="outline">{c.status}</Badge>
                                        <Badge variant="soft-green">{c.collaboration_type}</Badge>
                                    </div>
                                    <h3 className="text-base font-bold text-dark-green">
                                        {c.organization_name}
                                    </h3>
                                    <p className="text-xs text-grey">
                                        Narahubung: {c.contact_name} ({c.phone})
                                    </p>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => openCollab(c)}>
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>Tinjau</span>
                                </Button>
                            </Card>
                        ))}
                    </div>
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
        </AdminLayout>
    );
}
