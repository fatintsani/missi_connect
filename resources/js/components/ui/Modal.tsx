import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    maxWidth?: 'md' | 'lg' | '2xl';
}

const widthMap = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    '2xl': 'max-w-2xl',
};

export function Modal({ open, onClose, title, description, children, maxWidth = 'lg' }: ModalProps) {
    const { t } = useI18n();
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-green-900/50 p-3 sm:p-4" role="dialog" aria-modal="true">
            <div className={cn('flex max-h-[90dvh] w-full flex-col rounded-xl border border-grey-border bg-white', widthMap[maxWidth])}>
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-grey-border px-4 py-3.5 sm:px-6 sm:py-4">
                    <div className="min-w-0">
                        <h3 className="text-base font-semibold text-dark-green sm:text-lg">{title}</h3>
                        {description && <p className="mt-0.5 text-xs text-grey">{description}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-grey hover:bg-ivory hover:text-dark-green cursor-pointer"
                        aria-label={t.common.closeDialog}
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="overflow-y-auto p-4 sm:p-6">{children}</div>
            </div>
        </div>
    );
}
