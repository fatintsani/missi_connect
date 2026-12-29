import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { HeartHandshake, Info, Landmark, QrCode } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import { cn, formatCurrencyIDR } from '@/lib/utils';
import type { Campaign } from '@/types';

interface ContributeProps {
    campaigns: Campaign[];
    filters: { category: string };
    categories: string[];
}

export default function Contribute({ campaigns, filters, categories }: ContributeProps) {
    const { t } = useI18n();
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

            <section className="border-b border-grey-border bg-white py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.contribute.eyebrow}
                        title={t.contribute.title}
                        subtitle={t.contribute.subtitle}
                    />

                    <div className="mt-8 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => applyCategory('')}
                            className={cn(
                                'rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
                                !filters.category
                                    ? 'border-dark-green bg-dark-green text-white'
                                    : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory',
                            )}
                        >
                            {t.contribute.allCampaigns}
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => applyCategory(cat)}
                                className={cn(
                                    'rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
                                    filters.category === cat
                                        ? 'border-dark-green bg-dark-green text-white'
                                        : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory',
                                )}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-ivory py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {campaigns.length === 0 ? (
                        <EmptyState
                            icon={HeartHandshake}
                            title={t.contribute.emptyTitle}
                            description={t.contribute.emptyDesc}
                            action={
                                <Button variant="outline" onClick={() => applyCategory('')}>
                                    {t.contribute.viewAll}
                                </Button>
                            }
                        />
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {campaigns.map((camp) => {
                                const pct =
                                    camp.target_amount > 0
                                        ? Math.min(100, Math.round((camp.verified_amount / camp.target_amount) * 100))
                                        : 0;

                                return (
                                    <Card key={camp.id} className="flex flex-col justify-between p-6">
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <Badge variant="terracotta">{camp.category}</Badge>
                                                <Badge variant="soft-green" className="capitalize">
                                                    {camp.status}
                                                </Badge>
                                            </div>
                                            <h2 className="mt-4 text-lg font-bold text-dark-green">{camp.title}</h2>
                                            <p className="mt-2 text-sm leading-relaxed text-grey">{camp.summary}</p>
                                        </div>

                                        <div className="mt-6 space-y-3">
                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-dark">
                                                <div
                                                    className="h-full rounded-full bg-dark-green"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-semibold text-dark-green">
                                                    {t.contribute.verified}: {formatCurrencyIDR(camp.verified_amount)}
                                                </span>
                                                <span className="text-grey">
                                                    {t.contribute.target}: {formatCurrencyIDR(camp.target_amount)}
                                                </span>
                                            </div>
                                            <div className="pt-2">
                                                <Button
                                                    variant="terracotta"
                                                    className="w-full"
                                                    onClick={() => setSelectedCampaign(camp)}
                                                >
                                                    <span>{t.contribute.ctaBtn}</span>
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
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
                        <p className="text-sm leading-relaxed text-grey">{selectedCampaign.description}</p>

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
                                href={`/contact?subject=${encodeURIComponent(`Donation Confirmation: ${selectedCampaign.title}`)}`}
                                variant="primary"
                            >
                                {t.contribute.confirmViaTeam}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </PublicLayout>
    );
}
