import React from 'react';
import { Head } from '@inertiajs/react';
import { Handshake, HeartHandshake, Megaphone, Sparkles, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { useImagePreview } from '@/components/ui/ImagePreview';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ShowcaseCard } from '@/components/ui/ShowcaseCard';
import { useI18n } from '@/i18n';
import type { Program } from '@/types';

const divisionIcons = [Megaphone, Users, HeartHandshake, Sparkles];

const divisionThemes = [
    {
        bg: 'bg-[#173F35]',
        title: 'text-white',
        desc: 'text-white/80',
        badgeBg: 'bg-white/15 text-white',
        dot: 'bg-[#A8C5AE]',
        iconColor: 'text-white',
    },
    {
        bg: 'bg-[#A8C5AE]',
        title: 'text-[#173F35]',
        desc: 'text-[#173F35]/85',
        badgeBg: 'bg-white/80 text-[#173F35]',
        dot: 'bg-[#173F35]',
        iconColor: 'text-[#173F35]',
    },
    {
        bg: 'bg-[#C96F4A]',
        title: 'text-white',
        desc: 'text-white/85',
        badgeBg: 'bg-white/18 text-white',
        dot: 'bg-white',
        iconColor: 'text-white',
    },
    {
        bg: 'bg-[#215447]',
        title: 'text-white',
        desc: 'text-white/80',
        badgeBg: 'bg-white/15 text-white',
        dot: 'bg-[#A8C5AE]',
        iconColor: 'text-white',
    },
];

export default function Community({ communityPrograms }: { communityPrograms: Program[] }) {
    const { locale, t } = useI18n();
    const { openPreview } = useImagePreview();

    return (
        <PublicLayout>
            <Head title={t.community.headTitle} />

            <section className="pt-10 pb-8 lg:pt-14 lg:pb-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl space-y-3 text-center">
                        <img
                            src="/images/icon/KomunitasdanRelawan.png"
                            alt=""
                            aria-hidden="true"
                            className="mx-auto h-16 w-16 object-contain"
                        />
                        <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                            {t.community.title}
                        </h1>
                        <p className="text-sm leading-relaxed text-grey sm:text-base">
                            {t.community.subtitle}
                        </p>
                    </div>

                    <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-6">
                            <button
                                type="button"
                                onClick={() => openPreview('/images/main.jpeg', t.community.title)}
                                className="block w-full cursor-zoom-in overflow-hidden rounded-2xl"
                            >
                                <img
                                    src="/images/main.jpeg"
                                    alt={t.community.title}
                                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                                />
                            </button>
                        </div>

                        <div className="space-y-6 lg:col-span-6">
                            <div className="space-y-2">
                                <h2 className="text-xl font-bold tracking-tight text-dark-green sm:text-2xl">
                                    {t.community.divisionsTitle}
                                </h2>
                                <p className="text-sm leading-relaxed text-grey">
                                    {t.community.divisionsSubtitle}
                                </p>
                            </div>

                            <div className="space-y-4 border-t border-grey-border pt-4">
                                {t.community.divisions.slice(0, 3).map((div, idx) => {
                                    const divImages = [
                                        '/images/icon/MissiCommunity.png',
                                        '/images/icon/KomunitasdanRelawan.png',
                                        '/images/icon/MissiCare.png',
                                    ];
                                    return (
                                        <div key={div.name} className="flex items-start gap-3.5">
                                            <img
                                                src={divImages[idx % divImages.length]}
                                                alt=""
                                                aria-hidden="true"
                                                loading="lazy"
                                                className="mt-0.5 h-8 w-8 shrink-0 object-contain"
                                            />
                                            <div>
                                                <h3 className="text-sm font-bold text-dark-green">
                                                    {div.name}
                                                </h3>
                                                <p className="mt-0.5 text-xs leading-relaxed text-grey">
                                                    {div.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <Button href="/community/apply?mode=community" variant="primary">
                                    {t.community.joinBtn}
                                </Button>
                                <Button href="/community/apply?mode=volunteer" variant="terracotta">
                                    {t.community.volunteerBtn}
                                </Button>
                                <Button href="/community/apply?mode=collaborate" variant="outline">
                                    <Handshake className="h-4 w-4" aria-hidden="true" />
                                    <span>{t.community.collaborateBtn}</span>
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
                            eyebrow={t.community.divisionsEyebrow}
                            title={t.community.divisionsTitle}
                            subtitle={t.community.divisionsSubtitle}
                        />
                        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {t.community.divisions.map((div, idx) => {
                                const Icon = divisionIcons[idx % divisionIcons.length];
                                const theme = divisionThemes[idx % divisionThemes.length];
                                return (
                                    <div
                                        key={div.name}
                                        className={`relative flex min-h-[225px] flex-col justify-between overflow-hidden rounded-2xl p-6 ${theme.bg}`}
                                    >
                                        <div className="relative z-10 max-w-[90%] space-y-3">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${theme.badgeBg}`}
                                            >
                                                <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                                                <span>{locale === 'id' ? 'Divisi' : 'Division'}</span>
                                            </span>
                                            <h3 className={`text-xl font-bold tracking-tight ${theme.title}`}>
                                                {div.name}
                                            </h3>
                                            <p className={`text-sm leading-relaxed ${theme.desc}`}>
                                                {div.desc}
                                            </p>
                                        </div>
                                        <Icon
                                            className={`pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 opacity-15 ${theme.iconColor}`}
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

            {communityPrograms.length > 0 && (
                <section className="py-8 lg:py-10">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <Reveal>
                            <SectionHeader
                                eyebrow={t.community.programsEyebrow}
                                title={t.community.programsTitle}
                            />
                            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                                {communityPrograms.map((prog, idx) => (
                                    <ShowcaseCard
                                        key={prog.id}
                                        href={`/programs/${prog.slug}`}
                                        image={prog.cover_image || '/images/main.jpeg'}
                                        imageAlt={prog.title}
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
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
