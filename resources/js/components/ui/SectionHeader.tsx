import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
    eyebrow?: string;
    title: string;
    subtitle?: string | null;
    action?: React.ReactNode;
    className?: string;
}

export function SectionHeader({ eyebrow, title, subtitle, action, className }: SectionHeaderProps) {
    return (
        <div className={cn('flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
            <div className="max-w-2xl space-y-2">
                {eyebrow && (
                    <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                        {eyebrow}
                    </p>
                )}
                <h2 className="text-2xl font-bold tracking-tight text-dark-green sm:text-3xl">
                    {title}
                </h2>
                {subtitle && <p className="text-sm leading-relaxed text-grey sm:text-base">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
