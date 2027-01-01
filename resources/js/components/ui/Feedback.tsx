import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useStandaloneI18n } from '@/i18n';
import { cn } from '@/lib/utils';

export type AlertType = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
    id: string;
    type: AlertType;
    title: string;
    message?: string;
}

interface ConfirmOptions {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
}

interface PromptOptions {
    title: string;
    message?: string;
    defaultValue?: string;
    placeholder?: string;
    confirmLabel?: string;
    cancelLabel?: string;
}

interface FeedbackContextValue {
    showToast: (toast: Omit<ToastItem, 'id'>) => void;
    confirmDialog: (options: ConfirmOptions) => Promise<boolean>;
    promptDialog: (options: PromptOptions) => Promise<string | null>;
}

const FeedbackContext = createContext<FeedbackContextValue>({
    showToast: () => {},
    confirmDialog: async () => false,
    promptDialog: async () => null,
});

export function useFeedback() {
    return useContext(FeedbackContext);
}

export function useFlashToasts(flash?: { success?: string | null; error?: string | null }) {
    const { showToast } = useFeedback();
    const { locale } = useStandaloneI18n();
    const lastShownRef = useRef<{ success?: string | null; error?: string | null }>({});

    useEffect(() => {
        if (flash?.success && flash.success !== lastShownRef.current.success) {
            lastShownRef.current.success = flash.success;
            showToast({
                type: 'success',
                title: locale === 'id' ? 'Berhasil' : 'Success',
                message: flash.success,
            });
        } else if (!flash?.success) {
            lastShownRef.current.success = null;
        }

        if (flash?.error && flash.error !== lastShownRef.current.error) {
            lastShownRef.current.error = flash.error;
            showToast({
                type: 'error',
                title: locale === 'id' ? 'Terjadi Kesalahan' : 'Error',
                message: flash.error,
            });
        } else if (!flash?.error) {
            lastShownRef.current.error = null;
        }
    }, [flash?.success, flash?.error, locale, showToast]);
}

const alertMeta: Record<
    AlertType,
    {
        icon: React.ComponentType<{ className?: string }>;
        strip: string;
        iconColor: string;
        defaultTitle: string;
    }
> = {
    info: {
        icon: Info,
        strip: 'bg-sky-50',
        iconColor: 'text-sky-600',
        defaultTitle: 'Information',
    },
    success: {
        icon: CheckCircle2,
        strip: 'bg-emerald-50',
        iconColor: 'text-emerald-600',
        defaultTitle: 'Success',
    },
    warning: {
        icon: AlertTriangle,
        strip: 'bg-amber-50',
        iconColor: 'text-amber-600',
        defaultTitle: 'Warning',
    },
    error: {
        icon: AlertCircle,
        strip: 'bg-red-50',
        iconColor: 'text-red-600',
        defaultTitle: 'Error',
    },
};

