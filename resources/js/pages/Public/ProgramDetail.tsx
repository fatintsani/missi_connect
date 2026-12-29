import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Clock, MapPin, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type { GalleryItem, MosqueEvent, Program } from '@/types';

interface ProgramDetailProps {
    program: Program;
    relatedEvents: MosqueEvent[];
    galleries: GalleryItem[];
}

export default function ProgramDetail({ program, relatedEvents, galleries }: ProgramDetailProps) {
    const { locale, t } = useI18n();

    return (
        <PublicLayout>
            <Head title={`${program.title} | ${t.nav.programs}`} />

            <section className="border-b border-grey-border bg-white py-10">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/programs"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-grey hover:text-dark-green"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t.programs.backToList}</span>
                    </Link>

                    <div className="mt-6 grid gap-8 lg:grid-cols-12">
                        <div className="lg:col-span-7 space-y-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="soft-green">{program.category}</Badge>
                                <Badge variant="terracotta" className="capitalize">
                                    {t.programs.statusLabel}: {program.registration_status}
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                                {program.title}
                            </h1>
                            <p className="text-base leading-relaxed text-grey">{program.summary}</p>
                        </div>
                        <div className="lg:col-span-5">
                            <div className="overflow-hidden rounded-2xl border border-grey-border bg-ivory p-2">
                                <img
                                    src={program.cover_image || '/images/main.jpeg'}
                                    alt={program.title}
                                    className="aspect-[4/3] w-full rounded-xl object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-ivory py-12">
                <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                    <div className="lg:col-span-8 space-y-6">
                        <Card className="p-7 space-y-4">
                            <h2 className="text-xl font-bold text-dark-green">{t.programs.descTitle}</h2>
                            <p className="whitespace-pre-line text-sm leading-relaxed text-grey">
                                {program.description}
                            </p>

                            {program.objectives && (
                                <div className="border-t border-grey-border pt-5">
                                    <h3 className="text-base font-bold text-dark-green">{t.programs.objectivesTitle}</h3>
                                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-grey">
                                        {program.objectives}
                                    </p>
                                </div>
                            )}
                        </Card>

                        {relatedEvents.length > 0 && (
                            <Card className="p-7 space-y-4">
                                <h2 className="text-lg font-bold text-dark-green">{t.programs.relatedEventsTitle}</h2>
                                <div className="space-y-3">
                                    {relatedEvents.map((ev) => (
                                        <div key={ev.id} className="rounded-lg border border-grey-border p-4">
                                            <p className="font-semibold text-dark-green">{ev.title}</p>
                                            <p className="mt-1 text-xs text-grey">
                                                {formatDate(ev.starts_at, locale)} · {ev.location}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}

                        {galleries.length > 0 && (
                            <div className="space-y-3">
                                <h2 className="text-lg font-bold text-dark-green">{t.programs.galleryTitle}</h2>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    {galleries.map((item) => (
                                        <div key={item.id} className="overflow-hidden rounded-xl border border-grey-border bg-white">
                                            <img
                                                src={item.thumbnail_url || item.media_url}
                                                alt={item.title}
                                                className="aspect-[4/3] w-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-4 space-y-5">
                        <Card className="p-6 space-y-4">
                            <h3 className="text-base font-bold text-dark-green">{t.programs.executionTitle}</h3>
                            <ul className="space-y-3 text-sm text-grey">
                                {program.schedule_text && (
                                    <li className="flex items-start gap-2.5">
                                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                        <span>{program.schedule_text}</span>
                                    </li>
                                )}
                                {program.location && (
                                    <li className="flex items-start gap-2.5">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                        <span>{program.location}</span>
                                    </li>
                                )}
                                {program.target_participants && (
                                    <li className="flex items-start gap-2.5">
                                        <Users className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                        <span>{program.target_participants}</span>
                                    </li>
                                )}
                                <li className="flex items-start gap-2.5">
                                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                    <span className="capitalize">
                                        {t.programs.regStatusLabel}: {program.registration_status}
                                    </span>
                                </li>
                            </ul>

                            <div className="border-t border-grey-border pt-4">
                                <Button
                                    href={`/contact?subject=${encodeURIComponent(`Program Registration: ${program.title}`)}`}
                                    variant="terracotta"
                                    className="w-full"
                                >
                                    {t.programs.registerNow}
                                </Button>
                                <p className="mt-2 text-center text-[11px] text-grey">
                                    {t.programs.registerNote}
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
