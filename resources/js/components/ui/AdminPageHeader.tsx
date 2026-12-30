import React from 'react';
import { cn } from '@/lib/utils';

interface AdminPageHeaderProps {
    title: string;
    description: string;
    actions?: React.ReactNode;
    className?: string;
}

export function AdminPageHeader({
    title,
    description,
    actions,
    className,
}: AdminPageHeaderProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-3 rounded-xl border border-[#A8C5AE]/65 bg-gradient-to-r from-[#EAF2EC] via-[#F2F7F3] to-[#F7F3E8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between',
                className,
            )}
        >
            <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight text-[#173F35] sm:text-xl">
                    {title}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[#4A5D56] sm:text-[13px]">
                    {description}
                </p>
            </div>
            {actions && (
                <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
            )}
        </div>
    );
}
