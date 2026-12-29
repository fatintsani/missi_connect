import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
    eyebrow?: string;
    title: string;
    subtitle?: string | null;
    action?: React.ReactNode;
    className?: string;
}

export function SectionHeader({ title, subtitle, action, className }: SectionHeaderProps) {
    return (
        <div className={cn('flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
            <div className="max-w-2xl space-y-2.5">
                <h2 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                    {title}
                </h2>
                {subtitle && <p className="text-base leading-relaxed text-grey sm:text-lg">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
