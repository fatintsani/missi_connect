import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    icon?: LucideIcon;
    image?: string;
    variant?: 'empty' | 'not-found';
    title: string;
    description: string;
    action?: React.ReactNode;
    className?: string;
}

export function EmptyState({
    icon: _Icon,
    image,
    variant = 'empty',
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    const resolvedImage =
        image ??
        (variant === 'not-found'
            ? '/images/error/datatidakditemukan.png'
            : '/images/error/belumadadata.png');

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-xl border border-dashed border-grey-border bg-white/70 px-6 py-12 text-center',
                className,
            )}
        >
            <img
                src={resolvedImage}
                alt={title}
                loading="lazy"
                className="mb-4 h-24 w-24 object-contain drop-shadow-xs sm:h-28 sm:w-28"
            />
            <h3 className="text-base font-semibold text-dark-green">{title}</h3>
            <p className="mt-1 max-w-md text-sm text-grey">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
