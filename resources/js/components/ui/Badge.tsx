import React from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'soft-green' | 'terracotta' | 'dark-green' | 'outline' | 'muted';

const badgeClasses: Record<BadgeVariant, string> = {
    default: 'bg-ivory-dark text-dark-green border-grey-border',
    'soft-green': 'bg-soft-green-tint text-dark-green border-soft-green/50',
    terracotta: 'bg-terracotta-tint text-terracotta-dark border-terracotta/30',
    'dark-green': 'bg-dark-green text-white border-dark-green',
    outline: 'bg-white text-dark-green border-grey-border',
    muted: 'bg-white text-grey border-grey-border',
};

interface BadgeProps {
    variant?: BadgeVariant;
    className?: string;
    children: React.ReactNode;
}

export function Badge({ variant = 'default', className, children }: BadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium tracking-tight',
                badgeClasses[variant],
                className,
            )}
        >
            {children}
        </span>
    );
}
