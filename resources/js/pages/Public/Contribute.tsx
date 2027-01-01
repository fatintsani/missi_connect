import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { HeartHandshake, Info, Landmark, QrCode, Search } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { CampaignCard } from '@/components/ui/CampaignCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { Campaign } from '@/types';

interface ContributeProps {
    campaigns: Campaign[];
    filters?: { category: string };
    categories?: string[];
}

export default function Contribute({
    campaigns,
    filters = { category: '' },
    categories = [],
}: ContributeProps) {
    const { locale, t } = useI18n();
    const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

    const applyCategory = (category: string) => {
        router.get(
            '/contribute',
            category ? { category } : {},
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <PublicLayout>
            <Head title={t.contribute.headTitle} />

            <section className="pt-8 pb-6 lg:pt-10 lg:pb-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <SectionHeader
                            eyebrow={t.contribute.eyebrow}
                            title={t.contribute.title}
                            subtitle={t.contribute.subtitle}
                        />
                        <Link
                            href="/donations/track"
                            className="inline-flex items-center gap-2 self-start rounded-full border border-grey-border bg-white px-4 py-2 text-xs font-semibold text-dark-green transition-colors hover:bg-ivory"
                        >
                            <Search className="h-3.5 w-3.5 text-terracotta" />
                            <span>
                                {locale === 'id' ? 'Lacak Status Donasi' : 'Track Donation'}
                            </span>
                        </Link>
                    </div>

                    {categories.length > 0 && (
                        <div className="mt-6 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => applyCategory('')}
                                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                    !filters.category
                                        ? 'border-dark-green bg-dark-green text-white'
                                        : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory'
                                }`}
                            >
                                {locale === 'id' ? 'Semua Kategori' : 'All Categories'}
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => applyCategory(cat)}
                                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                        filters.category === cat
                                            ? 'border-dark-green bg-dark-green text-white'
                                            : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="py-8 lg:py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {campaigns.length === 0 ? (
                        <EmptyState
                            variant={filters.category ? 'not-found' : 'empty'}
                            title={t.contribute.emptyTitle}
                            description={t.contribute.emptyDesc}
                            action={
                                <Button variant="outline" href="/contribute">
                                    {t.contribute.viewAll}
                                </Button>
                            }
                        />
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {campaigns.map((camp) => (
                                <CampaignCard
                                    key={camp.id}
                                    campaign={camp}
                                    onSelect={(selected) => setSelectedCampaign(selected)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <Modal
                open={Boolean(selectedCampaign)}
                onClose={() => setSelectedCampaign(null)}
                title={selectedCampaign?.title || t.contribute.ctaBtn}
                description={t.contribute.modalDesc}
            >
                {selectedCampaign && (
                    <div className="space-y-5">
                        <RichTextContent
                            html={selectedCampaign.description}
                            className="text-sm leading-relaxed text-grey"
                        />

                        <div className="rounded-xl border border-grey-border bg-ivory/60 p-4 space-y-2">
                            <div className="flex items-center gap-2 text-sm font-semibold text-dark-green">
                                <Landmark className="h-4 w-4 text-terracotta" />
                                <span>{t.contribute.bankTitle}</span>
                            </div>
                            <p className="text-sm text-dark-green">
                                {selectedCampaign.bank_info?.bank_name || 'Bank Syariah Indonesia (BSI)'}
                            </p>
                            <p className="text-lg font-bold tracking-wider text-dark-green">
                                {selectedCampaign.bank_info?.account_number || '7100-2026-01'}
                            </p>
                            <p className="text-xs text-grey">
                                {t.contribute.accountHolderPrefix}{' '}
                                {selectedCampaign.bank_info?.account_name || 'Yayasan Masjid Missi Islam Majalengka'}
                            </p>
                        </div>

                        <div className="rounded-xl border border-grey-border bg-white p-4 flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-soft-green-tint text-dark-green">
                                <QrCode className="h-7 w-7" />
                            </div>
                            <div className="text-xs text-grey space-y-1">
                                <p className="font-semibold text-dark-green">{t.contribute.qrisTitle}</p>
                                <p>{t.contribute.qrisDesc}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-2 rounded-lg bg-soft-green-tint/70 p-3 text-xs text-dark-green">
                            <Info className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{t.contribute.verificationNotice}</span>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button variant="outline" onClick={() => setSelectedCampaign(null)}>
                                {t.contribute.close}
                            </Button>
                            <Button
                                href={`/contribute/${selectedCampaign.slug}`}
                                variant="primary"
                            >
                                {locale === 'id' ? 'Konfirmasi & Detail Donasi' : 'Confirm & Donate'}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </PublicLayout>
    );
}
