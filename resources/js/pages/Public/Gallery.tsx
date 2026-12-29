import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Image as ImageIcon, Video } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ShowcaseCard } from '@/components/ui/ShowcaseCard';
import { useI18n } from '@/i18n';
import { cn, formatDate } from '@/lib/utils';
import type { GalleryItem } from '@/types';

interface GalleryProps {
    items: GalleryItem[];
    filters: { category: string; type: string };
    categories: string[];
}

export default function Gallery({ items, filters, categories }: GalleryProps) {
    const { locale, t } = useI18n();
    const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

    const applyFilter = (category: string, type = filters.type) => {
        router.get(
            '/gallery',
            {
                ...(category ? { category } : {}),
                ...(type ? { type } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <PublicLayout>
            <Head title={t.gallery.headTitle} />

            <section className="border-b border-grey-border bg-white py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.gallery.eyebrow}
                        title={t.gallery.title}
                        subtitle={t.gallery.subtitle}
                    />

                    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => applyFilter('')}
                                className={cn(
                                    'rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer',
                                    !filters.category
                                        ? 'border-dark-green bg-dark-green text-white'
                                        : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory',
                                )}
                            >
                                {t.gallery.all}
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => applyFilter(cat)}
                                    className={cn(
                                        'rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer',
                                        filters.category === cat
                                            ? 'border-dark-green bg-dark-green text-white'
                                            : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory',
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant={!filters.type ? 'primary' : 'outline'}
                                onClick={() => applyFilter(filters.category, '')}
                            >
                                {t.gallery.allMedia}
                            </Button>
                            <Button
                                size="sm"
                                variant={filters.type === 'photo' ? 'primary' : 'outline'}
                                onClick={() => applyFilter(filters.category, 'photo')}
                            >
                                <ImageIcon className="h-3.5 w-3.5" />
                                <span>{t.gallery.photo}</span>
                            </Button>
                            <Button
                                size="sm"
                                variant={filters.type === 'video' ? 'primary' : 'outline'}
                                onClick={() => applyFilter(filters.category, 'video')}
                            >
                                <Video className="h-3.5 w-3.5" />
                                <span>{t.gallery.video}</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-ivory py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {items.length === 0 ? (
                        <EmptyState
                            icon={ImageIcon}
                            title={t.gallery.emptyTitle}
                            description={t.gallery.emptyDesc}
                            action={
                                <Button variant="outline" onClick={() => applyFilter('', '')}>
                                    {t.gallery.showAll}
                                </Button>
                            }
                        />
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {items.map((item, idx) => (
                                <ShowcaseCard
                                    key={item.id}
                                    onClick={() => setActiveItem(item)}
                                    image={item.thumbnail_url || item.media_url}
                                    imageAlt={item.title}
                                    topPill={item.taken_at ? item.taken_at.slice(0, 4) : item.category}
                                    title={item.title}
                                    description={item.caption}
                                    tags={[item.category, item.media_type]}
                                    featured={idx % 3 === 1}
                                    surfaceBg="ivory"
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <Modal
                open={Boolean(activeItem)}
                onClose={() => setActiveItem(null)}
                title={activeItem?.title || t.gallery.title}
                maxWidth="2xl"
            >
                {activeItem && (
                    <div className="space-y-4">
                        <img
                            src={activeItem.media_url}
                            alt={activeItem.title}
                            className="max-h-[60vh] w-full rounded-xl object-cover"
                        />
                        <div className="flex items-center gap-2">
                            <Badge variant="soft-green">{activeItem.category}</Badge>
                            <span className="text-xs text-grey">{formatDate(activeItem.taken_at, locale)}</span>
                        </div>
                        {activeItem.caption && <p className="text-sm text-grey">{activeItem.caption}</p>}
                    </div>
                )}
            </Modal>
        </PublicLayout>
    );
}
