import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Clock, MapPin, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { useImagePreview } from '@/components/ui/ImagePreview';
import { RichTextContent, stripHtmlToText } from '@/components/ui/RichTextContent';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type { GalleryItem, MosqueEvent, Program } from '@/types';

interface ProgramDetailProps {
    program: Program;
    relatedEvents: MosqueEvent[];
    galleries: GalleryItem[];
}

export default function ProgramDetail({ program, relatedEvents, galleries }: ProgramDetailProps) {
    const { locale, t } = useI18n();
    const { openPreview } = useImagePreview();
    const isRegistrationOpen =
        program.is_registration_open ?? program.registration_status === 'open';
    const registerHref = `/programs/${program.slug}/register`;

    return (
        <PublicLayout>
            <Head title={`${program.title} | ${t.nav.programs}`} />

            <section className="py-10 lg:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                        {/* Left Column: Clean Editorial Content */}
                        <article className="space-y-6 lg:col-span-8">
                            <Reveal>
                                <div className="space-y-4">
                                    <span className="inline-flex items-center rounded-md border border-grey-border bg-white/75 px-2.5 py-0.5 text-xs font-medium text-dark-green">
                                        {program.category}
                                    </span>

                                    <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]">
                                        {program.title}
                                    </h1>

                                    <p className="text-sm text-grey">
                                        {[program.schedule_text, program.location]
                                            .filter(Boolean)
                                            .join(' / ') || 'Masjid Missi Islam Majalengka'}
                                    </p>
                                </div>

                                {program.cover_image && (
                                    <button
                                        type="button"
                                        onClick={() => openPreview(program.cover_image!, program.title)}
                                        className="mt-6 block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-grey-border text-left"
                                    >
                                        <img
                                            src={program.cover_image}
                                            alt={program.title}
                                            className="aspect-[16/9] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                                        />
                                    </button>
                                )}

                                <div className="mt-8 space-y-6">
                                    {program.summary && (
                                        <RichTextContent
                                            html={program.summary}
                                            className="text-base leading-relaxed text-dark-green/90 sm:text-lg"
                                        />
                                    )}

                                    <div className="space-y-3 pt-2">
                                        <h2 className="text-xl font-bold tracking-tight text-dark-green">
                                            {t.programs.descTitle}
                                        </h2>
                                        <RichTextContent
                                            html={program.description}
                                            className="text-base leading-relaxed text-grey"
                                        />
                                    </div>

                                    {program.objectives && (
                                        <div className="space-y-3 pt-2">
                                            <h2 className="text-xl font-bold tracking-tight text-dark-green">
                                                {t.programs.objectivesTitle}
                                            </h2>
                                            <RichTextContent
                                                html={program.objectives}
                                                className="text-base leading-relaxed text-grey"
                                            />
                                        </div>
                                    )}
                                </div>

                                {galleries.length > 0 && (
                                    <div className="mt-10 space-y-4 border-t border-grey-border pt-8">
                                        <h2 className="text-lg font-bold text-dark-green">
                                            {t.programs.galleryTitle}
                                        </h2>
                                        <div className="grid gap-4 sm:grid-cols-3">
                                            {galleries.map((item) => (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => openPreview(item.media_url, item.title)}
                                                    className="cursor-zoom-in overflow-hidden rounded-xl border border-grey-border"
                                                >
                                                    <img
                                                        src={item.thumbnail_url || item.media_url}
                                                        alt={item.title}
                                                        className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-105"
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="mt-10 border-t border-grey-border pt-6">
                                    <Link
                                        href="/programs"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                                    >
                                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                        <span>{t.programs.backToList}</span>
                                    </Link>
                                </div>
                            </Reveal>
                        </article>

                        {/* Right Column: Sticky Editorial Sidebar */}
                        <aside className="space-y-8 lg:sticky lg:top-24 lg:col-span-4">
                            <Reveal delay={0.06}>
                                {/* Program Execution Card */}
                                <div className="rounded-2xl border border-grey-border bg-white/75 p-6">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#173F35] p-1.5">
                                            <img
                                                src="/images/logo/logo_main_white.png"
                                                alt="Masjid Missi Islam"
                                                className="h-full w-full object-contain"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-dark-green">
                                                Masjid Missi Islam
                                            </p>
                                            <p className="text-xs text-grey">{t.programs.executionTitle}</p>
                                        </div>
                                    </div>

                                    <ul className="mt-5 space-y-3 text-sm text-grey">
                                        {program.schedule_text && (
                                            <li className="flex items-start gap-2.5">
                                                <Clock
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                                                    aria-hidden="true"
                                                />
                                                <span>{program.schedule_text}</span>
                                            </li>
                                        )}
                                        {program.location && (
                                            <li className="flex items-start gap-2.5">
                                                <MapPin
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                                                    aria-hidden="true"
                                                />
                                                <span>{program.location}</span>
                                            </li>
                                        )}
                                        {program.target_participants && (
                                            <li className="flex items-start gap-2.5">
                                                <Users
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                                                    aria-hidden="true"
                                                />
                                                <span>{stripHtmlToText(program.target_participants)}</span>
                                            </li>
                                        )}
                                        <li className="flex items-start gap-2.5">
                                            <CalendarDays
                                                className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                                                aria-hidden="true"
                                            />
                                            <span className="capitalize">
                                                {t.programs.regStatusLabel}: {program.registration_status}
                                                {program.quota !== null &&
                                                    program.quota !== undefined && (
                                                        <span className="ml-1.5 text-xs text-dark-green font-semibold normal-case">
                                                            ({program.remaining_quota ?? 0}/
                                                            {program.quota}{' '}
                                                            {locale === 'id' ? 'tersedia' : 'left'})
                                                        </span>
                                                    )}
                                            </span>
                                        </li>
                                    </ul>

                                    <div className="mt-6">
                                        {isRegistrationOpen ? (
                                            <Button
                                                href={registerHref}
                                                variant="primary"
                                                className="w-full"
                                            >
                                                {t.programs.registerNow}
                                            </Button>
                                        ) : (
                                            <Button
                                                href={`/contact?subject=${encodeURIComponent(`Info Program: ${program.title}`)}`}
                                                variant="outline"
                                                className="w-full"
                                            >
                                                {locale === 'id'
                                                    ? 'Hubungi Pengurus'
                                                    : 'Contact Organizer'}
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {/* Related Events List */}
                                {relatedEvents.length > 0 && (
                                    <div className="mt-8 space-y-4">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-grey">
                                            {t.programs.relatedEventsTitle}
                                        </p>
                                        <div className="space-y-4">
                                            {relatedEvents.map((ev) => (
                                                <div key={ev.id} className="space-y-1">
                                                    <p className="text-sm font-semibold text-dark-green">
                                                        {ev.title}
                                                    </p>
                                                    <p className="text-xs text-grey">
                                                        {formatDate(ev.starts_at, locale)} / {ev.location}
                                                    </p>
                                                    {ev.registration_status === 'open' &&
                                                        isRegistrationOpen && (
                                                            <Link
                                                                href={`/programs/${program.slug}/register?event=${ev.id}`}
                                                                className="inline-block text-xs font-semibold text-terracotta hover:underline"
                                                            >
                                                                {locale === 'id'
                                                                    ? 'Daftar agenda ini →'
                                                                    : 'Register for this event →'}
                                                            </Link>
                                                        )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Bottom Helper Line */}
                                <div className="mt-8 space-y-2 border-t border-grey-border pt-6">
                                    <p className="text-xs leading-relaxed text-grey">
                                        {t.programs.registerNote}{' '}
                                        <Link
                                            href="/contact"
                                            className="font-medium text-dark-green underline underline-offset-4 transition-colors hover:text-terracotta"
                                        >
                                            {t.nav.contact}
                                        </Link>
                                    </p>
                                </div>
                            </Reveal>
                        </aside>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
