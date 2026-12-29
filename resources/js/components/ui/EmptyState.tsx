import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
    className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-xl border border-dashed border-grey-border bg-white/70 px-6 py-12 text-center',
                className,
            )}
        >
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-soft-green-tint text-dark-green">
                <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-dark-green">{title}</h3>
            <p className="mt-1 max-w-md text-sm text-grey">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
