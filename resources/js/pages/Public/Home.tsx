import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ArrowRight, Info } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { AgendaList } from '@/components/ui/AgendaList';
import { Button } from '@/components/ui/Button';
import { CampaignCard } from '@/components/ui/CampaignCard';
import { FaqSection } from '@/components/ui/FaqSection';
import { useImagePreview } from '@/components/ui/ImagePreview';
import {
    InteractiveImageBentoGallery,
    type BentoGalleryItem,
} from '@/components/ui/InteractiveImageBentoGallery';
import { PillarsGrid } from '@/components/ui/PillarsGrid';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ShowcaseCard } from '@/components/ui/ShowcaseCard';
import { useI18n } from '@/i18n';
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
    prayerMeta?: {
        source: 'api' | 'fallback';
        location: string;
        date_label: string;
    };
    featuredPrograms: Program[];
    upcomingEvents: MosqueEvent[];
    featuredCampaigns: Campaign[];
    latestGalleries: GalleryItem[];
    demoNotice?: string | null;
}

function formatPrayerCountdown(
    prayerName: string,
    adhanTime: string,
    now: Date,
    locale: 'id' | 'en',
    isTomorrow = false,
): string {
    const parts = adhanTime.split(':').map((n) => parseInt(n, 10));
    if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
        return adhanTime;
    }

    const targetMinutes = parts[0] * 60 + parts[1];
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const diff = isTomorrow ? 24 * 60 - nowMinutes + targetMinutes : targetMinutes - nowMinutes;

    if (diff === 0) {
        return locale === 'id'
            ? `Sedang masuk waktu adzan ${prayerName}`
            : `${prayerName} adhan time now`;
    }

    if (diff < 0) {
        return locale === 'id' ? 'Waktu adzan sudah lewat' : 'Adhan time passed';
    }

    const hours = Math.floor(diff / 60);
    const mins = diff % 60;

    if (locale === 'id') {
        if (hours === 0) return `${mins} menit lagi menuju adzan ${prayerName}`;
        if (mins === 0) return `${hours} jam lagi menuju adzan ${prayerName}`;
        return `${hours} jam ${mins} menit lagi menuju adzan ${prayerName}`;
    }

    if (hours === 0) return `${mins} min${mins > 1 ? 's' : ''} until ${prayerName} adhan`;
    if (mins === 0) return `${hours} hr${hours > 1 ? 's' : ''} until ${prayerName} adhan`;
    return `${hours}h ${mins}m until ${prayerName} adhan`;
}

