import React from 'react';
import { Head } from '@inertiajs/react';
import { BookOpen, Building2, HeartHandshake, MoonStar, Sprout, Target, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { CmsPage } from '@/types';

const pillarIcons = [MoonStar, BookOpen, HeartHandshake, Users, Sprout];

export default function About({ profilePage }: { profilePage: CmsPage | null }) {
    const { locale, t } = useI18n();

    return (
        <PublicLayout>
            <Head title={t.about.headTitle} />

            <section className="border-b border-grey-border bg-white py-14 lg:py-20">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                    <div className="lg:col-span-7 space-y-4">
                        <Badge variant="soft-green">{t.about.badge}</Badge>
                        <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                            {t.about.title}
                        </h1>
                        <p className="text-base leading-relaxed text-grey">
                            {locale === 'id' && profilePage?.content
                                ? profilePage.content
                                : t.about.defaultContent}
                        </p>
                        <div className="flex flex-wrap gap-3 pt-2">
                            <Button href="/programs" variant="primary">
                                {t.about.viewPrograms}
                            </Button>
                            <Button href="/contribute" variant="terracotta">
                                {t.nav.supportMissi}
                            </Button>
                        </div>
                    </div>
                    <div className="lg:col-span-5">
                        <div className="overflow-hidden rounded-2xl border border-grey-border bg-ivory p-2">
                            <img
                                src="/images/main.jpeg"
                                alt={t.about.title}
                                className="aspect-[4/3] w-full rounded-xl object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-b border-grey-border bg-ivory py-16">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
                    <Reveal>
                        <Card className="h-full p-7">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-soft-green-tint text-dark-green">
                                <Target className="h-5 w-5" />
                            </div>
                            <h2 className="text-xl font-bold text-dark-green">{t.about.visionTitle}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-grey">
                                {t.about.visionDesc}
                            </p>
                        </Card>
                    </Reveal>
                    <Reveal delay={0.06}>
                        <Card className="h-full p-7">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-terracotta-tint text-terracotta">
                                <Building2 className="h-5 w-5" />
                            </div>
                            <h2 className="text-xl font-bold text-dark-green">{t.about.missionTitle}</h2>
                            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-grey list-disc pl-4">
                                {t.about.missionItems.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </Card>
                    </Reveal>
                </div>
            </section>

            <section className="border-b border-grey-border bg-white py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.about.pillarsEyebrow}
                        title={t.about.pillarsTitle}
                        subtitle={t.about.pillarsSubtitle}
                    />
                    <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {t.home.pillars.map((pillar, idx) => {
                            const Icon = pillarIcons[idx % pillarIcons.length];
                            return (
                                <Card key={pillar.name} className="p-6">
                                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-dark-green text-white">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="text-lg font-bold text-dark-green">{pillar.name}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-grey">{pillar.desc}</p>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="bg-ivory py-16">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
                    <Card className="p-6">
                        <h3 className="text-base font-bold text-dark-green">{t.about.managementTitle}</h3>
                        <p className="mt-2 text-sm text-grey">{t.about.managementDesc}</p>
                    </Card>
                    <Card className="p-6">
                        <h3 className="text-base font-bold text-dark-green">{t.about.facilitiesTitle}</h3>
                        <p className="mt-2 text-sm text-grey">{t.about.facilitiesDesc}</p>
                    </Card>
                    <Card className="p-6">
                        <h3 className="text-base font-bold text-dark-green">{t.about.futureTitle}</h3>
                        <p className="mt-2 text-sm text-grey">{t.about.futureDesc}</p>
                    </Card>
                </div>
            </section>
        </PublicLayout>
    );
}
