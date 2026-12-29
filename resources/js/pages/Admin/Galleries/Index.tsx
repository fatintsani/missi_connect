import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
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
        <AdminLayout title={t.admin.galleriesTitle}>
            <Head title={`${t.admin.galleriesTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <p className="text-sm text-grey">{t.admin.galleriesDesc}</p>
                    <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
                        <Plus className="h-4 w-4" />
                        <span>{t.admin.addGallery}</span>
                    </Button>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <Card key={item.id} className="overflow-hidden">
                            <img
                                src={item.thumbnail_url || item.media_url}
                                alt={item.title}
                                className="aspect-[16/10] w-full object-cover"
                            />
                            <div className="p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <Badge variant="soft-green">{item.category}</Badge>
                                    <Badge variant="outline">{item.media_type}</Badge>
                                </div>
                                <h3 className="text-sm font-bold text-dark-green">{item.title}</h3>
                                <div className="flex justify-end pt-2">
                                    <Button variant="danger" size="sm" onClick={() => destroy(item)}>
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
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
                    <div>
                        <label className="block text-sm font-medium text-dark-green mb-1">
                            Upload Gambar (JPG/PNG/WebP, maks 3MB)
                        </label>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => form.setData('image_file', e.target.files?.[0] || null)}
                            className="text-xs text-grey"
                        />
                    </div>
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
