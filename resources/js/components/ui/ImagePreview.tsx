import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

interface PreviewState {
    src: string;
    title: string;
}

interface ImagePreviewContextValue {
    openPreview: (src: string, title: string) => void;
    closePreview: () => void;
}

const ImagePreviewContext = createContext<ImagePreviewContextValue>({
    openPreview: () => {},
    closePreview: () => {},
});

export function useImagePreview() {
    return useContext(ImagePreviewContext);
}

export function ImagePreviewProvider({ children }: { children: React.ReactNode }) {
    const [preview, setPreview] = useState<PreviewState | null>(null);
    const shouldReduceMotion = useReducedMotion();

    const openPreview = useCallback((src: string, title: string) => {
        if (!src) return;
        setPreview({ src, title });
    }, []);

    const closePreview = useCallback(() => {
        setPreview(null);
    }, []);

    useEffect(() => {
        if (!preview) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closePreview();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
        };
    }, [preview, closePreview]);

    return (
        <ImagePreviewContext.Provider value={{ openPreview, closePreview }}>
            {children}

            <AnimatePresence>
                {preview && (
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label={preview.title}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0.05 : 0.18 }}
                        onClick={closePreview}
                        className="fixed inset-0 z-[80] flex flex-col bg-black/85 backdrop-blur-xs"
                    >
                        {/* Top Bar: Title Left, Close X Right */}
                        <div
                            className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <p className="truncate text-sm font-semibold text-white sm:text-base">
                                {preview.title}
                            </p>
                            <button
                                type="button"
                                onClick={closePreview}
                                aria-label="Close preview"
                                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Centered Image */}
                        <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
                            <motion.img
                                initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                                animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
                                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                src={preview.src}
                                alt={preview.title}
                                onClick={(e) => e.stopPropagation()}
                                className="max-h-[82vh] max-w-[92vw] rounded-xl object-contain"
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </ImagePreviewContext.Provider>
    );
}
