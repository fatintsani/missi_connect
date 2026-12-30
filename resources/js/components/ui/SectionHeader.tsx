import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
    eyebrow?: string;
    iconImage?: string;
    title: string;
    subtitle?: string | null;
    action?: React.ReactNode;
    className?: string;
}

export function SectionHeader({ iconImage, title, subtitle, action, className }: SectionHeaderProps) {
    return (
        <div className={cn('flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
            <div className="flex max-w-2xl items-start gap-4">
                {iconImage && (
                    <img
                        src={iconImage}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="mt-0.5 hidden h-12 w-12 shrink-0 object-contain sm:block sm:h-14 sm:w-14"
                    />
                )}
                <div className="space-y-2.5">
                    <h2 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                        {title}
                    </h2>
                    {subtitle && <p className="text-base leading-relaxed text-grey sm:text-lg">{subtitle}</p>}
                </div>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
