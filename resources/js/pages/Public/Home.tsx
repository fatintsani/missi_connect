import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ArrowRight, Info } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { AgendaList } from '@/components/ui/AgendaList';
import { Button } from '@/components/ui/Button';
import { CampaignCard } from '@/components/ui/CampaignCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { FaqSection } from '@/components/ui/FaqSection';
import { useImagePreview } from '@/components/ui/ImagePreview';
import {
    InteractiveImageBentoGallery,
    type BentoGalleryItem,
} from '@/components/ui/InteractiveImageBentoGallery';
import { PillarsGrid } from '@/components/ui/PillarsGrid';
import { QuoteShowcaseSection } from '@/components/ui/QuoteShowcaseSection';
import { RichTextContent } from '@/components/ui/RichTextContent';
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

const DEFAULT_SECTION_ORDER = [
    'hero',
    'prayer_info',
    'about_missi',
    'ecosystem',
    'featured_programs',
    'upcoming_events',
    'contribution',
    'latest_activities',
    'join_community',
];

const DEFAULT_SECTIONS: Record<string, HomepageSection> = {
    hero: {
        id: 0,
        key: 'hero',
        title: 'More Than a Mosque, A Place to Grow.',
        subtitle: 'Ekosistem Digital Masjid Missi Islam Majalengka',
        content: {
            eyebrow: 'Masjid Missi Islam Majalengka',
            description:
                'Ruang ibadah yang hangat, pusat pembelajaran Al-Qur\'an, gerakan kepedulian sosial, dan rumah bertumbuh bagi generasi muda Majalengka.',
            image: '/images/main.jpeg',
            secondary_cta_label: 'Explore Missi',
            secondary_cta_href: '/programs',
        },
        is_enabled: true,
        sort_order: 1,
        cta_label: 'Support Missi',
        cta_href: '/contribute',
    },
    prayer_info: {
        id: 0,
        key: 'prayer_info',
        title: 'Jadwal Ibadah & Kajian Terdekat',
        subtitle: 'Informasi waktu shalat berjamaah dan majelis ilmu',
        content: {},
        is_enabled: true,
        sort_order: 2,
        cta_label: 'Lihat Semua Agenda',
        cta_href: '/programs',
    },
    about_missi: {
        id: 0,
        key: 'about_missi',
        title: 'Menghadirkan Masjid sebagai Pusat Peradaban yang Ramah & Terbuka',
        subtitle: 'Tentang Masjid Missi Islam Majalengka',
        content: {
            description:
                'Berdiri di tengah masyarakat Majalengka dengan arsitektur terbuka dan hangat, Masjid Missi Islam memadukan kekhusyukan ibadah, pendidikan TPQ, pemberdayaan pemuda, dan aksi sosial yang terukur.',
            image: '/images/main.jpeg',
        },
        is_enabled: true,
        sort_order: 3,
        cta_label: 'Tentang Kami',
        cta_href: '/about',
    },
    ecosystem: {
        id: 0,
        key: 'ecosystem',
        title: 'Ekosistem Missi: Lima Pilar Pelayanan',
        subtitle: 'ONE ECOSYSTEM. MULTIPLE SERVICES. ONE PURPOSE.',
        content: {},
        is_enabled: true,
        sort_order: 4,
        cta_label: 'Jelajahi Pilar',
        cta_href: '/about',
    },
    featured_programs: {
        id: 0,
        key: 'featured_programs',
        title: 'Program Unggulan Ekosistem',
        subtitle: 'Dirancang untuk menghadirkan manfaat nyata bagi seluruh lapisan jamaah.',
        content: {},
        is_enabled: true,
        sort_order: 5,
        cta_label: 'Explore Programs',
        cta_href: '/programs',
    },
    upcoming_events: {
        id: 0,
        key: 'upcoming_events',
        title: 'Agenda & Kajian Mendatang',
        subtitle: 'Ikuti kajian rutin, pelatihan, dan kegiatan komunitas di Masjid Missi Islam.',
        content: {},
        is_enabled: true,
        sort_order: 6,
        cta_label: 'Lihat Semua Program',
        cta_href: '/programs',
    },
    contribution: {
        id: 0,
        key: 'contribution',
        title: 'Berbagi Kebaikan Bersama Masjid Missi',
        subtitle: 'Setiap kontribusi terverifikasi disalurkan secara transparan untuk program umat.',
        content: {},
        is_enabled: true,
        sort_order: 7,
        cta_label: 'Contribute Now',
        cta_href: '/contribute',
    },
    latest_activities: {
        id: 0,
        key: 'latest_activities',
        title: 'Dokumentasi Kegiatan Terbaru',
        subtitle: 'Potret kebersamaan jamaah, santri TPQ, dan relawan di Masjid Missi Islam.',
        content: {},
        is_enabled: true,
        sort_order: 8,
        cta_label: 'Buka Galeri',
        cta_href: '/gallery',
    },
    join_community: {
        id: 0,
        key: 'join_community',
        title: 'Bertumbuh Bersama Komunitas Missi',
        subtitle: 'Ambil bagian sebagai relawan, pengajar muda, atau mitra kolaborasi kebaikan.',
        content: {
            description:
                'Masjid yang hidup digerakkan oleh jamaah yang peduli. Bergabunglah dalam tim relawan media, kepanitiaan kajian, logistik Jum\'at Berbagi, atau pendampingan TPQ.',
        },
        is_enabled: true,
        sort_order: 9,
        cta_label: 'Join Community',
        cta_href: '/community',
    },
};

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
    const useDefaultSections = orderedSectionKeys.length === 0;
    const effectiveOrderedKeys = useDefaultSections ? DEFAULT_SECTION_ORDER : orderedSectionKeys;

    const renderSection = (key: string) => {
        const sec = sections[key] ?? (useDefaultSections ? DEFAULT_SECTIONS[key] : undefined);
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

                                <RichTextContent
                                    html={locale === 'en' ? t.home.heroDescription : content.description || t.home.heroDescription}
                                    className="mx-auto max-w-2xl text-base leading-relaxed text-white/85 sm:text-xl"
                                />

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
                                  image: '/images/icon/MissiWorship.svg',
                                  title: 'Ibadah yang Khusyuk & Terbuka',
                                  desc: 'Ruang shalat utama berarsitektur terbuka yang nyaman bagi keluarga, pelajar, dan musafir.',
                              },
                              {
                                  image: '/images/icon/TPQMissiIslam.svg',
                                  title: 'Pendidikan Al-Qur\'an Terstruktur',
                                  desc: 'Kelas TPQ sore untuk anak dan pembinaan tahsin rutin bagi jamaah dewasa.',
                              },
                              {
                                  image: '/images/icon/DonasidanWakaf.svg',
                                  title: 'Gotong Royong & Aksi Sosial',
                                  desc: 'Digerakkan oleh kepedulian jamaah melalui program Jum\'at Berbagi dan pemberdayaan.',
                              },
                          ]
                        : [
                              {
                                  image: '/images/icon/MissiWorship.svg',
                                  title: 'Welcoming Space for Worship',
                                  desc: 'An open-air prayer hall designed for families, students, and travelers in Majalengka.',
                              },
                              {
                                  image: '/images/icon/TPQMissiIslam.svg',
                                  title: 'Structured Qur\'an Learning',
                                  desc: 'Afternoon TPQ classes for children alongside regular adult study circles.',
                              },
                              {
                                  image: '/images/icon/DonasidanWakaf.svg',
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
                                        src="/images/icon/TentangMasjidMissi.svg"
                                        alt=""
                                        aria-hidden="true"
                                        loading="lazy"
                                        className="mx-auto h-16 w-16 object-contain"
                                    />
                                    <h2 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                                        {locale === 'en' ? t.about.title : 'Tentang Masjid Missi Islam'}
                                    </h2>
                                    <RichTextContent
                                        html={locale === 'en' ? t.about.defaultContent : content.description}
                                        className="text-sm leading-relaxed text-grey sm:text-base"
                                    />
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

                                {featuredPrograms.length > 0 ? (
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
                                ) : (
                                    <div className="mt-10">
                                        <EmptyState
                                            image="/images/icon/ProgramUnggulan.svg"
                                            title={locale === 'en' ? 'No Featured Programs Yet' : 'Belum Ada Program Unggulan'}
                                            description={
                                                locale === 'en'
                                                    ? 'Featured mosque programs will appear here once published by the administrator.'
                                                    : 'Data program unggulan Masjid Missi Islam belum tersedia saat ini.'
                                            }
                                        />
                                    </div>
                                )}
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
                                    {upcomingEvents.length > 0 ? (
                                        <AgendaList events={upcomingEvents} />
                                    ) : (
                                        <EmptyState
                                            image="/images/icon/MissiWorship.svg"
                                            title={locale === 'en' ? 'No Upcoming Events Yet' : 'Belum Ada Agenda & Kajian'}
                                            description={
                                                locale === 'en'
                                                    ? 'Upcoming lectures and community events will appear here once scheduled.'
                                                    : 'Data agenda dan kajian mendatang belum tersedia saat ini.'
                                            }
                                        />
                                    )}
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

                                {featuredCampaigns.length > 0 ? (
                                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                                        {featuredCampaigns.map((camp) => (
                                            <CampaignCard key={camp.id} campaign={camp} href="/contribute" />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="mt-10">
                                        <EmptyState
                                            image="/images/icon/DonasidanWakaf.svg"
                                            title={locale === 'en' ? 'No Active Campaigns Yet' : 'Belum Ada Kampanye Donasi'}
                                            description={
                                                locale === 'en'
                                                    ? 'Verified donation and waqf campaigns will appear here once published.'
                                                    : 'Data kampanye donasi dan wakaf belum tersedia saat ini.'
                                            }
                                        />
                                    </div>
                                )}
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

                                {latestGalleries.length > 0 ? (
                                    <div className="-mx-4 mt-8 sm:-mx-6 lg:-mx-8">
                                        <InteractiveImageBentoGallery imageItems={galleryBentoItems} />
                                    </div>
                                ) : (
                                    <div className="mt-8">
                                        <EmptyState
                                            image="/images/icon/GaleriFotodanVideo.svg"
                                            title={locale === 'en' ? 'No Activity Documentation Yet' : 'Belum Ada Dokumentasi Kegiatan'}
                                            description={
                                                locale === 'en'
                                                    ? 'Photos and videos from mosque activities will appear here once uploaded.'
                                                    : 'Data dokumentasi kegiatan terbaru belum tersedia saat ini.'
                                            }
                                        />
                                    </div>
                                )}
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
                                            src="/images/icon/KomunitasdanRelawan.svg"
                                            alt=""
                                            aria-hidden="true"
                                            loading="lazy"
                                            className="hidden h-20 w-20 shrink-0 object-contain sm:block"
                                        />
                                        <div className="space-y-3">
                                            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                                {locale === 'en' ? t.home.communityTitle : sec.title}
                                            </h2>
                                            <RichTextContent
                                                html={locale === 'en' ? t.home.communityDescription : (content.description || sec.subtitle)}
                                                className="text-sm leading-relaxed text-ivory/85 sm:text-base"
                                            />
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
            <QuoteShowcaseSection />
            {effectiveOrderedKeys.map((key) => renderSection(key))}
            <FaqSection />
        </PublicLayout>
    );
}
