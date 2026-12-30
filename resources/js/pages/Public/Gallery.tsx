import React from 'react';
import { Head, router } from '@inertiajs/react';
import { Image as ImageIcon, Video } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
    InteractiveImageBentoGallery,
    type BentoGalleryItem,
} from '@/components/ui/InteractiveImageBentoGallery';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { GalleryItem } from '@/types';

interface GalleryProps {
    items: GalleryItem[];
    filters: { category: string; type: string };
    categories: string[];
}

export default function Gallery({ items, filters, categories }: GalleryProps) {
    const { t } = useI18n();

    const bentoSpans = [
        'row-span-2 min-h-[29rem]',
        'col-span-1',
        'col-span-2',
        'col-span-1',
        'row-span-2 min-h-[29rem]',
        'col-span-2',
    ];

    const bentoItems: BentoGalleryItem[] = items.map((item, idx) => ({
        id: item.id,
        title: item.title,
        desc: item.caption || '',
        url: item.media_url || item.thumbnail_url || '/images/main.jpeg',
        category: item.category,
        takenAt: item.taken_at,
        mediaType: item.media_type,
        span: bentoSpans[idx % bentoSpans.length],
    }));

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

            <section className="pt-8 pb-6 lg:pt-10 lg:pb-8">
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

            <section className="py-8 lg:py-10">
                {items.length === 0 ? (
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <EmptyState
                            variant={filters.category || filters.type ? 'not-found' : 'empty'}
                            title={t.gallery.emptyTitle}
                            description={t.gallery.emptyDesc}
                            action={
                                <Button variant="outline" onClick={() => applyFilter('', '')}>
                                    {t.gallery.showAll}
                                </Button>
                            }
                        />
                    </div>
                ) : (
                    <div className="mx-auto max-w-7xl">
                        <InteractiveImageBentoGallery imageItems={bentoItems} />
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}
