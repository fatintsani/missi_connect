import React from 'react';
import { Head } from '@inertiajs/react';
import { BookOpen, CalendarDays, GraduationCap, Lock, ShieldCheck, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { GalleryItem, Program } from '@/types';

export default function Tpq({
    tpqPrograms,
    tpqGalleries,
}: {
    tpqPrograms: Program[];
    tpqGalleries: GalleryItem[];
}) {
    const { t } = useI18n();

    return (
        <PublicLayout>
            <Head title={t.tpq.headTitle} />

            <section className="border-b border-grey-border bg-white py-14 lg:py-20">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                    <div className="lg:col-span-7 space-y-5">
                        <Badge variant="soft-green">{t.tpq.badge}</Badge>
                        <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                            {t.tpq.title}
                        </h1>
                        <p className="text-base leading-relaxed text-grey">
                            {t.tpq.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-3 pt-1">
                            <Button href="/contact?subject=TPQ+Student+Registration" variant="terracotta">
                                <GraduationCap className="h-4 w-4" />
                                <span>{t.tpq.registerBtn}</span>
                            </Button>
                            <Button href="/login" variant="primary">
                                <Lock className="h-4 w-4" />
                                <span>{t.tpq.parentPortal}</span>
                            </Button>
                            <Button href="/login" variant="outline">
                                <Lock className="h-4 w-4" />
                                <span>{t.tpq.teacherPortal}</span>
                            </Button>
                        </div>
                    </div>
                    <div className="lg:col-span-5">
                        <div className="overflow-hidden rounded-2xl border border-grey-border bg-ivory p-2">
                            <img
                                src="/images/main.jpeg"
                                alt={t.tpq.badge}
                                className="aspect-[4/3] w-full rounded-xl object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-b border-grey-border bg-ivory py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.tpq.curriculumEyebrow}
                        title={t.tpq.curriculumTitle}
                    />
                    <div className="mt-10 grid gap-5 md:grid-cols-3">
                        <Card className="p-6 space-y-2">
                            <BookOpen className="h-5 w-5 text-terracotta" />
                            <h3 className="text-base font-bold text-dark-green">{t.tpq.feature1Title}</h3>
                            <p className="text-sm text-grey">{t.tpq.feature1Desc}</p>
                        </Card>
                        <Card className="p-6 space-y-2">
                            <CalendarDays className="h-5 w-5 text-terracotta" />
                            <h3 className="text-base font-bold text-dark-green">{t.tpq.feature2Title}</h3>
                            <p className="text-sm text-grey">{t.tpq.feature2Desc}</p>
                        </Card>
                        <Card className="p-6 space-y-2">
                            <ShieldCheck className="h-5 w-5 text-terracotta" />
                            <h3 className="text-base font-bold text-dark-green">{t.tpq.feature3Title}</h3>
                            <p className="text-sm text-grey">{t.tpq.feature3Desc}</p>
                        </Card>
                    </div>
                </div>
            </section>

            <section className="bg-white py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
                    {tpqPrograms.length > 0 && (
                        <div>
                            <SectionHeader eyebrow={t.tpq.programsEyebrow} title={t.tpq.programsTitle} />
                            <div className="mt-6 grid gap-5 md:grid-cols-2">
                                {tpqPrograms.map((prog) => (
                                    <Card key={prog.id} className="p-6">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-terracotta">
                                            <Users className="h-4 w-4" />
                                            <span>{prog.target_participants || 'TPQ Students'}</span>
                                        </div>
                                        <h3 className="mt-2 text-lg font-bold text-dark-green">{prog.title}</h3>
                                        <p className="mt-2 text-sm text-grey">{prog.summary}</p>
                                        <p className="mt-3 text-xs font-medium text-dark-green">{prog.schedule_text}</p>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {tpqGalleries.length > 0 && (
                        <div>
                            <h2 className="text-xl font-bold text-dark-green">{t.tpq.galleryTitle}</h2>
                            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {tpqGalleries.map((item) => (
                                    <div key={item.id} className="overflow-hidden rounded-xl border border-grey-border bg-ivory/40">
                                        <img
                                            src={item.thumbnail_url || item.media_url}
                                            alt={item.title}
                                            className="aspect-[4/3] w-full object-cover"
                                        />
                                        <p className="p-3 text-xs font-medium text-dark-green">{item.title}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
