import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

export function FaqSection() {
    const { t } = useI18n();
    const shouldReduceMotion = useReducedMotion();
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const toggle = (index: number) => {
        setOpenIndex((prev) => (prev === index ? null : index));
    };

    return (
        <section id="faq" className="py-9 lg:py-12">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <h2 className="text-center text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                        {t.faq.title}
                    </h2>

                    <div className="mt-10 border-y border-dark-green/12 divide-y divide-dark-green/12">
                        {t.faq.items.map((item, index) => {
                            const isOpen = openIndex === index;
                            return (
                                <div key={item.q}>
                                    <button
                                        type="button"
                                        onClick={() => toggle(index)}
                                        aria-expanded={isOpen}
                                        className="group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors sm:py-5"
                                    >
                                        <span className="text-sm font-medium text-dark-green transition-colors group-hover:text-terracotta sm:text-base">
                                            {item.q}
                                        </span>
                                        <ChevronRight
                                            className={cn(
                                                'h-4 w-4 shrink-0 text-grey transition-transform duration-200 group-hover:text-terracotta',
                                                isOpen && 'rotate-90 text-terracotta',
                                            )}
                                            aria-hidden="true"
                                        />
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={
                                                    shouldReduceMotion
                                                        ? { opacity: 1 }
                                                        : { height: 0, opacity: 0 }
                                                }
                                                animate={
                                                    shouldReduceMotion
                                                        ? { opacity: 1 }
                                                        : { height: 'auto', opacity: 1 }
                                                }
                                                exit={
                                                    shouldReduceMotion
                                                        ? { opacity: 0 }
                                                        : { height: 0, opacity: 0 }
                                                }
                                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                                className="overflow-hidden"
                                            >
                                                <p className="pb-5 pr-8 text-sm leading-relaxed text-grey">
                                                    {item.a}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>

                    <p className="mt-8 text-center text-sm text-grey">
                        {t.faq.footerPrefix}{' '}
                        <Link
                            href="/contact"
                            className="font-medium text-dark-green underline underline-offset-4 transition-colors hover:text-terracotta"
                        >
                            {t.faq.footerLink}
                        </Link>
                    </p>
                </Reveal>
            </div>
        </section>
    );
}
