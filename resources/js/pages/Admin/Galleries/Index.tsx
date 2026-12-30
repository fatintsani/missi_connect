import React, { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useFeedback } from '@/components/ui/Feedback';
import { FileUpload, Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import type { GalleryItem } from '@/types';

export default function GalleriesAdmin({
    items,
    categories,
}: {
    items: GalleryItem[];
    categories: string[];
}) {
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [mediaTypeFilter, setMediaTypeFilter] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'title'>('newest');

    const filteredItems = useMemo(() => {
        let rows = items;
        if (search.trim()) {
            const q = search.trim().toLowerCase();
            rows = rows.filter(
                (i) =>
                    i.title.toLowerCase().includes(q) ||
                    i.category.toLowerCase().includes(q),
            );
        }
        if (categoryFilter) {
            rows = rows.filter((i) => i.category === categoryFilter);
        }
        if (mediaTypeFilter) {
            rows = rows.filter((i) => i.media_type === mediaTypeFilter);
        }
        if (sortBy === 'title') {
            rows = [...rows].sort((a, b) => a.title.localeCompare(b.title));
        }
        return rows;
    }, [items, search, categoryFilter, mediaTypeFilter, sortBy]);

    const form = useForm<{
        title: string;
        category: string;
        media_type: 'photo' | 'video';
        media_url: string;
        image_file: File | null;
        caption: string;
        taken_at: string;
        status: 'draft' | 'published';
    }>({
        title: '',
        category: categories[0] || 'Worship',
        media_type: 'photo',
        media_url: '',
        image_file: null,
        caption: '',
        taken_at: '',
        status: 'published',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/galleries', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                form.reset();
            },
        });
    };

    const destroy = async (item: GalleryItem) => {
        const confirmed = await confirmDialog({
            title: locale === 'id' ? 'Hapus Item Galeri?' : 'Delete Gallery Item?',
            message:
                locale === 'id'
                    ? `Item "${item.title}" akan dihapus dari galeri.`
                    : `Gallery item "${item.title}" will be removed.`,
            confirmLabel: locale === 'id' ? 'Hapus' : 'Delete',
            cancelLabel: locale === 'id' ? 'Batal' : 'Cancel',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/galleries/${item.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title={t.admin.pagesMeta.galleriesTitle}>
            <Head title={`${t.admin.pagesMeta.galleriesTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.galleriesTitle}
                    description={t.admin.pagesMeta.galleriesDesc}
                    actions={
                        <Button
                            variant="primary"
                            size="icon"
                            onClick={() => setOpen(true)}
                            title={t.admin.addGallery}
                            aria-label={t.admin.addGallery}
                        >
                            <Plus className="h-4 w-4" />
                        </Button>
                    }
                />

                {/* Filter & Search Bar */}
                <div className="flex flex-col gap-3 rounded-xl border border-grey-border bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-grey" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t.table.searchPlaceholder}
                            className="h-9 w-full rounded-lg border border-grey-border bg-white pr-3 pl-8.5 text-xs text-dark-green focus:border-dark-green focus:outline-none"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="min-w-[155px]">
                            <Select
                                aria-label={locale === 'id' ? 'Filter kategori' : 'Filter category'}
                                searchable={categories.length > 6}
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="h-9 py-1.5 text-xs"
                            >
                                <option value="">{locale === 'id' ? 'Semua Kategori' : 'All Categories'}</option>
                                {categories.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        <div className="min-w-[130px]">
                            <Select
                                aria-label={locale === 'id' ? 'Filter tipe media' : 'Filter media type'}
                                searchable={false}
                                value={mediaTypeFilter}
                                onChange={(e) => setMediaTypeFilter(e.target.value)}
                                className="h-9 py-1.5 text-xs"
                            >
                                <option value="">{locale === 'id' ? 'Semua Media' : 'All Media'}</option>
                                <option value="photo">Photo</option>
                                <option value="video">Video</option>
                            </Select>
                        </div>
                        <div className="min-w-[130px]">
                            <Select
                                aria-label={locale === 'id' ? 'Urutkan' : 'Sort by'}
                                searchable={false}
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as 'newest' | 'title')}
                                className="h-9 py-1.5 text-xs"
                            >
                                <option value="newest">{locale === 'id' ? 'Terbaru' : 'Newest'}</option>
                                <option value="title">{locale === 'id' ? 'Judul (A–Z)' : 'Title (A–Z)'}</option>
                            </Select>
                        </div>
                    </div>
                </div>

                {filteredItems.length === 0 ? (
                    <EmptyState
                        variant={search || categoryFilter || mediaTypeFilter ? 'not-found' : 'empty'}
                        title={t.table.emptyTitle}
                        description={t.table.emptyDescription}
                    />
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filteredItems.map((item) => (
                            <Card key={item.id} className="group overflow-hidden">
                                <div className="relative overflow-hidden">
                                    <img
                                        src={item.thumbnail_url || item.media_url}
                                        alt={item.title}
                                        className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute top-2.5 right-2.5">
                                        <Button
                                            variant="danger"
                                            size="icon-sm"
                                            onClick={() => destroy(item)}
                                            title="Hapus Galeri"
                                            aria-label="Hapus Galeri"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="p-3.5 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge variant="soft-green">{item.category}</Badge>
                                        <span className="text-[11px] uppercase text-grey">
                                            {item.media_type}
                                        </span>
                                    </div>
                                    <h3 className="truncate text-sm font-bold text-dark-green">
                                        {item.title}
                                    </h3>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <Modal open={open} onClose={() => setOpen(false)} title="Tambah Dokumentasi Galeri">
                <form onSubmit={submit} className="space-y-4">
                    <Input
                        label="Judul Dokumentasi"
                        required
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        error={form.errors.title}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Kategori"
                            creatable
                            createLabel="Tambah kategori"
                            value={form.data.category}
                            onChange={(e) => form.setData('category', e.target.value)}
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </Select>
                        <Select
                            label="Tipe Media"
                            value={form.data.media_type}
                            onChange={(e) => form.setData('media_type', e.target.value as 'photo' | 'video')}
                        >
                            <option value="photo">Photo</option>
                            <option value="video">Video</option>
                        </Select>
                    </div>
                    <FileUpload
                        label="Upload Gambar (JPG/PNG/WebP, maks 3MB)"
                        accept="image/jpeg,image/png,image/webp"
                        file={form.data.image_file}
                        onChange={(file) => form.setData('image_file', file)}
                        placeholder="Pilih gambar galeri"
                    />
                    <Input
                        label="Atau URL Media"
                        value={form.data.media_url}
                        onChange={(e) => form.setData('media_url', e.target.value)}
                        placeholder="/images/main.jpeg atau URL video"
                    />
                    <Textarea
                        label="Keterangan"
                        value={form.data.caption}
                        onChange={(e) => form.setData('caption', e.target.value)}
                    />
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={form.processing}>
                            Simpan
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
