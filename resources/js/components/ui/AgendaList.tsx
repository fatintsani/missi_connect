import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
    CalendarPlus,
    Check,
    ChevronDown,
    HelpCircle,
    MapPin,
    Mic,
    Tag,
    X,
} from 'lucide-react';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { MosqueEvent } from '@/types';

type RsvpStatus = 'accept' | 'maybe' | 'decline';

const RSVP_STORAGE_KEY = 'missi_event_rsvp';

function getMonthDay(dateString: string, locale: 'en' | 'id') {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) {
        return { month: '-', day: '-', time: '-', fullDate: dateString };
    }
    const loc = locale === 'id' ? 'id-ID' : 'en-US';
    return {
        month: new Intl.DateTimeFormat(loc, { month: 'short' }).format(d),
        day: new Intl.DateTimeFormat(loc, { day: 'numeric' }).format(d),
        time: new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', hour12: false }).format(d),
        fullDate: new Intl.DateTimeFormat(loc, {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        }).format(d),
    };
}

function buildGoogleCalendarUrl(ev: MosqueEvent): string {
    const start = new Date(ev.starts_at);
    const end = ev.ends_at ? new Date(ev.ends_at) : new Date(start.getTime() + 90 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: ev.title,
        dates: `${fmt(start)}/${fmt(end)}`,
        details: ev.description || '',
        location: ev.location || 'Masjid Missi Islam Majalengka',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadIcsFile(ev: MosqueEvent): void {
    const start = new Date(ev.starts_at);
    const end = ev.ends_at ? new Date(ev.ends_at) : new Date(start.getTime() + 90 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MissiConnect//Agenda//ID',
        'BEGIN:VEVENT',
        `UID:event-${ev.id}@missiconnect.id`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(start)}`,
        `DTEND:${fmt(end)}`,
        `SUMMARY:${ev.title}`,
        `DESCRIPTION:${(ev.description || '').replace(/\n/g, '\\n')}`,
        `LOCATION:${ev.location || 'Masjid Missi Islam Majalengka'}`,
        'END:VEVENT',
        'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${ev.slug}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function AgendaList({ events }: { events: MosqueEvent[] }) {
    const { locale, t } = useI18n();
    const prefersReducedMotion = useReducedMotion();
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [pinnedId, setPinnedId] = useState<number | null>(null);
    const [calendarMenuId, setCalendarMenuId] = useState<number | null>(null);
    const hoverTimer = useRef<number | null>(null);
    const [rsvps, setRsvps] = useState<Record<number, RsvpStatus>>(() => {
        if (typeof window === 'undefined') return {};
        try {
            const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch {
            return {};
        }
    });

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(rsvps));
        }
    }, [rsvps]);

    const setRsvp = (eventId: number, status: RsvpStatus) => {
        setRsvps((prev) => ({ ...prev, [eventId]: status }));
    };

    const handleRowClick = (id: number) => {
        if (pinnedId === id) {
            setPinnedId(null);
            setExpandedId(null);
        } else {
            setPinnedId(id);
            setExpandedId(id);
        }
    };

    return (
        <div className="space-y-3">
            {events.map((ev) => {
                const { month, day, time, fullDate } = getMonthDay(ev.starts_at, locale);
                const endInfo = ev.ends_at ? getMonthDay(ev.ends_at, locale) : null;
                const isOpen = expandedId === ev.id || pinnedId === ev.id;
                const rsvp = rsvps[ev.id];

                const clearHoverTimer = () => {
                    if (hoverTimer.current !== null) {
                        window.clearTimeout(hoverTimer.current);
                        hoverTimer.current = null;
                    }
                };

                return (
                    <div
                        key={ev.id}
                        onMouseEnter={() => {
                            if (pinnedId !== null) return;
                            clearHoverTimer();
                            hoverTimer.current = window.setTimeout(() => setExpandedId(ev.id), 90);
                        }}
                        onMouseLeave={() => {
                            if (pinnedId !== null) return;
                            clearHoverTimer();
                            hoverTimer.current = window.setTimeout(() => {
                                setExpandedId((cur) => (cur === ev.id ? null : cur));
                                setCalendarMenuId(null);
                            }, 120);
                        }}
                        className={cn(
                            'rounded-2xl border bg-white transition-all duration-250 ease-out',
                            isOpen ? 'border-dark-green/50' : 'border-grey-border hover:border-dark-green/40',
                        )}
                    >
                        {/* Summary Row (always visible, click to toggle/pin) */}
                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => handleRowClick(ev.id)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleRowClick(ev.id);
                                }
                            }}
                            aria-expanded={isOpen}
                            className="flex cursor-pointer flex-col gap-3.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5"
                        >
                            <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-4">
                                {/* Event Photo Thumbnail */}
                                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-grey-border bg-ivory-dark sm:h-14 sm:w-20">
                                    <img
                                        src={ev.cover_image || '/images/main.jpeg'}
                                        alt={ev.title}
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                {/* Compact Calendar Date Tile */}
                                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-grey-border bg-ivory text-center">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-terracotta">
                                        {month}
                                    </span>
                                    <span className="text-lg font-bold leading-tight text-dark-green">
                                        {day}
                                    </span>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-base font-bold leading-snug text-dark-green sm:truncate">
                                            {ev.title}
                                        </h3>
                                        <span className="shrink-0 rounded-md bg-soft-green-tint px-2 py-0.5 text-[11px] font-semibold capitalize text-dark-green">
                                            {ev.category}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs leading-relaxed text-grey sm:truncate">
                                        {fullDate} · {time}
                                        {endInfo ? ` – ${endInfo.time}` : ''} WIB
                                        {ev.location ? ` · ${ev.location}` : ''}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-grey-border/60 pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                                {rsvp && (
                                    <span
                                        className={cn(
                                            'inline-flex items-center gap-1 text-xs font-semibold',
                                            rsvp === 'accept'
                                                ? 'text-dark-green'
                                                : rsvp === 'maybe'
                                                  ? 'text-terracotta'
                                                  : 'text-grey',
                                        )}
                                    >
                                        {rsvp === 'accept' && <Check className="h-3.5 w-3.5" />}
                                        {rsvp === 'maybe' && <HelpCircle className="h-3.5 w-3.5" />}
                                        {rsvp === 'decline' && <X className="h-3.5 w-3.5" />}
                                        <span>
                                            {rsvp === 'accept'
                                                ? t.home.rsvpAccept
                                                : rsvp === 'maybe'
                                                  ? t.home.rsvpMaybe
                                                  : t.home.rsvpDecline}
                                        </span>
                                    </span>
                                )}

                                {ev.registration_status === 'open' && (
                                    <Link
                                        href={`/contact?subject=${encodeURIComponent(`${t.home.registerEvent}: ${ev.title}`)}`}
                                        onClick={(e) => e.stopPropagation()}
                                        className="rounded-[9px] border border-[#C92E04] bg-gradient-to-b from-[#FF541F] to-[#E53B09] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:from-[#FF6535] hover:to-[#EE4412]"
                                    >
                                        {t.home.registerEvent}
                                    </Link>
                                )}

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        downloadIcsFile(ev);
                                    }}
                                    title={t.home.addToCalendar}
                                    aria-label={t.home.addToCalendar}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-grey-border bg-ivory/70 text-dark-green hover:bg-ivory cursor-pointer"
                                >
                                    <CalendarPlus className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Expanded Detail Card (Smooth Motion) */}
                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    key="content"
                                    initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                                    className="overflow-hidden"
                                >
                                    <div className="border-t border-grey-border px-4 pt-4 pb-5 sm:px-5 space-y-4">
                                <div className="space-y-2.5 text-xs sm:text-sm text-grey">
                                    {ev.speaker && (
                                        <div className="flex items-center gap-2.5">
                                            <Mic className="h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                                            <span className="font-medium text-dark-green">{ev.speaker}</span>
                                        </div>
                                    )}
                                    {ev.location && (
                                        <div className="flex items-center gap-2.5">
                                            <MapPin className="h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                                            <span>{ev.location}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2.5">
                                        <Tag className="h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                                        <span className="capitalize">
                                            {ev.category} ·{' '}
                                            {ev.registration_status === 'info_only'
                                                ? t.home.openForAll
                                                : ev.registration_status}
                                        </span>
                                    </div>
                                </div>

                                {ev.description && (
                                    <RichTextContent
                                        html={ev.description}
                                        className="text-sm leading-relaxed text-grey"
                                    />
                                )}

                                {/* Bottom RSVP + Calendar Bar */}
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-grey-border pt-3.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-medium text-grey">{t.home.rsvpQuestion}</span>
                                        <div className="inline-flex rounded-[10px] border border-grey-border bg-ivory/70 p-0.5">
                                            <button
                                                type="button"
                                                onClick={() => setRsvp(ev.id, 'accept')}
                                                className={cn(
                                                    'inline-flex items-center gap-1 rounded-[7px] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                                                    rsvp === 'accept'
                                                        ? 'bg-dark-green text-white'
                                                        : 'text-dark-green hover:bg-white',
                                                )}
                                            >
                                                <Check className="h-3 w-3" />
                                                <span>{t.home.rsvpAccept}</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRsvp(ev.id, 'maybe')}
                                                className={cn(
                                                    'inline-flex items-center gap-1 rounded-[7px] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                                                    rsvp === 'maybe'
                                                        ? 'bg-terracotta text-white'
                                                        : 'text-dark-green hover:bg-white',
                                                )}
                                            >
                                                <HelpCircle className="h-3 w-3" />
                                                <span>{t.home.rsvpMaybe}</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRsvp(ev.id, 'decline')}
                                                className={cn(
                                                    'inline-flex items-center gap-1 rounded-[7px] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                                                    rsvp === 'decline'
                                                        ? 'bg-grey text-white'
                                                        : 'text-dark-green hover:bg-white',
                                                )}
                                            >
                                                <X className="h-3 w-3" />
                                                <span>{t.home.rsvpDecline}</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCalendarMenuId(calendarMenuId === ev.id ? null : ev.id)
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-[10px] border border-grey-border bg-ivory px-3 py-1.5 text-xs font-semibold text-dark-green hover:border-dark-green/50 cursor-pointer"
                                        >
                                            <CalendarPlus className="h-3.5 w-3.5" />
                                            <span>{t.home.addToCalendar}</span>
                                            <ChevronDown className="h-3 w-3" />
                                        </button>

                                        {calendarMenuId === ev.id && (
                                            <div className="absolute right-0 bottom-full z-20 mb-1.5 w-44 rounded-xl border border-grey-border bg-white p-1.5">
                                                <a
                                                    href={buildGoogleCalendarUrl(ev)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={() => setCalendarMenuId(null)}
                                                    className="block rounded-lg px-3 py-2 text-xs font-medium text-dark-green hover:bg-ivory"
                                                >
                                                    {t.home.googleCalendar}
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        downloadIcsFile(ev);
                                                        setCalendarMenuId(null);
                                                    }}
                                                    className="block w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-dark-green hover:bg-ivory cursor-pointer"
                                                >
                                                    {t.home.downloadIcs}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}
