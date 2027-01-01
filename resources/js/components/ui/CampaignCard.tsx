import React from 'react';
import { HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { stripHtmlToText } from '@/components/ui/RichTextContent';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR } from '@/lib/utils';
import type { Campaign } from '@/types';

interface CampaignCardProps {
    campaign: Campaign;
    href?: string;
    onSelect?: (campaign: Campaign) => void;
}

export function CampaignCard({ campaign, href, onSelect }: CampaignCardProps) {
    const { t } = useI18n();
    const pct =
        campaign.target_amount > 0
            ? Math.min(100, Math.round((campaign.verified_amount / campaign.target_amount) * 100))
            : 0;

    return (
        <div className="group relative flex min-h-[390px] flex-col overflow-hidden rounded-2xl border border-grey-border bg-white">
            {/* Default State: Image + Summary */}
            <div className="relative h-52 w-full shrink-0 overflow-hidden bg-ivory-dark">
                <img
                    src={campaign.cover_image || '/images/main.jpeg'}
                    alt={campaign.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3.5 left-3.5 rounded-full bg-gradient-to-b from-[#FF541F] to-[#E53B09] px-3 py-1 text-[11px] font-semibold text-white">
                    {campaign.category}
                </span>
                <span className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-dark-green">
                    <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                </span>
            </div>

            <div className="relative z-10 -mt-5 flex flex-1 flex-col justify-between rounded-t-2xl bg-white p-5">
                <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-grey">
                        <span>{t.home.collected}</span>
                        <span className="font-semibold text-dark-green">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory-dark">
                        <div
                            className="h-full rounded-full bg-dark-green transition-all"
                            style={{ width: `${pct}%` }}
                        />
                    </div>
                    <h3 className="pt-1 text-lg font-bold leading-snug tracking-tight text-dark-green line-clamp-2">
                        {campaign.title}
                    </h3>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 pt-2">
                    <span className="text-xl font-bold text-dark-green">
                        {formatCurrencyIDR(campaign.verified_amount)}
                    </span>
                    <span className="text-xs text-grey">
                        {t.home.target} {formatCurrencyIDR(campaign.target_amount)}
                    </span>
                </div>
            </div>

            {/* Hover / Focus Overlay State (100% solid) */}
            <div className="absolute inset-0 z-20 flex flex-col justify-between bg-[#173F35] p-6 text-white opacity-0 transition-opacity duration-250 group-hover:opacity-100 group-focus-within:opacity-100">
                <div className="space-y-2">
                    <h3 className="text-base font-bold leading-snug text-white line-clamp-2">
                        {campaign.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-white/85 line-clamp-4">
                        {stripHtmlToText(campaign.description || campaign.summary)}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-[#2B6354] bg-[#1E4D41] p-3">
                        <p className="text-[11px] font-medium text-[#A8C5AE]">{t.home.collected}</p>
                        <p className="mt-0.5 text-xs font-bold text-white">
                            {formatCurrencyIDR(campaign.verified_amount)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-[#2B6354] bg-[#1E4D41] p-3">
                        <p className="text-[11px] font-medium text-[#A8C5AE]">{t.home.target}</p>
                        <p className="mt-0.5 text-xs font-bold text-white">
                            {formatCurrencyIDR(campaign.target_amount)}
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    {onSelect ? (
                        <>
                            <Button
                                type="button"
                                variant="terracotta"
                                size="md"
                                className="w-full"
                                onClick={() => onSelect(campaign)}
                            >
                                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                                <span>{t.home.contributeBtn}</span>
                            </Button>
                            <button
                                type="button"
                                onClick={() => onSelect(campaign)}
                                className="w-full rounded-[12px] border border-[#2B6354] bg-[#215447] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#296556] cursor-pointer"
                            >
                                {t.home.eventDetail}
                            </button>
                        </>
                    ) : (
                        <>
                            <Button href={href || '/contribute'} variant="terracotta" size="md" className="w-full">
                                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                                <span>{t.home.contributeBtn}</span>
                            </Button>
                            <Button
                                href={href || '/contribute'}
                                variant="ghost"
                                size="md"
                                className="w-full border border-[#2B6354] bg-[#215447] text-white hover:bg-[#296556] hover:text-white"
                            >
                                {t.home.eventDetail}
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
