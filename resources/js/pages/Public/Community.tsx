import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Handshake, HeartHandshake, Megaphone, Sparkles, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { Program } from '@/types';

const divisionIcons = [Megaphone, Users, HeartHandshake, Sparkles];

export default function Community({ communityPrograms }: { communityPrograms: Program[] }) {
    const { t } = useI18n();

    return (
        <PublicLayout>
            <Head title={t.community.headTitle} />

            <section className="border-b border-grey-border bg-white py-14 lg:py-20">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                    <div className="lg:col-span-7 space-y-5">
                        <Badge variant="soft-green">{t.community.badge}</Badge>
                        <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                            {t.community.title}
                        </h1>
                        <p className="text-base leading-relaxed text-grey">
                            {t.community.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-3 pt-1">
                            <Button href="/contact?subject=Join+Missi+Community" variant="primary">
                                {t.community.joinBtn}
                            </Button>
                            <Button href="/contact?subject=Volunteer+Application" variant="terracotta">
                                {t.community.volunteerBtn}
                            </Button>
                            <Button href="/contact?subject=Program+Collaboration" variant="outline">
                                <Handshake className="h-4 w-4" />
                                <span>{t.community.collaborateBtn}</span>
                            </Button>
                        </div>
                    </div>
                    <div className="lg:col-span-5">
                        <div className="overflow-hidden rounded-2xl border border-grey-border bg-ivory p-2">
                            <img
                                src="/images/main.jpeg"
                                alt={t.community.badge}
                                className="aspect-[4/3] w-full rounded-xl object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-b border-grey-border bg-ivory py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.community.divisionsEyebrow}
                        title={t.community.divisionsTitle}
                        subtitle={t.community.divisionsSubtitle}
                    />
                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {t.community.divisions.map((div, idx) => {
                            const Icon = divisionIcons[idx % divisionIcons.length];
                            return (
                                <Card key={div.name} className="p-6">
                                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-dark-green text-white">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="text-base font-bold text-dark-green">{div.name}</h3>
                                    <p className="mt-2 text-xs leading-relaxed text-grey">{div.desc}</p>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {communityPrograms.length > 0 && (
                <section className="bg-white py-16">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <SectionHeader
                            eyebrow={t.community.programsEyebrow}
                            title={t.community.programsTitle}
                        />
                        <div className="mt-8 grid gap-6 md:grid-cols-2">
                            {communityPrograms.map((prog) => (
                                <Card key={prog.id} className="p-6 flex flex-col justify-between">
                                    <div>
                                        <Badge variant="soft-green">{prog.category}</Badge>
                                        <h3 className="mt-3 text-lg font-bold text-dark-green">{prog.title}</h3>
                                        <p className="mt-2 text-sm text-grey">{prog.summary}</p>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-grey-border flex justify-between items-center">
                                        <span className="text-xs text-grey">{prog.schedule_text}</span>
                                        <Link
                                            href={`/programs/${prog.slug}`}
                                            className="inline-flex items-center gap-1 text-sm font-semibold text-dark-green hover:text-terracotta"
                                        >
                                            <span>{t.community.details}</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
