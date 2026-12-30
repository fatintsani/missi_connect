import React from 'react';
import { Head } from '@inertiajs/react';
import { BookOpen, CalendarDays, GraduationCap, Lock, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { useImagePreview } from '@/components/ui/ImagePreview';
import {
    InteractiveImageBentoGallery,
    type BentoGalleryItem,
} from '@/components/ui/InteractiveImageBentoGallery';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ShowcaseCard } from '@/components/ui/ShowcaseCard';
import { useI18n } from '@/i18n';
import type { GalleryItem, Program } from '@/types';

export default function Tpq({
    tpqPrograms,
    tpqGalleries,
}: {
    tpqPrograms: Program[];
    tpqGalleries: GalleryItem[];
}) {
    const { locale, t } = useI18n();
    const { openPreview } = useImagePreview();

    const bentoSpans = [
        'row-span-2 min-h-[29rem]',
        'col-span-2',
        'col-span-1',
        'row-span-2 min-h-[29rem]',
        'col-span-1',
        'col-span-2',
    ];

    const tpqBentoItems: BentoGalleryItem[] = tpqGalleries.map((item, idx) => ({
        id: item.id,
        title: item.title,
        desc: item.caption || '',
        url: item.media_url || item.thumbnail_url || '/images/main.jpeg',
        category: item.category,
        takenAt: item.taken_at,
        mediaType: item.media_type,
        span: bentoSpans[idx % bentoSpans.length],
    }));

    const tpqFeatures = [
        {
            icon: BookOpen,
            title: t.tpq.feature1Title,
            desc: t.tpq.feature1Desc,
            tag: locale === 'id' ? 'Kurikulum' : 'Curriculum',
            bg: 'bg-[#173F35]',
            titleColor: 'text-white',
            descColor: 'text-white/80',
            badgeBg: 'bg-white/15 text-white',
            dot: 'bg-[#A8C5AE]',
            iconColor: 'text-white',
        },
        {
            icon: CalendarDays,
            title: t.tpq.feature2Title,
            desc: t.tpq.feature2Desc,
            tag: locale === 'id' ? 'Jadwal' : 'Schedule',
            bg: 'bg-[#A8C5AE]',
            titleColor: 'text-[#173F35]',
            descColor: 'text-[#173F35]/85',
            badgeBg: 'bg-white/80 text-[#173F35]',
            dot: 'bg-[#173F35]',
            iconColor: 'text-[#173F35]',
        },
        {
            icon: ShieldCheck,
            title: t.tpq.feature3Title,
            desc: t.tpq.feature3Desc,
            tag: locale === 'id' ? 'Pemantauan' : 'Monitoring',
            bg: 'bg-[#C96F4A]',
            titleColor: 'text-white',
            descColor: 'text-white/85',
            badgeBg: 'bg-white/18 text-white',
            dot: 'bg-white',
            iconColor: 'text-white',
        },
    ];

    return (
        <PublicLayout>
            <Head title={t.tpq.headTitle} />

            <section className="pt-10 pb-8 lg:pt-14 lg:pb-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl space-y-3 text-center">
                        <img
                            src="/images/icon/TPQMissiIslam.png"
                            alt=""
                            aria-hidden="true"
                            className="mx-auto h-16 w-16 object-contain"
                        />
                        <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                            {t.tpq.title}
                        </h1>
                        <p className="text-sm leading-relaxed text-grey sm:text-base">
                            {t.tpq.subtitle}
                        </p>
                    </div>

                    <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-6">
                            <button
                                type="button"
                                onClick={() => openPreview('/images/main.jpeg', t.tpq.title)}
                                className="block w-full cursor-zoom-in overflow-hidden rounded-2xl"
                            >
                                <img
                                    src="/images/main.jpeg"
                                    alt={t.tpq.title}
                                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                                />
                            </button>
                        </div>

                        <div className="space-y-6 lg:col-span-6">
                            <div className="space-y-2">
                                <h2 className="text-xl font-bold tracking-tight text-dark-green sm:text-2xl">
                                    {t.tpq.curriculumTitle}
                                </h2>
                                <p className="text-sm leading-relaxed text-grey">
                                    {t.tpq.subtitle}
                                </p>
                            </div>

                            <div className="space-y-4 border-t border-grey-border pt-4">
                                {tpqFeatures.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div key={item.title} className="flex items-start gap-3">
                                            <Icon
                                                className="mt-0.5 h-5 w-5 shrink-0 text-terracotta"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <h3 className="text-sm font-bold text-dark-green">
                                                    {item.title}
                                                </h3>
                                                <p className="mt-0.5 text-xs leading-relaxed text-grey">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <Button href="/tpq/register" variant="terracotta">
                                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                                    <span>{t.tpq.registerBtn}</span>
                                </Button>
                                <Button href="/tpq/portal" variant="primary">
                                    <Lock className="h-4 w-4" aria-hidden="true" />
                                    <span>{t.tpq.parentPortal}</span>
                                </Button>
                                <Button href="/tpq/portal" variant="outline">
                                    <Lock className="h-4 w-4" aria-hidden="true" />
                                    <span>{t.tpq.teacherPortal}</span>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-8 lg:py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal>
                        <SectionHeader
                            eyebrow={t.tpq.curriculumEyebrow}
                            title={t.tpq.curriculumTitle}
                        />
                        <div className="mt-10 grid gap-4 md:grid-cols-3">
                            {tpqFeatures.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.title}
                                        className={`relative flex min-h-[225px] flex-col justify-between overflow-hidden rounded-2xl p-6 ${item.bg}`}
                                    >
                                        <div className="relative z-10 max-w-[90%] space-y-3">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${item.badgeBg}`}
                                            >
                                                <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                                                <span>{item.tag}</span>
                                            </span>
                                            <h3 className={`text-xl font-bold tracking-tight ${item.titleColor}`}>
                                                {item.title}
                                            </h3>
                                            <p className={`text-sm leading-relaxed ${item.descColor}`}>
                                                {item.desc}
                                            </p>
                                        </div>
                                        <Icon
                                            className={`pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 opacity-15 ${item.iconColor}`}
                                            strokeWidth={1.5}
                                            aria-hidden="true"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </Reveal>
                </div>
            </section>

            {(tpqPrograms.length > 0 || tpqGalleries.length > 0) && (
                <section className="py-8 lg:py-10">
                    <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                        {tpqPrograms.length > 0 && (
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.tpq.programsEyebrow}
                                    title={t.tpq.programsTitle}
                                />
                                <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                                    {tpqPrograms.map((prog, idx) => (
                                        <ShowcaseCard
                                            key={prog.id}
                                            href={`/programs/${prog.slug}`}
                                            image={prog.cover_image || '/images/main.jpeg'}
                                            imageAlt={prog.title}
                                            topPill={prog.target_participants || 'TPQ'}
                                            title={prog.title}
                                            description={prog.summary}
                                            tags={[
                                                prog.category,
                                                ...(prog.schedule_text ? [prog.schedule_text] : []),
                                            ]}
                                            featured={idx === 1}
                                            surfaceBg="ivory"
                                        />
                                    ))}
                                </div>
                            </Reveal>
                        )}

                        {tpqGalleries.length > 0 && (
                            <Reveal>
                                <SectionHeader title={t.tpq.galleryTitle} />
                                <div className="-mx-4 mt-8 sm:-mx-6 lg:-mx-8">
                                    <InteractiveImageBentoGallery imageItems={tpqBentoItems} />
                                </div>
                            </Reveal>
                        )}
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