export default function Home({
    sections,
    orderedSectionKeys,
    prayers,
    prayerMeta,
    featuredPrograms,
    upcomingEvents,
    featuredCampaigns,
    latestGalleries,
}: HomeProps) {
    const { locale, t } = useI18n();
    const { openPreview } = useImagePreview();
    const [now, setNow] = useState<Date>(() => new Date());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 30000);
        return () => window.clearInterval(timer);
    }, []);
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
                        className="relative flex min-h-dvh items-center justify-center overflow-hidden rounded-b-3xl bg-dark-green-900 pt-[76px] sm:rounded-b-[2.5rem]"
                    >
                        {/* Full-bleed atmospheric background photograph */}
                        <img
                            src={content.image || '/images/main.jpeg'}
                            alt="Masjid Missi Islam Majalengka"
                            className="absolute inset-0 h-full w-full object-cover object-center"
                        />
                        {/* Dark editorial vignette for crisp text legibility */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />

                        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-12 text-center sm:px-6 lg:px-8">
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

            case 'prayer_info': {
                const prayerStyles = [
                    { bg: 'bg-[#173F35]', title: 'text-white', sub: 'text-white/75' },
                    { bg: 'bg-[#A8C5AE]', title: 'text-[#173F35]', sub: 'text-[#173F35]/80' },
                    { bg: 'bg-[#C96F4A]', title: 'text-white', sub: 'text-white/80' },
                    { bg: 'bg-[#215447]', title: 'text-white', sub: 'text-white/75' },
                    { bg: 'bg-[#EAE3D3] border border-[#CFC5AE]', title: 'text-[#173F35]', sub: 'text-[#173F35]/75' },
                ];

                return (
                    <section key={key} className="py-8 lg:py-10">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <SectionHeader
                                    eyebrow={t.home.prayerEyebrow}
                                    title={locale === 'en' ? t.home.prayerTitle : sec.title}
                                    subtitle={
                                        prayerMeta
                                            ? `${prayerMeta.location} · ${prayerMeta.date_label}`
                                            : (locale === 'en' ? t.home.prayerSubtitle : sec.subtitle)
                                    }
                                />

                                <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                                    {prayers.map((prayer, idx) => {
                                        const st = prayerStyles[idx % prayerStyles.length];
                                        const lastPrayer = prayers[prayers.length - 1];
                                        const lastParts = (lastPrayer?.adhan_time || '23:59')
                                            .split(':')
                                            .map((n) => parseInt(n, 10));
                                        const lastMinutes =
                                            (lastParts[0] || 23) * 60 + (lastParts[1] || 59);
                                        const nowMinutes = now.getHours() * 60 + now.getMinutes();
                                        const isTomorrowSubuh = idx === 0 && nowMinutes > lastMinutes;

                                        return (
                                            <div
                                                key={prayer.id}
                                                className={`flex flex-col justify-between rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5 ${st.bg}`}
                                            >
                                                <p className={`text-sm font-semibold ${st.title}`}>
                                                    {prayer.prayer_name}
                                                </p>

                                                <div className="mt-4">
                                                    <p className={`text-3xl font-bold tracking-tight ${st.title}`}>
                                                        {prayer.adhan_time}
                                                    </p>
                                                    <p className={`mt-1 text-xs font-medium leading-snug ${st.sub}`}>
                                                        {formatPrayerCountdown(
                                                            prayer.prayer_name,
                                                            prayer.adhan_time,
                                                            now,
                                                            locale,
                                                            isTomorrowSubuh,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-grey">
                                    <Info className="h-3.5 w-3.5 text-terracotta" />
                                    <span>
                                        {prayerMeta?.source === 'api'
                                            ? t.home.prayerSourceApi
                                            : t.home.prayerSourceFallback}
                                    </span>
                                </p>
                            </Reveal>
                        </div>
                    </section>
                );
            }

            case 'about_missi': {
                const content = sec.content as {
                    description?: string;
                    image?: string;
                };
                const highlights =
                    locale === 'id'
                        ? [
                              {
                                  image: '/images/icon/MissiWorship.png',
                                  title: 'Ibadah yang Khusyuk & Terbuka',
                                  desc: 'Ruang shalat utama berarsitektur terbuka yang nyaman bagi keluarga, pelajar, dan musafir.',
                              },
                              {
                                  image: '/images/icon/TPQMissiIslam.png',
                                  title: 'Pendidikan Al-Qur\'an Terstruktur',
                                  desc: 'Kelas TPQ sore untuk anak dan pembinaan tahsin rutin bagi jamaah dewasa.',
                              },
                              {
                                  image: '/images/icon/DonasidanWakaf.png',
                                  title: 'Gotong Royong & Aksi Sosial',
                                  desc: 'Digerakkan oleh kepedulian jamaah melalui program Jum\'at Berbagi dan pemberdayaan.',
                              },
                          ]
                        : [
                              {
                                  image: '/images/icon/MissiWorship.png',
                                  title: 'Welcoming Space for Worship',
                                  desc: 'An open-air prayer hall designed for families, students, and travelers in Majalengka.',
                              },
                              {
                                  image: '/images/icon/TPQMissiIslam.png',
                                  title: 'Structured Qur\'an Learning',
                                  desc: 'Afternoon TPQ classes for children alongside regular adult study circles.',
                              },
                              {
                                  image: '/images/icon/DonasidanWakaf.png',
                                  title: 'Community Care & Mutual Support',
                                  desc: 'Powered by congregational solidarity through weekly meals and neighborhood outreach.',
                              },
                          ];

                return (
                    <section key={key} className="py-9 lg:py-12">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <div className="mx-auto max-w-2xl text-center space-y-3">
                                    <img
                                        src="/images/icon/TentangMasjidMissi.png"
                                        alt=""
                                        aria-hidden="true"
                                        loading="lazy"
                                        className="mx-auto h-16 w-16 object-contain"
                                    />
                                    <h2 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                                        {locale === 'en' ? t.about.title : 'Tentang Masjid Missi Islam'}
                                    </h2>
                                    <p className="text-sm leading-relaxed text-grey sm:text-base">
                                        {locale === 'en' ? t.about.defaultContent : content.description}
                                    </p>
                                </div>

                                <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                                    <div className="lg:col-span-6">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openPreview(
                                                    content.image || '/images/main.jpeg',
                                                    locale === 'en' ? t.about.title : 'Masjid Missi Islam Majalengka',
                                                )
                                            }
                                            className="block w-full cursor-zoom-in overflow-hidden rounded-2xl"
                                        >
                                            <img
                                                src={content.image || '/images/main.jpeg'}
                                                alt="Arsitektur Masjid Missi Islam"
                                                className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                                            />
                                        </button>
                                    </div>

                                    <div className="lg:col-span-6 space-y-6">
                                        <div className="space-y-2">
                                            <h3 className="text-2xl font-bold tracking-tight text-dark-green">
                                                {locale === 'en'
                                                    ? 'A Mosque Built for Worship, Learning, and Growth'
                                                    : sec.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed text-grey">
                                                {locale === 'en'
                                                    ? 'Built through community cooperation to serve families, students, and neighbors across Majalengka.'
                                                    : 'Dibangun atas semangat gotong royong jamaah untuk menciptakan masjid yang inklusif bagi keluarga, pelajar, dan musafir.'}
                                            </p>
                                        </div>

                                        <div className="space-y-4">
                                            {highlights.map((item) => (
                                                <div key={item.title} className="flex items-start gap-3.5">
                                                    <img
                                                        src={item.image}
                                                        alt=""
                                                        aria-hidden="true"
                                                        loading="lazy"
                                                        className="mt-0.5 h-8 w-8 shrink-0 object-contain"
                                                    />
                                                    <div>
                                                        <h4 className="text-sm font-bold text-dark-green">
                                                            {item.title}
                                                        </h4>
                                                        <p className="mt-0.5 text-xs leading-relaxed text-grey sm:text-sm">
                                                            {item.desc}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="pt-2">
                                            <Button href={sec.cta_href || '/about'} variant="outline">
                                                <span>{t.home.aboutUsCta}</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );
            }

            case 'ecosystem': {
                return (
                    <section key={key} className="py-8 lg:py-10">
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

                                <PillarsGrid />
                            </Reveal>
                        </div>
                    </section>
                );
            }

            case 'featured_programs':
                return (
                    <section key={key} className="py-8 lg:py-10">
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
                    <section key={key} className="py-8 lg:py-10">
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

                                <div className="mt-8">
                                    <AgendaList events={upcomingEvents} />
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );

            case 'contribution':
                return (
                    <section key={key} className="py-8 lg:py-10">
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
                                    {featuredCampaigns.map((camp) => (
                                        <CampaignCard key={camp.id} campaign={camp} href="/contribute" />
                                    ))}
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );

            case 'latest_activities': {
                const bentoSpans = [
                    'row-span-2 min-h-[29rem]',
                    'col-span-2',
                    'col-span-1',
                    'row-span-2 min-h-[29rem]',
                    'col-span-1',
                    'col-span-2',
                ];
                const galleryBentoItems: BentoGalleryItem[] = latestGalleries.map((item, idx) => ({
                    id: item.id,
                    title: item.title,
                    desc: item.caption || '',
                    url: item.media_url || item.thumbnail_url || '/images/main.jpeg',
                    category: item.category,
                    takenAt: item.taken_at,
                    mediaType: item.media_type,
                    span: bentoSpans[idx % bentoSpans.length],
                }));

                return (
                    <section key={key} className="py-8 lg:py-10">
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

                                <div className="-mx-4 mt-8 sm:-mx-6 lg:-mx-8">
                                    <InteractiveImageBentoGallery imageItems={galleryBentoItems} />
                                </div>
                            </Reveal>
                        </div>
                    </section>
                );
            }

            case 'join_community': {
                const content = sec.content as { description?: string };
                return (
                    <section key={key} className="py-8 lg:py-10">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <Reveal>
                                <div className="flex flex-col justify-between gap-6 rounded-2xl border border-dark-green bg-dark-green p-8 text-ivory lg:flex-row lg:items-center lg:p-12">
                                    <div className="flex max-w-2xl items-start gap-5">
                                        <img
                                            src="/images/icon/KomunitasdanRelawan.png"
                                            alt=""
                                            aria-hidden="true"
                                            loading="lazy"
                                            className="hidden h-20 w-20 shrink-0 object-contain sm:block"
                                        />
                                        <div className="space-y-3">
                                            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                                {locale === 'en' ? t.home.communityTitle : sec.title}
                                            </h2>
                                            <p className="text-sm leading-relaxed text-ivory/85 sm:text-base">
                                                {locale === 'en' ? t.home.communityDescription : (content.description || sec.subtitle)}
                                            </p>
                                        </div>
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
            <FaqSection />
        </PublicLayout>
    );
}
