import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { HeartHandshake, Info, Landmark, QrCode } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { CampaignCard } from '@/components/ui/CampaignCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { Campaign } from '@/types';

interface ContributeProps {
    campaigns: Campaign[];
}

export default function Contribute({ campaigns }: ContributeProps) {
    const { t } = useI18n();
    const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

    return (
        <PublicLayout>
            <Head title={t.contribute.headTitle} />

            <section className="pt-8 pb-6 lg:pt-10 lg:pb-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.contribute.eyebrow}
                        title={t.contribute.title}
                        subtitle={t.contribute.subtitle}
                    />
                </div>
            </section>

            <section className="py-8 lg:py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {campaigns.length === 0 ? (
                        <EmptyState
                            icon={HeartHandshake}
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
