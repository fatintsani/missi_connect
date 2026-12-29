import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit3, Eye, Plus, Save } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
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
                <div className="flex flex-wrap items-center justify-between gap-3">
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

                    <Button href="/" external variant="secondary" size="sm">
                        <Eye className="h-4 w-4" />
                        <span>{t.admin.previewWebsite}</span>
                    </Button>
                </div>

                {tab === 'sections' && (
                    <div className="grid gap-4">
                        {sections.map((sec) => (
                            <Card key={sec.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant="outline">{t.admin.orderLabel} #{sec.sort_order}</Badge>
                                        <Badge variant={sec.is_enabled ? 'soft-green' : 'muted'}>
                                            {sec.is_enabled ? t.admin.active : t.admin.inactive}
                                        </Badge>
                                        <span className="text-xs font-mono text-grey">{sec.key}</span>
                                    </div>
                                    <h3 className="text-base font-bold text-dark-green">{sec.title}</h3>
                                    {sec.subtitle && <p className="text-xs text-grey">{sec.subtitle}</p>}
                                </div>
                                <Button variant="outline" size="sm" onClick={() => openSectionEdit(sec)}>
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>{t.admin.editSection}</span>
                                </Button>
                            </Card>
                        ))}
                    </div>
                )}

                {tab === 'prayers' && (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {prayers.map((prayer) => (
                            <PrayerCard key={prayer.id} prayer={prayer} />
                        ))}
                    </div>
                )}

                {tab === 'pages' && (
                    <div className="space-y-4">
                        <div className="flex justify-end">
                            <Button variant="primary" size="sm" onClick={openPageCreate}>
                                <Plus className="h-4 w-4" />
                                <span>Buat Halaman Baru</span>
                            </Button>
                        </div>
                        <div className="grid gap-4">
                            {pages.map((page) => (
                                <Card key={page.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant={page.status === 'published' ? 'soft-green' : 'terracotta'}>
                                                {page.status}
                                            </Badge>
                                            <span className="text-xs text-grey">/{page.slug}</span>
                                        </div>
                                        <h3 className="mt-1.5 text-base font-bold text-dark-green">{page.title}</h3>
                                        {page.summary && <p className="text-xs text-grey">{page.summary}</p>}
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => openPageEdit(page)}>
                                        <Edit3 className="h-3.5 w-3.5" />
                                        <span>Edit</span>
                                    </Button>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {tab === 'messages' && (
                    <div className="space-y-4">
                        {messages.map((msg) => (
                            <Card key={msg.id} className="p-5 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h3 className="text-base font-bold text-dark-green">{msg.subject}</h3>
                                        <p className="text-xs text-grey">
                                            {msg.name} · {msg.email} {msg.phone ? `· ${msg.phone}` : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant={msg.status === 'new' ? 'terracotta' : 'soft-green'}>
                                            {msg.status}
                                        </Badge>
                                        <select
                                            value={msg.status}
                                            onChange={(e) =>
                                                router.put(
                                                    `/admin/cms/messages/${msg.id}`,
                                                    { status: e.target.value },
                                                    { preserveScroll: true },
                                                )
                                            }
                                            className="rounded-lg border border-grey-border bg-white px-2.5 py-1 text-xs text-dark-green"
                                        >
                                            <option value="new">New</option>
                                            <option value="read">Read</option>
                                            <option value="replied">Replied</option>
                                        </select>
                                    </div>
                                </div>
                                <p className="text-sm text-grey">{msg.message}</p>
                            </Card>
                        ))}
                    </div>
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
                        <label className="flex items-center gap-2 pt-5 text-sm font-medium text-dark-green cursor-pointer">
                            <input
                                type="checkbox"
                                checked={sectionForm.data.is_enabled}
                                onChange={(e) => sectionForm.setData('is_enabled', e.target.checked)}
                            />
                            <span>Tampilkan di Beranda</span>
                        </label>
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
                    <label className="flex items-center gap-1.5 text-xs text-grey cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(e) => form.setData('is_active', e.target.checked)}
                        />
                        <span>Aktif</span>
                    </label>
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
