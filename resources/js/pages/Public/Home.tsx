import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    Clock,
    Compass,
    HeartHandshake,
    Info,
    MapPin,
    MoonStar,
    Sprout,
    Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ShowcaseCard } from '@/components/ui/ShowcaseCard';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type {
    Campaign,
    GalleryItem,
    HomepageSection,
    MosqueEvent,
    PrayerSchedule,
    Program,
} from '@/types';

interface HomeProps {
    sections: Record<string, HomepageSection>;
    orderedSectionKeys: string[];
    prayers: PrayerSchedule[];
    featuredPrograms: Program[];
    upcomingEvents: MosqueEvent[];
    featuredCampaigns: Campaign[];
    latestGalleries: GalleryItem[];
    demoNotice?: string | null;
}

const pillarIcons = [MoonStar, BookOpen, HeartHandshake, Users, Sprout];

export default function Home({
    sections,
    orderedSectionKeys,
    prayers,
    featuredPrograms,
    upcomingEvents,
    featuredCampaigns,
    latestGalleries,
    demoNotice,
}: HomeProps) {
    const { locale, t } = useI18n();
    const renderSection = (key: string) => {
        const sec = sections[key];
        if (!sec) return null;

        switch (key) {
            case 'hero': {
                const content = sec.content as {
                    eyebrow?: string;
                    description?: string;
                    image?: string;
                    secondary_cta_label?: string;
                    secondary_cta_href?: string;
                };
                return (
                    <section
                        key={key}
                        className="relative flex min-h-dvh items-center justify-center overflow-hidden rounded-b-3xl bg-dark-green-900 sm:rounded-b-[2.5rem]"
                    >
                        {/* Full-bleed atmospheric background photograph */}
                        <img
                            src={content.image || '/images/main.jpeg'}
                            alt="Masjid Missi Islam Majalengka"
                            className="absolute inset-0 h-full w-full object-cover object-center"
                        />
                        {/* Dark editorial vignette for crisp text legibility */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />

                        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-24 text-center sm:px-6 sm:py-28 lg:px-8">
                            <div className="mx-auto space-y-5">
                                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[4.25rem] lg:leading-[1.06]">
                                    {t.home.heroHeadline}
                                </h1>

                                <p className="mx-auto max-w-2xl text-base leading-relaxed text-white/85 sm:text-xl">
                                    {locale === 'en' ? t.home.heroDescription : content.description || t.home.heroDescription}
                                </p>

                                <div className="flex flex-col items-center justify-center gap-3 pt-3 sm:flex-row sm:gap-4">
                                    <Button href={sec.cta_href || '/contribute'} variant="terracotta" size="lg" className="w-full sm:w-auto sm:min-w-44">
                                        {t.nav.supportMissi}
                                    </Button>
                                    <Button
                                        href={content.secondary_cta_href || '/programs'}
                                        variant="ghost"
                                        size="lg"
                                        className="w-full border border-white/25 bg-white/10 text-white backdrop-blur-xs hover:bg-white/20 hover:text-white sm:w-auto"
                                    >
                                        <span>{t.nav.exploreMissi}</span>
                                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </section>
                );
            }

            case 'prayer_info':
                return (
                    <section key={key} className="border-b border-grey-border bg-white py-14">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.home.prayerEyebrow}
                                    title={locale === 'en' ? t.home.prayerTitle : sec.title}
                                    subtitle={locale === 'en' ? t.home.prayerSubtitle : sec.subtitle}
                                    action={
                                        sec.cta_href && (
                                            <Button href={sec.cta_href} variant="outline" size="sm">
                                                <span>{t.home.viewAllEvents}</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Button>
                                        )
                                    }
                                />

                                <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                                    {prayers.map((prayer) => (
                                        <div
                                            key={prayer.id}
                                            className="rounded-xl border border-grey-border bg-ivory/60 p-4 transition-colors hover:border-dark-green/40"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-semibold text-dark-green">{prayer.prayer_name}</span>
                                                <Clock className="h-4 w-4 text-terracotta" aria-hidden="true" />
                                            </div>
                                            <p className="mt-2 text-2xl font-bold tracking-tight text-dark-green">
                                                {prayer.adhan_time}
                                            </p>
                                            <p className="mt-1 text-xs text-grey">
                                                {t.home.iqamah} {prayer.iqamah_time || '-'}
                                            </p>
                                            {prayer.notes && (
                                                <p className="mt-2 border-t border-grey-border/60 pt-2 text-[11px] text-grey">
                                                    {prayer.notes}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {demoNotice && (
                                    <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-grey">
                                        <Info className="h-3.5 w-3.5 text-terracotta" />
                                        <span>{demoNotice}</span>
                                    </p>
                                )}
                            </Reveal>
                        </div>
                    </section>
                );

            case 'about_missi': {
                const content = sec.content as {
                    description?: string;
                    history_highlight?: string;
                    image?: string;
                };
                return (
                    <section key={key} className="border-b border-grey-border bg-ivory py-16 lg:py-20">
                        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                            <div className="lg:col-span-5">
                                <Reveal>
                                    <div className="overflow-hidden rounded-2xl border border-grey-border bg-white p-2">
                                        <img
                                            src={content.image || '/images/main.jpeg'}
                                            alt="Arsitektur Masjid Missi Islam"
                                            className="aspect-[4/3] w-full rounded-xl object-cover"
                                        />
                                    </div>
                                </Reveal>
                            </div>
                            <div className="lg:col-span-7 space-y-5">
                                <Reveal delay={0.05}>
                                    <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                                        {t.home.aboutEyebrow}
                                    </p>
                                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-dark-green sm:text-3xl">
                                        {locale === 'en' ? t.about.title : sec.title}
                                    </h2>
                                    <p className="mt-3 text-sm leading-relaxed text-grey sm:text-base">
                                        {locale === 'en' ? t.about.defaultContent : content.description}
                                    </p>
                                    {locale === 'id' && content.history_highlight && (
                                        <blockquote className="mt-4 border-l-2 border-terracotta pl-4 text-sm italic text-dark-green/90">
                                            {content.history_highlight}
                                        </blockquote>
                                    )}
                                    <div className="pt-4">
                                        <Button href={sec.cta_href || '/about'} variant="outline">
                                            <span>{t.home.aboutUsCta}</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </Reveal>
                            </div>
                        </div>
                    </section>
                );
            }

            case 'ecosystem': {
                const pillars = t.home.pillars;
                return (
                    <section key={key} className="border-b border-grey-border bg-white py-16 lg:py-20">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.home.ecosystemEyebrow}
                                    title={locale === 'en' ? t.home.ecosystemTitle : sec.title}
                                    subtitle={t.home.ecosystemSubtitle}
                                    action={
                                        sec.cta_href && (
                                            <Button href={sec.cta_href} variant="secondary" size="sm">
                                                <span>{t.home.explorePillars}</span>
                                            </Button>
                                        )
                                    }
                                />

                                <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                                    {pillars.map((pillar, index) => {
                                        const Icon = pillarIcons[index % pillarIcons.length];
                                        return (
                                            <div
                                                key={pillar.name}
                                                className="flex flex-col justify-between rounded-xl border border-grey-border bg-ivory/45 p-5"
                                            >
                                                <div>
                                                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-dark-green text-white">
                                                        <Icon className="h-5 w-5" aria-hidden="true" />
                                                    </div>
                                                    <h3 className="text-base font-bold text-dark-green">{pillar.name}</h3>
                                                    <p className="mt-2 text-xs leading-relaxed text-grey">
                                                        {pillar.desc}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );
            }

            case 'featured_programs':
                return (
                    <section key={key} className="border-b border-grey-border bg-ivory py-16 lg:py-20">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.home.programsEyebrow}
                                    title={locale === 'en' ? t.home.programsTitle : sec.title}
                                    subtitle={locale === 'en' ? t.home.programsSubtitle : sec.subtitle}
                                    action={
                                        <Button href={sec.cta_href || '/programs'} variant="primary" size="sm">
                                            <span>{t.home.explorePrograms}</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Button>
                                    }
                                />

                                <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                                    {featuredPrograms.map((program, idx) => (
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
                                            featured={idx === 1}
                                            surfaceBg="ivory"
                                        />
                                    ))}
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );

            case 'upcoming_events':
                return (
                    <section key={key} className="border-b border-grey-border bg-white py-16">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.home.eventsEyebrow}
                                    title={locale === 'en' ? t.home.eventsTitle : sec.title}
                                    subtitle={locale === 'en' ? t.home.eventsSubtitle : sec.subtitle}
                                    action={
                                        <Button href={sec.cta_href || '/programs'} variant="outline" size="sm">
                                            <span>{t.home.viewAllEvents}</span>
                                        </Button>
                                    }
                                />

                                <div className="mt-8 divide-y divide-grey-border rounded-xl border border-grey-border bg-ivory/40">
                                    {upcomingEvents.map((ev) => (
                                        <div
                                            key={ev.id}
                                            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge variant="terracotta" className="capitalize">
                                                        {ev.category}
                                                    </Badge>
                                                    <span className="inline-flex items-center gap-1 text-xs text-grey">
                                                        <CalendarDays className="h-3.5 w-3.5" />
                                                        {formatDate(ev.starts_at, locale)}
                                                    </span>
                                                    {ev.location && (
                                                        <span className="inline-flex items-center gap-1 text-xs text-grey">
                                                            <MapPin className="h-3.5 w-3.5" />
                                                            {ev.location}
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-base font-bold text-dark-green">{ev.title}</h3>
                                                {ev.speaker && (
                                                    <p className="text-xs font-medium text-grey">{t.home.speaker}: {ev.speaker}</p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 shrink-0">
                                                <Badge variant="outline" className="capitalize">
                                                    {ev.registration_status === 'info_only' ? t.home.openForAll : ev.registration_status}
                                                </Badge>
                                                <Button href="/programs" variant="secondary" size="sm">
                                                    <span>{t.home.eventDetail}</span>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );

            case 'contribution':
                return (
                    <section key={key} className="border-b border-grey-border bg-ivory py-16 lg:py-20">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.home.contributeEyebrow}
                                    title={locale === 'en' ? t.home.contributeTitle : sec.title}
                                    subtitle={locale === 'en' ? t.home.contributeSubtitle : sec.subtitle}
                                    action={
                                        <Button href={sec.cta_href || '/contribute'} variant="terracotta" size="sm">
                                            <span>{t.home.contributeNow}</span>
                                        </Button>
                                    }
                                />

                                <div className="mt-10 grid gap-6 md:grid-cols-3">
                                    {featuredCampaigns.map((camp) => {
                                        const pct =
                                            camp.target_amount > 0
                                                ? Math.min(100, Math.round((camp.verified_amount / camp.target_amount) * 100))
                                                : 0;
                                        return (
                                            <Card key={camp.id} className="flex flex-col justify-between p-6">
                                                <div>
                                                    <Badge variant="terracotta">{camp.category}</Badge>
                                                    <h3 className="mt-3 text-lg font-bold text-dark-green">{camp.title}</h3>
                                                    <p className="mt-2 text-sm text-grey">{camp.summary}</p>
                                                </div>

                                                <div className="mt-6 space-y-2.5">
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-ivory-dark">
                                                        <div
                                                            className="h-full rounded-full bg-dark-green transition-all"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="font-semibold text-dark-green">
                                                            {t.home.collected}: {formatCurrencyIDR(camp.verified_amount)}
                                                        </span>
                                                        <span className="text-grey">
                                                            {t.home.target}: {formatCurrencyIDR(camp.target_amount)}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-grey">
                                                        {t.home.verifiedNote}
                                                    </p>
                                                    <Button href="/contribute" variant="outline" size="sm" className="w-full mt-2">
                                                        <span>{t.home.contributeBtn}</span>
                                                    </Button>
                                                </div>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );

            case 'latest_activities':
                return (
                    <section key={key} className="border-b border-grey-border bg-white py-16">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.home.galleryEyebrow}
                                    title={locale === 'en' ? t.home.galleryTitle : sec.title}
                                    subtitle={locale === 'en' ? t.home.gallerySubtitle : sec.subtitle}
                                    action={
                                        <Button href={sec.cta_href || '/gallery'} variant="outline" size="sm">
                                            <span>{t.home.openGallery}</span>
                                        </Button>
                                    }
                                />

                                <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                                    {latestGalleries.map((item, idx) => (
                                        <ShowcaseCard
                                            key={item.id}
                                            href="/gallery"
                                            image={item.thumbnail_url || item.media_url}
                                            imageAlt={item.title}
                                            topPill={item.taken_at ? item.taken_at.slice(0, 4) : item.category}
                                            title={item.title}
                                            description={item.caption}
                                            tags={[item.category, item.media_type]}
                                            featured={idx === 1}
                                            surfaceBg="white"
                                        />
                                    ))}
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );

            case 'join_community': {
                const content = sec.content as { description?: string };
                return (
                    <section key={key} className="bg-ivory py-16">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <div className="flex flex-col justify-between gap-6 rounded-2xl border border-dark-green bg-dark-green p-8 text-ivory lg:flex-row lg:items-center lg:p-12">
                                    <div className="max-w-2xl space-y-3">
                                        <p className="text-xs font-semibold uppercase tracking-widest text-soft-green">
                                            {t.home.communityEyebrow}
                                        </p>
                                        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                            {locale === 'en' ? t.home.communityTitle : sec.title}
                                        </h2>
                                        <p className="text-sm leading-relaxed text-ivory/85 sm:text-base">
                                            {locale === 'en' ? t.home.communityDescription : (content.description || sec.subtitle)}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-3 shrink-0">
                                        <Button href={sec.cta_href || '/community'} variant="terracotta" size="lg">
                                            <span>{t.home.joinCommunity}</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );
            }

            default:
                return null;
        }
    };

    return (
        <PublicLayout transparentHeader>
            <Head title={t.home.headTitle} />
            {orderedSectionKeys.map((key) => renderSection(key))}
        </PublicLayout>
    );
}
