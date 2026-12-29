import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { CalendarDays, Compass, MapPin, Search } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ShowcaseCard } from '@/components/ui/ShowcaseCard';
import { useI18n } from '@/i18n';
import { cn, formatDate } from '@/lib/utils';
import type { MosqueEvent, Program } from '@/types';

interface ProgramsProps {
    programs: Program[];
    events: MosqueEvent[];
    filters: { category: string; search: string };
    categories: string[];
}

export default function Programs({ programs, events, filters, categories }: ProgramsProps) {
    const { locale, t } = useI18n();
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = (category: string, searchQuery = search) => {
        router.get(
            '/programs',
            {
                ...(category ? { category } : {}),
                ...(searchQuery ? { search: searchQuery } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilter(filters.category, search);
    };

    return (
        <PublicLayout>
            <Head title={t.programs.headTitle} />

            <section className="border-b border-grey-border bg-white py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.programs.eyebrow}
                        title={t.programs.title}
                        subtitle={t.programs.subtitle}
                    />

                    <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => applyFilter('')}
                                className={cn(
                                    'rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
                                    !filters.category
                                        ? 'border-dark-green bg-dark-green text-white'
                                        : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory',
                                )}
                            >
                                {t.programs.allCategories}
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => applyFilter(cat)}
                                    className={cn(
                                        'rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
                                        filters.category === cat
                                            ? 'border-dark-green bg-dark-green text-white'
                                            : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory',
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 lg:w-auto">
                            <div className="relative flex-1 lg:w-64">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-grey" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder={t.programs.searchPlaceholder}
                                    className="h-10 w-full rounded-lg border border-grey-border bg-white pl-9 pr-3 text-sm text-dark-green focus:border-dark-green focus:outline-none"
                                />
                            </div>
                            <Button type="submit" variant="outline" size="md" className="shrink-0">
                                {t.programs.searchBtn}
                            </Button>
                        </form>
                    </div>
                </div>
            </section>

            <section className="border-b border-grey-border bg-ivory py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {programs.length === 0 ? (
                        <EmptyState
                            icon={Compass}
                            title={t.programs.emptyTitle}
                            description={t.programs.emptyDesc}
                            action={
                                <Button variant="outline" onClick={() => applyFilter('', '')}>
                                    {t.programs.resetFilter}
                                </Button>
                            }
                        />
                    ) : (
                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {programs.map((program, idx) => (
                                <ShowcaseCard
                                    key={program.id}
                                    href={`/programs/${program.slug}`}
                                    image={program.cover_image || '/images/main.jpeg'}
                                    imageAlt={program.title}
                                    topPill={program.registration_status.toUpperCase()}
                                    title={program.title}
                                    description={program.summary}
                                    tags={[
                                        program.category,
                                        program.schedule_text || 'Masjid Missi',
                                    ]}
                                    featured={idx % 3 === 1}
                                    surfaceBg="ivory"
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="bg-white py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.programs.eventsEyebrow}
                        title={t.programs.eventsTitle}
                        subtitle={t.programs.eventsSubtitle}
                    />
                    <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {events.map((ev) => (
                            <Card key={ev.id} className="p-5">
                                <Badge variant="terracotta" className="capitalize">
                                    {ev.category}
                                </Badge>
                                <h3 className="mt-3 text-base font-bold text-dark-green">{ev.title}</h3>
                                {ev.description && <p className="mt-1.5 text-xs text-grey">{ev.description}</p>}
                                <div className="mt-4 space-y-1.5 border-t border-grey-border pt-3 text-xs text-grey">
                                    <p className="flex items-center gap-1.5">
                                        <CalendarDays className="h-3.5 w-3.5 text-dark-green" />
                                        <span>{formatDate(ev.starts_at, locale)}</span>
                                    </p>
                                    {ev.location && (
                                        <p className="flex items-center gap-1.5">
                                            <MapPin className="h-3.5 w-3.5 text-dark-green" />
                                            <span>{ev.location}</span>
                                        </p>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
