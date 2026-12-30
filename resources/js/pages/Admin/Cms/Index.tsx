import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit3, Eye, Plus, Save } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox, Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import type { CmsPage, HomepageSection, PrayerSchedule } from '@/types';

interface ContactMsg {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    status: 'new' | 'read' | 'replied';
}

interface CmsIndexProps {
    sections: HomepageSection[];
    pages: CmsPage[];
    prayers: PrayerSchedule[];
    messages: ContactMsg[];
}

export default function CmsIndex({ sections, pages, prayers, messages }: CmsIndexProps) {
    const { t } = useI18n();
    const [tab, setTab] = useState<'sections' | 'prayers' | 'pages' | 'messages'>('sections');
    const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);
    const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
    const [creatingPage, setCreatingPage] = useState(false);

    const sectionForm = useForm({
        title: '',
        subtitle: '',
        is_enabled: true,
        sort_order: 1,
        cta_label: '',
        cta_href: '',
        description: '',
    });

    const pageForm = useForm({
        title: '',
        summary: '',
        content: '',
        status: 'draft' as 'draft' | 'published',
    });

    const openSectionEdit = (sec: HomepageSection) => {
        setEditingSection(sec);
        sectionForm.setData({
            title: sec.title,
            subtitle: sec.subtitle || '',
            is_enabled: sec.is_enabled,
            sort_order: sec.sort_order,
            cta_label: sec.cta_label || '',
            cta_href: sec.cta_href || '',
            description: (sec.content?.description as string) || '',
        });
    };

    const submitSection = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSection) return;
        sectionForm.put(`/admin/cms/sections/${editingSection.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingSection(null),
        });
    };

    const openPageCreate = () => {
        setEditingPage(null);
        pageForm.setData({ title: '', summary: '', content: '', status: 'draft' });
        setCreatingPage(true);
    };

    const openPageEdit = (page: CmsPage) => {
        setCreatingPage(false);
        setEditingPage(page);
        pageForm.setData({
            title: page.title,
            summary: page.summary || '',
            content: page.content,
            status: page.status,
        });
    };

    const submitPage = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingPage) {
            pageForm.put(`/admin/cms/pages/${editingPage.id}`, {
                preserveScroll: true,
                onSuccess: () => setEditingPage(null),
            });
        } else {
            pageForm.post('/admin/cms/pages', {
                preserveScroll: true,
                onSuccess: () => setCreatingPage(false),
            });
        }
    };

    return (
        <AdminLayout title={t.admin.cmsTitle}>
            <Head title={`${t.admin.cmsTitle} | MissiConnect`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.cmsTitle}
                    description="Kelola section halaman utama, jadwal shalat, halaman profil, dan pesan masuk dari jamaah."
                    actions={
                        <Button
                            href="/"
                            external
                            variant="info"
                            size="icon"
                            title={t.admin.previewWebsite}
                            aria-label={t.admin.previewWebsite}
                        >
                            <Eye className="h-4 w-4" />
                        </Button>
                    }
                />

                <div className="flex flex-wrap gap-2">
                    {[
                        { key: 'sections', label: t.admin.tabSections },
                        { key: 'prayers', label: t.admin.tabPrayers },
                        { key: 'pages', label: t.admin.tabPages },
                        { key: 'messages', label: `${t.admin.tabMessages} (${messages.filter((m) => m.status === 'new').length})` },
                    ].map((item) => (
                        <Button
                            key={item.key}
                            size="sm"
                            variant={tab === item.key ? 'primary' : 'outline'}
                            onClick={() => setTab(item.key as typeof tab)}
                        >
                            {item.label}
                        </Button>
                    ))}
                </div>

                {tab === 'sections' && (
                    <AdminDataTable
                        data={sections}
                        getRowKey={(s) => s.id}
                        searchPlaceholder="Cari section atau judul..."
                        searchValue={(s) => `${s.key} ${s.title} ${s.subtitle ?? ''}`}
                        emptyTitle="Belum ada section"
                        emptyDescription="Section halaman utama akan muncul di sini."
                        columns={[
                            {
                                key: 'sort_order',
                                label: 'Urutan',
                                sortable: true,
                                sortValue: (s) => s.sort_order,
                                render: (s) => (
                                    <span className="font-mono text-xs font-semibold text-grey">
                                        #{s.sort_order}
                                    </span>
                                ),
                            },
                            {
                                key: 'title',
                                label: 'Section',
                                sortable: true,
                                sortValue: (s) => s.title,
                                render: (s) => (
                                    <div className="min-w-[200px]">
                                        <p className="font-semibold text-dark-green">{s.title}</p>
                                        <p className="font-mono text-[11px] text-grey">{s.key}</p>
                                    </div>
                                ),
                            },
                            {
                                key: 'status',
                                label: 'Status',
                                sortable: true,
                                sortValue: (s) => (s.is_enabled ? 1 : 0),
                                render: (s) => (
                                    <Badge variant={s.is_enabled ? 'soft-green' : 'muted'}>
                                        {s.is_enabled ? t.admin.active : t.admin.inactive}
                                    </Badge>
                                ),
                            },
                            {
                                key: 'actions',
                                label: 'Aksi',
                                align: 'right',
                                render: (s) => (
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openSectionEdit(s)}
                                        title={t.admin.editSection}
                                        aria-label={t.admin.editSection}
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                ),
                            },
                        ]}
                    />
                )}

                {tab === 'prayers' && (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {prayers.map((prayer) => (
                            <PrayerCard key={prayer.id} prayer={prayer} />
                        ))}
                    </div>
                )}

                {tab === 'pages' && (
                    <AdminDataTable
                        data={pages}
                        getRowKey={(p) => p.id}
                        searchPlaceholder="Cari judul atau slug halaman..."
                        searchValue={(p) => `${p.title} ${p.slug}`}
                        toolbarRight={
                            <Button
                                variant="primary"
                                size="icon-sm"
                                onClick={openPageCreate}
                                title="Buat Halaman Baru"
                                aria-label="Buat Halaman Baru"
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </Button>
                        }
                        emptyTitle="Belum ada halaman"
                        emptyDescription="Tambahkan halaman statis untuk website masjid."
                        columns={[
                            {
                                key: 'title',
                                label: 'Halaman',
                                sortable: true,
                                sortValue: (p) => p.title,
                                render: (p) => (
                                    <div className="min-w-[200px]">
                                        <p className="font-semibold text-dark-green">{p.title}</p>
                                        <p className="font-mono text-[11px] text-grey">/{p.slug}</p>
                                    </div>
                                ),
                            },
                            {
                                key: 'status',
                                label: 'Status',
                                sortable: true,
                                sortValue: (p) => p.status,
                                render: (p) => (
                                    <Badge
                                        variant={
                                            p.status === 'published' ? 'soft-green' : 'terracotta'
                                        }
                                    >
                                        {p.status}
                                    </Badge>
                                ),
                            },
                            {
                                key: 'actions',
                                label: 'Aksi',
                                align: 'right',
                                render: (p) => (
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openPageEdit(p)}
                                        title="Edit Halaman"
                                        aria-label="Edit Halaman"
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                ),
                            },
                        ]}
                    />
                )}

                {tab === 'messages' && (
                    <AdminDataTable
                        data={messages}
                        getRowKey={(m) => m.id}
                        searchPlaceholder="Cari pengirim atau subjek pesan..."
                        searchValue={(m) => `${m.name} ${m.email} ${m.subject} ${m.message}`}
                        filters={[
                            {
                                key: 'status',
                                label: 'Semua Status',
                                options: [
                                    { value: 'new', label: 'New' },
                                    { value: 'read', label: 'Read' },
                                    { value: 'replied', label: 'Replied' },
                                ],
                                match: (m, val) => m.status === val,
                            },
                        ]}
                        emptyTitle="Belum ada pesan masuk"
                        emptyDescription="Pesan dari formulir kontak publik akan muncul di sini."
                        columns={[
                            {
                                key: 'sender',
                                label: 'Pengirim & Subjek',
                                sortable: true,
                                sortValue: (m) => m.name,
                                render: (m) => (
                                    <div className="min-w-[200px]">
                                        <p className="font-semibold text-dark-green">{m.subject}</p>
                                        <p className="text-xs text-grey">
                                            {m.name} • {m.email}
                                        </p>
                                    </div>
                                ),
                            },
                            {
                                key: 'message',
                                label: 'Pesan',
                                render: (m) => (
                                    <p className="max-w-md line-clamp-2 text-xs text-grey">
                                        {m.message}
                                    </p>
                                ),
                            },
                            {
                                key: 'status',
                                label: 'Status',
                                align: 'right',
                                render: (m) => (
                                    <Select
                                        value={m.status}
                                        searchable={false}
                                        onChange={(e) =>
                                            router.put(
                                                `/admin/cms/messages/${m.id}`,
                                                { status: e.target.value },
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="h-8 min-w-[110px] py-1 text-xs"
                                    >
                                        <option value="new">New</option>
                                        <option value="read">Read</option>
                                        <option value="replied">Replied</option>
                                    </Select>
                                ),
                            },
                        ]}
                    />
                )}
            </div>

            <Modal
                open={Boolean(editingSection)}
                onClose={() => setEditingSection(null)}
                title={`Edit Bagian: ${editingSection?.key}`}
            >
                <form onSubmit={submitSection} className="space-y-4">
                    <Input
                        id="sec-title"
                        label="Judul Bagian"
                        required
                        value={sectionForm.data.title}
                        onChange={(e) => sectionForm.setData('title', e.target.value)}
                        error={sectionForm.errors.title}
                    />
                    <Input
                        id="sec-subtitle"
                        label="Subjudul"
                        value={sectionForm.data.subtitle}
                        onChange={(e) => sectionForm.setData('subtitle', e.target.value)}
                    />
                    <Textarea
                        id="sec-desc"
                        label="Deskripsi (Opsional)"
                        value={sectionForm.data.description}
                        onChange={(e) => sectionForm.setData('description', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            id="sec-cta-label"
                            label="Teks CTA"
                            value={sectionForm.data.cta_label}
                            onChange={(e) => sectionForm.setData('cta_label', e.target.value)}
                        />
                        <Input
                            id="sec-cta-href"
                            label="Tujuan CTA"
                            value={sectionForm.data.cta_href}
                            onChange={(e) => sectionForm.setData('cta_href', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 items-center">
                        <Input
                            id="sec-order"
                            type="number"
                            label="Urutan Tampil"
                            value={sectionForm.data.sort_order}
                            onChange={(e) => sectionForm.setData('sort_order', Number(e.target.value))}
                        />
                        <div className="pt-5">
                            <Checkbox
                                label="Tampilkan di Beranda"
                                checked={sectionForm.data.is_enabled}
                                onChange={(checked) => sectionForm.setData('is_enabled', checked)}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setEditingSection(null)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={sectionForm.processing}>
                            <Save className="h-4 w-4" />
                            <span>Simpan</span>
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                open={creatingPage || Boolean(editingPage)}
                onClose={() => {
                    setCreatingPage(false);
                    setEditingPage(null);
                }}
                title={editingPage ? 'Edit Halaman CMS' : 'Buat Halaman CMS Baru'}
            >
                <form onSubmit={submitPage} className="space-y-4">
                    <Input
                        id="page-title"
                        label="Judul Halaman"
                        required
                        value={pageForm.data.title}
                        onChange={(e) => pageForm.setData('title', e.target.value)}
                        error={pageForm.errors.title}
                    />
                    <Input
                        id="page-summary"
                        label="Ringkasan"
                        value={pageForm.data.summary}
                        onChange={(e) => pageForm.setData('summary', e.target.value)}
                    />
                    <Textarea
                        id="page-content"
                        label="Konten Halaman"
                        required
                        value={pageForm.data.content}
                        onChange={(e) => pageForm.setData('content', e.target.value)}
                        error={pageForm.errors.content}
                    />
                    <Select
                        id="page-status"
                        label="Status Publikasi"
                        value={pageForm.data.status}
                        onChange={(e) => pageForm.setData('status', e.target.value as 'draft' | 'published')}
                    >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                    </Select>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setCreatingPage(false);
                                setEditingPage(null);
                            }}
                        >
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={pageForm.processing}>
                            Simpan Halaman
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}

function PrayerCard({ prayer }: { prayer: PrayerSchedule }) {
    const form = useForm({
        adhan_time: prayer.adhan_time,
        iqamah_time: prayer.iqamah_time || '',
        notes: prayer.notes || '',
        is_active: prayer.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(`/admin/cms/prayers/${prayer.id}`, { preserveScroll: true });
    };

    return (
        <Card className="p-5">
            <form onSubmit={submit} className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-dark-green">{prayer.prayer_name}</h3>
                    <Checkbox
                        label="Aktif"
                        checked={form.data.is_active}
                        onChange={(checked) => form.setData('is_active', checked)}
                    />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <Input
                        label="Adzan"
                        value={form.data.adhan_time}
                        onChange={(e) => form.setData('adhan_time', e.target.value)}
                    />
                    <Input
                        label="Iqamah"
                        value={form.data.iqamah_time}
                        onChange={(e) => form.setData('iqamah_time', e.target.value)}
                    />
                </div>
                <Input
                    label="Catatan"
                    value={form.data.notes}
                    onChange={(e) => form.setData('notes', e.target.value)}
                />
                <Button type="submit" variant="outline" size="sm" className="w-full" loading={form.processing}>
                    Simpan Jadwal
                </Button>
            </form>
        </Card>
    );
}
