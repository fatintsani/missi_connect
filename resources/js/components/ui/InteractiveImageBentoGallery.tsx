import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { useI18n } from '@/i18n';
import { cn, formatDate } from '@/lib/utils';

export interface BentoGalleryItem {
    id: number | string;
    title: string;
    desc: string;
    url: string;
    category?: string;
    takenAt?: string | null;
    mediaType?: string;
    span: string;
}

interface InteractiveImageBentoGalleryProps {
    imageItems: BentoGalleryItem[];
}

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 16, scale: 0.96 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: 'spring' as const, stiffness: 110, damping: 16 },
    },
};

function SplitPreviewModal({
    item,
    onClose,
    onPrev,
    onNext,
    hasNav,
}: {
    item: BentoGalleryItem;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
    hasNav: boolean;
}) {
    const { locale } = useI18n();
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (hasNav && e.key === 'ArrowLeft') onPrev();
            if (hasNav && e.key === 'ArrowRight') onNext();
        };
        document.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
        };
    }, [hasNav, onClose, onNext, onPrev]);

    return (
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.05 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs sm:p-6"
        >
            <motion.div
                initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-grey-border bg-white lg:grid-cols-12"
            >
                {/* Left Side: Full-Bleed Media Canvas */}
                <div className="relative min-h-[280px] overflow-hidden bg-[#101C18] sm:min-h-[380px] lg:col-span-8 lg:min-h-[520px]">
                    <img
                        src={item.url}
                        alt={item.title}
                        className="absolute inset-0 h-full w-full object-cover"
                    />

                    {hasNav && (
                        <>
                            <button
                                type="button"
                                onClick={onPrev}
                                aria-label="Previous"
                                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                            <button
                                type="button"
                                onClick={onNext}
                                aria-label="Next"
                                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
                            >
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        </>
                    )}
                </div>

                {/* Right Side: Split Detail Sidebar */}
                <div className="flex flex-col justify-between bg-white p-6 lg:col-span-4 lg:p-7">
                    <div>
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#173F35] p-1.5">
                                    <img
                                        src="/images/logo/logo_main_white.png"
                                        alt="Masjid Missi Islam"
                                        className="h-full w-full object-contain"
                                    />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-dark-green">
                                        Masjid Missi Islam
                                    </p>
                                    <p className="text-xs text-grey">
                                        {[
                                            item.category,
                                            item.takenAt ? formatDate(item.takenAt, locale) : null,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-grey transition-colors hover:bg-ivory hover:text-dark-green"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="mt-6 space-y-3">
                            <h3 className="text-xl font-bold tracking-tight text-dark-green">
                                {item.title}
                            </h3>
                            {item.desc && (
                                <p className="text-sm leading-relaxed text-grey">{item.desc}</p>
                            )}
                        </div>
                    </div>

                    <div className="mt-8 space-y-4 border-t border-grey-border pt-5">
                        <div className="flex flex-wrap items-center gap-2">
                            {item.category && (
                                <span className="inline-flex items-center rounded-full border border-grey-border bg-ivory/70 px-3 py-1 text-xs font-medium text-dark-green">
                                    {item.category}
                                </span>
                            )}
                            {item.mediaType && (
                                <span className="inline-flex items-center rounded-full border border-grey-border bg-ivory/70 px-3 py-1 text-xs font-medium capitalize text-grey">
                                    {item.mediaType}
                                </span>
                            )}
                        </div>

                        <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#173F35] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#215447]"
                        >
                            <span>{locale === 'id' ? 'Buka Gambar Penuh' : 'Open Full Image'}</span>
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

export function InteractiveImageBentoGallery({ imageItems }: InteractiveImageBentoGalleryProps) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [dragConstraint, setDragConstraint] = useState(0);
    const isDraggingRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        const calculateConstraints = () => {
            if (gridRef.current && containerRef.current) {
                const containerWidth = containerRef.current.offsetWidth;
                const gridWidth = gridRef.current.scrollWidth;
                const newConstraint = Math.min(0, containerWidth - gridWidth - 32);
                setDragConstraint(newConstraint);
            }
        };

        calculateConstraints();
        window.addEventListener('resize', calculateConstraints);
        return () => window.removeEventListener('resize', calculateConstraints);
    }, [imageItems]);

    const handleOpen = (index: number) => {
        if (isDraggingRef.current) return;
        setSelectedIndex(index);
    };

    const selectedItem = selectedIndex !== null ? imageItems[selectedIndex] ?? null : null;

    return (
        <div className="relative w-full overflow-hidden">
            <div
                ref={containerRef}
                className="relative w-full cursor-grab active:cursor-grabbing"
            >
                <motion.div
                    className="w-max"
                    drag={dragConstraint < 0 ? 'x' : false}
                    dragConstraints={{ left: dragConstraint, right: 0 }}
                    dragElastic={0.05}
                    onDragStart={() => {
                        isDraggingRef.current = true;
                    }}
                    onDragEnd={() => {
                        window.setTimeout(() => {
                            isDraggingRef.current = false;
                        }, 80);
                    }}
                >
                    <motion.div
                        ref={gridRef}
                        className="grid auto-cols-[minmax(16rem,19rem)] grid-flow-col grid-rows-2 gap-4 px-4 sm:px-6 lg:px-8"
                        variants={shouldReduceMotion ? undefined : containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                    >
                        {imageItems.map((item, idx) => (
                            <motion.div
                                key={item.id}
                                variants={shouldReduceMotion ? undefined : itemVariants}
                                className={cn(
                                    'group relative flex min-h-[14rem] cursor-pointer items-end overflow-hidden rounded-2xl border border-grey-border bg-white p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta',
                                    item.span,
                                )}
                                whileHover={shouldReduceMotion ? undefined : { scale: 1.015 }}
                                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                                onClick={() => handleOpen(idx)}
                                onKeyDown={(e) => e.key === 'Enter' && handleOpen(idx)}
                                tabIndex={0}
                                role="button"
                                aria-label={`Preview ${item.title}`}
                            >
                                <img
                                    src={item.url}
                                    alt={item.title}
                                    draggable={false}
                                    className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                                <div className="relative z-10 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                                    {item.category && (
                                        <span className="mb-2 inline-block rounded-full bg-white/18 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                                            {item.category}
                                        </span>
                                    )}
                                    <h3 className="text-base font-bold leading-snug text-white sm:text-lg">
                                        {item.title}
                                    </h3>
                                    {item.desc && (
                                        <p className="mt-1 line-clamp-2 text-xs text-white/80 sm:text-sm">
                                            {item.desc}
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </motion.div>
            </div>

            <AnimatePresence>
                {selectedItem && (
                    <SplitPreviewModal
                        item={selectedItem}
                        onClose={() => setSelectedIndex(null)}
                        hasNav={imageItems.length > 1}
                        onPrev={() =>
                            setSelectedIndex((prev) =>
                                prev === null ? 0 : (prev - 1 + imageItems.length) % imageItems.length,
                            )
                        }
                        onNext={() =>
                            setSelectedIndex((prev) =>
                                prev === null ? 0 : (prev + 1) % imageItems.length,
                            )
                        }
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