export function AlertBanner({
    type,
    title,
    message,
    onClose,
    className,
}: {
    type: AlertType;
    title?: string;
    message: string;
    onClose?: () => void;
    className?: string;
}) {
    const { t } = useStandaloneI18n();
    const meta = alertMeta[type];
    const Icon = meta.icon;
    const defaultTitleMap: Record<AlertType, string> = {
        info: t.feedback.infoTitle,
        success: t.feedback.successTitle,
        warning: t.feedback.warningTitle,
        error: t.feedback.errorTitle,
    };

    return (
        <div
            role="alert"
            className={cn(
                'flex w-full items-stretch overflow-hidden rounded-xl border border-grey-border bg-white',
                className,
            )}
        >
            <div className={cn('flex w-12 shrink-0 items-center justify-center', meta.strip)}>
                <Icon className={cn('h-5 w-5', meta.iconColor)} aria-hidden="true" />
            </div>
            <div className="flex flex-1 items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                    <p className="text-sm font-bold text-dark-green">{title || defaultTitleMap[type]}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-grey">{message}</p>
                </div>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t.feedback.close}
                        className="shrink-0 cursor-pointer rounded-md p-1 text-grey transition-colors hover:bg-ivory hover:text-dark-green"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>
        </div>
    );
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
    const { t } = useStandaloneI18n();
    const shouldReduceMotion = useReducedMotion();
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const [dialog, setDialog] = useState<
        | { kind: 'confirm'; options: ConfirmOptions; resolve: (val: boolean) => void }
        | { kind: 'prompt'; options: PromptOptions; resolve: (val: string | null) => void }
        | null
    >(null);
    const [promptValue, setPromptValue] = useState('');
    const promptInputRef = useRef<HTMLInputElement>(null);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const showToast = useCallback(
        (toast: Omit<ToastItem, 'id'>) => {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
            window.setTimeout(() => dismissToast(id), 5000);
        },
        [dismissToast],
    );

    const confirmDialog = useCallback((options: ConfirmOptions) => {
        return new Promise<boolean>((resolve) => {
            setDialog({ kind: 'confirm', options, resolve });
        });
    }, []);

    const promptDialog = useCallback((options: PromptOptions) => {
        setPromptValue(options.defaultValue ?? '');
        return new Promise<string | null>((resolve) => {
            setDialog({ kind: 'prompt', options, resolve });
        });
    }, []);

    useEffect(() => {
        if (dialog?.kind === 'prompt') {
            window.setTimeout(() => promptInputRef.current?.focus(), 40);
        }
    }, [dialog]);

    useEffect(() => {
        if (!dialog) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (dialog.kind === 'confirm') dialog.resolve(false);
                else dialog.resolve(null);
                setDialog(null);
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [dialog]);

    const handleCancel = () => {
        if (!dialog) return;
        if (dialog.kind === 'confirm') dialog.resolve(false);
        else dialog.resolve(null);
        setDialog(null);
    };

    const handleConfirm = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!dialog) return;
        if (dialog.kind === 'confirm') dialog.resolve(true);
        else dialog.resolve(promptValue.trim() || null);
        setDialog(null);
    };

    return (
        <FeedbackContext.Provider value={{ showToast, confirmDialog, promptDialog }}>
            {children}

            {/* Floating Toast Stack */}
            <div className="pointer-events-none fixed top-20 right-4 z-[85] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5">
                <AnimatePresence>
                    {toasts.map((toast) => (
                        <motion.div
                            key={toast.id}
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
                            transition={{ duration: 0.18 }}
                            className="pointer-events-auto"
                        >
                            <AlertBanner
                                type={toast.type}
                                title={toast.title}
                                message={toast.message || ''}
                                onClose={() => dismissToast(toast.id)}
                                className="shadow-lg"
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Confirm / Prompt Dialog (Image 2 style) */}
            <AnimatePresence>
                {dialog && (
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0.05 : 0.16 }}
                        onClick={handleCancel}
                        className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
                    >
                        <motion.form
                            onSubmit={handleConfirm}
                            initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
                            animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
                            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-2xl border border-grey-border bg-white p-6"
                        >
                            <div className="flex items-start gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-grey-border bg-ivory/60 text-dark-green">
                                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                                </div>
                                <div className="min-w-0 flex-1 space-y-1.5">
                                    <h3 className="text-base font-bold text-dark-green">
                                        {dialog.options.title}
                                    </h3>
                                    {dialog.options.message && (
                                        <p className="text-sm leading-relaxed text-grey">
                                            {dialog.options.message}
                                        </p>
                                    )}
                                    {dialog.kind === 'prompt' && (
                                        <input
                                            ref={promptInputRef}
                                            type="text"
                                            value={promptValue}
                                            onChange={(e) => setPromptValue(e.target.value)}
                                            placeholder={dialog.options.placeholder}
                                            className="mt-3 h-10 w-full rounded-lg border border-grey-border bg-white px-3 text-sm text-dark-green focus:border-dark-green focus:outline-none"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="cursor-pointer rounded-[10px] border border-grey-border bg-white px-4 py-2 text-sm font-semibold text-dark-green transition-colors hover:bg-ivory"
                                >
                                    {dialog.options.cancelLabel || t.feedback.cancel}
                                </button>
                                <button
                                    type="submit"
                                    className={cn(
                                        'cursor-pointer rounded-[10px] px-4 py-2 text-sm font-semibold text-white transition-colors',
                                        dialog.kind === 'confirm' && dialog.options.destructive
                                            ? 'bg-gradient-to-b from-[#FF541F] to-[#E53B09] hover:from-[#FF6535] hover:to-[#EE4412]'
                                            : 'bg-[#173F35] hover:bg-[#215447]',
                                    )}
                                >
                                    {dialog.options.confirmLabel || t.feedback.confirm}
                                </button>
                            </div>
                        </motion.form>
                    </motion.div>
                )}
            </AnimatePresence>
        </FeedbackContext.Provider>
    );
}
