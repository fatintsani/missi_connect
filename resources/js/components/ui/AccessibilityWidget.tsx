import React, { useEffect, useRef, useState } from 'react';
import {
    Accessibility,
    Contrast,
    Moon,
    PauseCircle,
    RotateCcw,
    Sun,
    Underline,
    X,
} from 'lucide-react';
import { useI18n } from '@/i18n';
import {
    applyAccessibilitySettings,
    DEFAULT_ACCESSIBILITY,
    loadAccessibilitySettings,
    type AccessibilitySettings,
    type FontSizeScale,
} from '@/lib/accessibility';
import { cn } from '@/lib/utils';

export function AccessibilityWidget() {
    const { locale, setLocale, t } = useI18n();
    const [open, setOpen] = useState(false);
    const [settings, setSettings] = useState<AccessibilitySettings>(() => loadAccessibilitySettings());
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        applyAccessibilitySettings(settings);
    }, [settings]);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        const onClickOutside = (e: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        document.addEventListener('mousedown', onClickOutside);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('mousedown', onClickOutside);
        };
    }, [open]);

    const update = <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => {
        setSettings((prev) => ({ ...prev, [key]: value }));
    };

    const resetAll = () => {
        setSettings(DEFAULT_ACCESSIBILITY);
    };

    const optionBtn = (active: boolean) =>
        cn(
            'flex-1 whitespace-nowrap rounded-[9px] border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
            active
                ? 'border-[#C92E04] bg-gradient-to-b from-[#FF541F] to-[#E53B09] text-white'
                : 'border-grey-border bg-ivory text-dark-green hover:border-dark-green/50',
        );

    const toggleRow = (active: boolean) =>
        cn(
            'flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-[9px] border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
            active
                ? 'border-[#173F35] bg-soft-green-tint text-dark-green'
                : 'border-grey-border bg-ivory/60 text-dark-green hover:border-dark-green/40',
        );

    return (
        <div ref={panelRef} className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
            {open && (
                <div
                    role="dialog"
                    aria-label={t.a11y.title}
                    className="absolute right-0 bottom-14 w-[calc(100vw-2rem)] max-w-[340px] rounded-2xl border border-grey-border bg-white p-4 text-dark-green sm:w-[340px]"
                >
                    <div className="flex items-center justify-between border-b border-grey-border pb-2.5">
                        <div className="min-w-0">
                            <h2 className="text-sm font-bold text-dark-green">{t.a11y.title}</h2>
                            <p className="truncate text-[11px] text-grey">{t.a11y.subtitle}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label={t.common.closeDialog}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-grey hover:bg-ivory hover:text-dark-green cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="mt-3 space-y-2.5">
                        {/* Appearance */}
                        <div className="space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-grey">
                                {t.a11y.themeLabel}
                            </p>
                            <div className="flex gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => update('theme', 'light')}
                                    className={cn(optionBtn(settings.theme === 'light'), 'inline-flex items-center justify-center gap-1.5')}
                                >
                                    <Sun className="h-3.5 w-3.5 shrink-0" />
                                    <span>{t.a11y.lightMode}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => update('theme', 'dark')}
                                    className={cn(optionBtn(settings.theme === 'dark'), 'inline-flex items-center justify-center gap-1.5')}
                                >
                                    <Moon className="h-3.5 w-3.5 shrink-0" />
                                    <span>{t.a11y.darkMode}</span>
                                </button>
                            </div>
                        </div>

                        {/* Language */}
                        <div className="space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-grey">
                                {t.a11y.languageLabel}
                            </p>
                            <div className="flex gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setLocale('id')}
                                    className={cn(optionBtn(locale === 'id'), 'inline-flex items-center justify-center gap-1.5')}
                                >
                                    <svg viewBox="0 0 24 16" className="h-3 w-4.5 shrink-0 rounded-[2px] ring-1 ring-black/15" aria-hidden="true">
                                        <rect width="24" height="8" fill="#DC2626" />
                                        <rect y="8" width="24" height="8" fill="#FFFFFF" />
                                    </svg>
                                    <span>Indonesia</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setLocale('en')}
                                    className={cn(optionBtn(locale === 'en'), 'inline-flex items-center justify-center gap-1.5')}
                                >
                                    <svg viewBox="0 0 24 16" className="h-3 w-4.5 shrink-0 rounded-[2px] ring-1 ring-black/15" aria-hidden="true">
                                        <rect width="24" height="16" fill="#012169" />
                                        <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
                                        <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.5" />
                                        <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
                                        <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
                                    </svg>
                                    <span>English</span>
                                </button>
                            </div>
                        </div>

                        {/* Text Size */}
                        <div className="space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-grey">
                                {t.a11y.fontSizeLabel}
                            </p>
                            <div className="flex gap-1.5">
                                {(
                                    [
                                        { value: 'md', label: t.a11y.sizeNormal },
                                        { value: 'lg', label: t.a11y.sizeLarge },
                                        { value: 'xl', label: t.a11y.sizeExtra },
                                    ] as { value: FontSizeScale; label: string }[]
                                ).map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => update('fontSize', opt.value)}
                                        className={optionBtn(settings.fontSize === opt.value)}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Reading & Motion */}
                        <div className="space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-grey">
                                {t.a11y.extrasLabel}
                            </p>
                            <div className="space-y-1.5">
                                {(
                                    [
                                        { key: 'highContrast', label: t.a11y.highContrast, Icon: Contrast },
                                        { key: 'reducedMotion', label: t.a11y.reducedMotion, Icon: PauseCircle },
                                        { key: 'underlineLinks', label: t.a11y.underlineLinks, Icon: Underline },
                                    ] as const
                                ).map(({ key, label, Icon }) => {
                                    const active = settings[key];
                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => update(key, !active)}
                                            aria-pressed={active}
                                            className={toggleRow(active)}
                                        >
                                            <span className="inline-flex items-center gap-2">
                                                <Icon className="h-3.5 w-3.5 shrink-0 text-terracotta" />
                                                <span>{label}</span>
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200',
                                                    active ? 'bg-[#FF541F]' : 'bg-grey-border',
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'inline-block h-3.5 w-3.5 rounded-full bg-[#FFFFFF] transition-transform duration-200',
                                                        active ? 'translate-x-[18px]' : 'translate-x-[3px]',
                                                    )}
                                                />
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="mt-3 border-t border-grey-border pt-2.5">
                        <button
                            type="button"
                            onClick={resetAll}
                            className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-[9px] border border-grey-border bg-ivory/70 py-1.5 text-xs font-semibold text-dark-green transition-colors hover:bg-ivory cursor-pointer"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{t.a11y.reset}</span>
                        </button>
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-label={t.a11y.buttonLabel}
                title={t.a11y.buttonLabel}
                className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#0F2B24] bg-gradient-to-b from-[#1E4F43] to-[#14372E] text-white transition-transform duration-150 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF541F] cursor-pointer"
            >
                <Accessibility className="h-5 w-5" aria-hidden="true" />
            </button>
        </div>
    );
}
