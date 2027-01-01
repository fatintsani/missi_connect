import React from 'react';
import { Head } from '@inertiajs/react';
import { Building2, Sprout, Target, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useImagePreview } from '@/components/ui/ImagePreview';
import { PillarsGrid } from '@/components/ui/PillarsGrid';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { CmsPage } from '@/types';

export default function About({ profilePage }: { profilePage: CmsPage | null }) {
    const { locale, t } = useI18n();
    const { openPreview } = useImagePreview();

    return (
        <PublicLayout>
            <Head title={t.about.headTitle} />

            <section className="pt-10 pb-8 lg:pt-14 lg:pb-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center space-y-3">
                        <img
                            src="/images/icon/TentangMasjidMissi.svg"
                            alt=""
                            aria-hidden="true"
                            className="mx-auto h-16 w-16 object-contain"
                        />
                        <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                            {t.about.title}
                        </h1>
                        <RichTextContent
                            html={
                                locale === 'id' && profilePage?.content
                                    ? profilePage.content
                                    : t.about.defaultContent
                            }
                            className="text-sm leading-relaxed text-grey sm:text-base"
                        />
                    </div>

                    <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-6">
                            <button
                                type="button"
                                onClick={() => openPreview('/images/main.jpeg', t.about.title)}
                                className="block w-full cursor-zoom-in overflow-hidden rounded-2xl"
                            >
                                <img
                                    src="/images/main.jpeg"
                                    alt={t.about.title}
                                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                                />
                            </button>
                        </div>

                        <div className="lg:col-span-6 space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-bold tracking-tight text-dark-green">
                                    {t.about.pillarsTitle}
                                </h2>
                                <p className="text-sm leading-relaxed text-grey">
                                    {t.about.pillarsSubtitle}
                                </p>
                            </div>

                            <div className="space-y-4">
                                {[
                                    { image: '/images/icon/KomunitasdanRelawan.svg', title: t.about.managementTitle, desc: t.about.managementDesc },
                                    { image: '/images/icon/MissiWorship.svg', title: t.about.facilitiesTitle, desc: t.about.facilitiesDesc },
                                    { image: '/images/icon/MissiGrow.svg', title: t.about.futureTitle, desc: t.about.futureDesc },
                                ].map((item) => (
                                    <div key={item.title} className="flex items-start gap-3.5">
                                        <img
                                            src={item.image}
                                            alt=""
                                            aria-hidden="true"
                                            loading="lazy"
                                            className="mt-0.5 h-8 w-8 shrink-0 object-contain"
                                        />
                                        <div>
                                            <h3 className="text-sm font-bold text-dark-green">{item.title}</h3>
                                            <p className="mt-0.5 text-xs leading-relaxed text-grey sm:text-sm">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <Button href="/programs" variant="primary">
                                    {t.about.viewPrograms}
                                </Button>
                                <Button href="/contribute" variant="terracotta">
                                    {t.nav.supportMissi}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-8 lg:py-10">
                <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
                    <Reveal>
                        <div className="relative flex h-full min-h-[235px] flex-col justify-between overflow-hidden rounded-2xl bg-[#173F35] p-7">
                            <div className="relative z-10 max-w-[90%] space-y-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#A8C5AE]" />
                                    <span>{locale === 'id' ? 'Arah & Tujuan' : 'Direction'}</span>
                                </span>
                                <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                                    {t.about.visionTitle}
                                </h2>
                                <p className="text-sm leading-relaxed text-white/85">
                                    {t.about.visionDesc}
                                </p>
                            </div>
                            <Target
                                className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 text-white opacity-15"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                    </Reveal>
                    <Reveal delay={0.06}>
                        <div className="relative flex h-full min-h-[235px] flex-col justify-between overflow-hidden rounded-2xl bg-[#A8C5AE] p-7">
                            <div className="relative z-10 max-w-[90%] space-y-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#173F35]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#173F35]" />
                                    <span>{locale === 'id' ? 'Langkah Nyata' : 'Action Plan'}</span>
                                </span>
                                <h2 className="text-xl font-bold tracking-tight text-[#173F35] sm:text-2xl">
                                    {t.about.missionTitle}
                                </h2>
                                <ul className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-[#173F35]/90">
                                    {t.about.missionItems.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                            <Building2
                                className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 text-[#173F35] opacity-15"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                    </Reveal>
                </div>
            </section>

            <section className="py-8 lg:py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal>
                        <SectionHeader
                            eyebrow={t.about.pillarsEyebrow}
                            title={t.about.pillarsTitle}
                            subtitle={t.about.pillarsSubtitle}
                        />
                        <PillarsGrid />
                    </Reveal>
                </div>
            </section>

            <section className="py-8 lg:py-10">
                <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
                    <Reveal>
                        <div className="relative flex h-full min-h-[225px] flex-col justify-between overflow-hidden rounded-2xl bg-[#215447] p-6">
                            <div className="relative z-10 max-w-[90%] space-y-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#A8C5AE]" />
                                    <span>{locale === 'id' ? 'Kepengurusan' : 'Management'}</span>
                                </span>
                                <h3 className="text-xl font-bold tracking-tight text-white">
                                    {t.about.managementTitle}
                                </h3>
                                <p className="text-sm leading-relaxed text-white/80">
                                    {t.about.managementDesc}
                                </p>
                            </div>
                            <Users
                                className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 text-white opacity-15"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                    </Reveal>

                    <Reveal delay={0.05}>
                        <div className="relative flex h-full min-h-[225px] flex-col justify-between overflow-hidden rounded-2xl border border-[#CFC5AE] bg-[#EAE3D3] p-6">
                            <div className="relative z-10 max-w-[90%] space-y-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[#173F35]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#C96F4A]" />
                                    <span>{locale === 'id' ? 'Sarana & Ruang' : 'Facilities'}</span>
                                </span>
                                <h3 className="text-xl font-bold tracking-tight text-[#173F35]">
                                    {t.about.facilitiesTitle}
                                </h3>
                                <p className="text-sm leading-relaxed text-[#173F35]/80">
                                    {t.about.facilitiesDesc}
                                </p>
                            </div>
                            <Building2
                                className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 text-[#173F35] opacity-15"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                    </Reveal>

                    <Reveal delay={0.1}>
                        <div className="relative flex h-full min-h-[225px] flex-col justify-between overflow-hidden rounded-2xl bg-[#C96F4A] p-6">
                            <div className="relative z-10 max-w-[90%] space-y-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3 py-1 text-xs font-semibold text-white">
                                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                    <span>{locale === 'id' ? 'Pengembangan' : 'Roadmap'}</span>
                                </span>
                                <h3 className="text-xl font-bold tracking-tight text-white">
                                    {t.about.futureTitle}
                                </h3>
                                <p className="text-sm leading-relaxed text-white/85">
                                    {t.about.futureDesc}
                                </p>
                            </div>
                            <Sprout
                                className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 text-white opacity-15"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                    </Reveal>
                </div>
            </section>
        </PublicLayout>
    );
}
