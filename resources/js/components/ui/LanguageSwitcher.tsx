import React from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
    variant?: 'dark' | 'light';
    className?: string;
}

function IndonesiaFlag() {
    return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
            <rect width="24" height="8" fill="#DC2626" />
            <rect y="8" width="24" height="8" fill="#FFFFFF" />
        </svg>
    );
}

function UnitedKingdomFlag() {
    return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.5" />
            <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
        </svg>
    );
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
    const { locale, setLocale } = useI18n();
    const nextLocale = locale === 'id' ? 'en' : 'id';
    const label =
        locale === 'id'
            ? 'Bahasa Indonesia (klik untuk ganti ke English)'
            : 'English (click to switch to Bahasa Indonesia)';

    return (
        <button
            type="button"
            onClick={() => setLocale(nextLocale)}
            title={label}
            aria-label={label}
            className={cn(
                'inline-flex items-center justify-center bg-transparent p-1 transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta rounded-[4px] cursor-pointer',
                className,
            )}
        >
            {locale === 'id' ? <IndonesiaFlag /> : <UnitedKingdomFlag />}
        </button>
    );
}
