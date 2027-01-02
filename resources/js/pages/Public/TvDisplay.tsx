import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Maximize2,
    MoonStar,
    QrCode,
    Volume2,
    VolumeX,
} from 'lucide-react';
import { playTvNotificationSound, unlockTvAudio, type TvAudioPreset } from '@/lib/tvAudio';
import { cn } from '@/lib/utils';

export interface TvDisplayConfig {
    enabled: boolean;
    theme: 'missi-emerald' | 'missi-ivory' | 'midnight-gold';
    mosque_name: string;
    tagline: string;
    logo_url: string;
    timezone: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura';
    hijri_offset: number;
    show_seconds: boolean;
    show_hijri: boolean;
    show_terbit: boolean;
    show_qris: boolean;
    show_ticker: boolean;
    friday_jumat_mode: boolean;
    slide_duration: number;
    slide_transition: 'fade' | 'slide' | 'zoom';
    video_muted: boolean;
    qris_rotate_seconds: number;
    ticker_badge: string;
    ticker_speed: 'slow' | 'normal' | 'fast';
    refresh_interval: number;
    iqamah_countdown_enabled: boolean;
    iqamah_minutes: Record<string, number>;
    quiet_mode_enabled: boolean;
    quiet_mode_minutes: number;
    quiet_mode_message: string;
    terbit_fallback: string;
    audio_adhan_enabled: boolean;
    audio_adhan_preset: TvAudioPreset;
    audio_adhan_url: string;
    audio_iqamah_enabled: boolean;
    audio_iqamah_preset: TvAudioPreset;
    audio_iqamah_url: string;
    audio_volume: number;
    audio_bg_enabled: boolean;
    audio_bg_source: 'api' | 'custom';
    audio_bg_qari: string;
    audio_bg_surahs: number[];
    audio_bg_play_mode: 'sequential' | 'shuffle';
    audio_bg_url: string;
    audio_bg_volume: number;
    audio_bg_pause_quiet: boolean;
}

export interface TvPrayerItem {
    id: number;
    key: string;
    prayer_name: string;
    adhan_time: string;
    iqamah_time: string | null;
    iqamah_minutes: number;
    is_prayer: boolean;
    notes: string | null;
    sort_order: number;
    is_active: boolean;
}

export interface TvSlideItem {
    id: number;
    title: string;
    subtitle: string | null;
    show_caption: boolean;
    media_type: 'image' | 'video' | 'quote' | 'campaign';
    media_url: string | null;
    quote_text: string | null;
    quote_source: string | null;
    duration_seconds: number;
    campaign: {
        id: number;
        title: string;
        slug: string;
        summary: string | null;
        target_amount: number;
        verified_amount: number;
        cover_image: string | null;
    } | null;
}

export interface TvInfaqCardItem {
    id: number;
    title: string;
    subtitle: string | null;
    bank_name: string | null;
    account_number: string | null;
    account_name: string | null;
    qris_image_url: string | null;
    accent_label: string | null;
}

export interface TvTickerItem {
    id: number;
    content: string;
    badge: string | null;
}

export interface TvMurottalTrack {
    nomor: number;
    namaLatin: string;
    arti: string;
    qari: string;
    url: string;
}

export interface TvDisplayPayload {
    config: TvDisplayConfig;
    prayers: TvPrayerItem[];
    prayerMeta: {
        source: string;
        location: string;
        date_label: string;
    };
    slides: TvSlideItem[];
    infaqCards: TvInfaqCardItem[];
    tickers: TvTickerItem[];
    murottalPlaylist: TvMurottalTrack[];
    serverTime: {
        iso: string;
        hijri_label: string;
        timezone_label: string;
    };
}

const THEME_STYLES = {
    'missi-emerald': {
        canvas: 'bg-[#071612] text-[#F5F1E8]',
        ambient:
            'radial-gradient(ellipse 70% 45% at 15% 15%, rgba(33, 84, 71, 0.55), transparent 70%), radial-gradient(ellipse 60% 40% at 85% 30%, rgba(201, 111, 74, 0.16), transparent 72%), radial-gradient(ellipse 60% 45% at 50% 90%, rgba(168, 197, 174, 0.12), transparent 70%)',
        card: 'bg-[#0F2B24]/80 border-[#A8C5AE]/20 text-[#F5F1E8]',
        mutedText: 'text-[#A8C5AE]',
        subtleText: 'text-[#D7E6DA]/80',
        countdownCard:
            'bg-gradient-to-br from-[#2B5A49] via-[#1D4638] to-[#122D24] border-[#E5B85C]/40 text-[#F5F1E8]',
        countdownHighlight: 'text-[#F3CE74]',
        activePrayer:
            'bg-gradient-to-b from-[#F0C869] via-[#DFAC44] to-[#C98A2C] border-[#F6DA92] text-[#091A15]',
        inactivePrayer: 'bg-[#0D251F]/85 border-[#A8C5AE]/18 text-[#F5F1E8]',
        tickerBar: 'bg-[#0B201A]/90 border-[#A8C5AE]/20 text-[#F5F1E8]',
        tickerBadge: 'bg-[#C96F4A] text-[#F5F1E8]',
        dotActive: 'bg-[#F0C869]',
        dotIdle: 'bg-[#A8C5AE]/35',
    },
    'missi-ivory': {
        canvas: 'bg-[#F5F1E8] text-[#173F35]',
        ambient:
            'radial-gradient(ellipse 65% 42% at 12% 14%, rgba(168, 197, 174, 0.35), transparent 70%), radial-gradient(ellipse 55% 38% at 88% 34%, rgba(201, 111, 74, 0.14), transparent 72%)',
        card: 'bg-white/90 border-[#D9D5C9] text-[#173F35]',
        mutedText: 'text-[#737B78]',
        subtleText: 'text-[#215447]/80',
        countdownCard:
            'bg-gradient-to-br from-[#173F35] via-[#1E4D41] to-[#0F2B24] border-[#215447] text-[#F5F1E8]',
        countdownHighlight: 'text-[#F3CE74]',
        activePrayer:
            'bg-gradient-to-b from-[#173F35] to-[#0F2B24] border-[#173F35] text-[#F5F1E8]',
        inactivePrayer: 'bg-white/90 border-[#D9D5C9] text-[#173F35]',
        tickerBar: 'bg-[#173F35] border-[#215447] text-[#F5F1E8]',
        tickerBadge: 'bg-[#C96F4A] text-white',
        dotActive: 'bg-[#C96F4A]',
        dotIdle: 'bg-[#173F35]/25',
    },
    'midnight-gold': {
        canvas: 'bg-[#071124] text-[#F8FAFC]',
        ambient:
            'radial-gradient(ellipse 65% 45% at 18% 18%, rgba(30, 58, 138, 0.38), transparent 70%), radial-gradient(ellipse 55% 38% at 85% 25%, rgba(217, 164, 65, 0.18), transparent 72%)',
        card: 'bg-[#0D1C3A]/85 border-white/12 text-[#F8FAFC]',
        mutedText: 'text-slate-300',
        subtleText: 'text-slate-300/80',
        countdownCard:
            'bg-gradient-to-br from-[#5C4924] via-[#413319] to-[#261E0F] border-[#E5B85C]/40 text-[#F8FAFC]',
        countdownHighlight: 'text-[#F8D978]',
        activePrayer:
            'bg-gradient-to-b from-[#F4D17A] via-[#DFB04A] to-[#C28D28] border-[#F8E2A6] text-[#091224]',
        inactivePrayer: 'bg-[#0C1A36]/85 border-white/12 text-[#F8FAFC]',
        tickerBar: 'bg-[#0A162E]/90 border-white/12 text-[#F8FAFC]',
        tickerBadge: 'bg-[#E5B85C] text-[#091224]',
        dotActive: 'bg-[#F4D17A]',
        dotIdle: 'bg-white/25',
    },
};

function getTimePartsInZone(date: Date, timeZone: string) {
    const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    const hour = Number(get('hour'));
    const minute = Number(get('minute'));
    const second = Number(get('second'));

    return {
        hour,
        minute,
        second,
        hh: String(hour).padStart(2, '0'),
        mm: String(minute).padStart(2, '0'),
        ss: String(second).padStart(2, '0'),
        totalSeconds: hour * 3600 + minute * 60 + second,
    };
}

function getGregorianDateLabel(date: Date, timeZone: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        timeZone,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

function parseHmToSeconds(hm: string): number | null {
    const match = hm.match(/^(\d{1,2})[:.](\d{2})$/);
    if (!match) return null;
    return Number(match[1]) * 3600 + Number(match[2]) * 60;
}

function formatCountdown(diffSeconds: number): string {
    const safe = Math.max(0, Math.floor(diffSeconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;

    if (h > 0) {
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function TvDisplay(initialProps: TvDisplayPayload) {
    const [payload, setPayload] = useState<TvDisplayPayload>(initialProps);
    const [now, setNow] = useState<Date>(() => new Date());
    const [slideIdx, setSlideIdx] = useState(0);
    const [qrisIdx, setQrisIdx] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [userMuted, setUserMuted] = useState(initialProps.config.video_muted);
    const [controlsVisible, setControlsVisible] = useState(false);
    const hideTimerRef = useRef<number | null>(null);
    const bgAudioRef = useRef<HTMLAudioElement | null>(null);
    const [murottalIdx, setMurottalIdx] = useState(0);
    const triggeredAdhanRef = useRef<string | null>(null);
    const triggeredIqamahRef = useRef<string | null>(null);

    const { config, prayers, slides, infaqCards, tickers, murottalPlaylist = [], serverTime } = payload;
    const theme = THEME_STYLES[config.theme] ?? THEME_STYLES['missi-emerald'];

    useEffect(() => {
        setUserMuted(config.video_muted);
    }, [config.video_muted]);

    // 1-second real-time clock tick
    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    // Live polling from /tv/data so admin edits appear automatically on TV
    useEffect(() => {
        const intervalMs = Math.max(15, config.refresh_interval) * 1000;
        const poller = window.setInterval(async () => {
            try {
                const res = await fetch('/tv/data', {
                    headers: { Accept: 'application/json' },
                });
                if (res.ok) {
                    const fresh: TvDisplayPayload = await res.json();
                    setPayload(fresh);
                }
            } catch {
                // Keep showing cached state if temporarily offline
            }
        }, intervalMs);

        return () => window.clearInterval(poller);
    }, [config.refresh_interval]);

    // Slide rotation (for non-video slides; video slides advance onEnded)
    const activeSlide = slides.length > 0 ? slides[slideIdx % slides.length] : null;
    const advanceSlide = useCallback(() => {
        if (slides.length <= 1) return;
        setSlideIdx((prev) => (prev + 1) % slides.length);
    }, [slides.length]);

    useEffect(() => {
        if (slides.length <= 1 || !activeSlide) return;
        if (activeSlide.media_type === 'video') return;

        const durationMs = Math.max(3, activeSlide.duration_seconds || config.slide_duration) * 1000;
        const timer = window.setTimeout(advanceSlide, durationMs);
        return () => window.clearTimeout(timer);
    }, [activeSlide, advanceSlide, config.slide_duration, slides.length]);

    // Infaq / QRIS card rotation
    useEffect(() => {
        if (infaqCards.length <= 1) return;
        const timer = window.setInterval(() => {
            setQrisIdx((prev) => (prev + 1) % infaqCards.length);
        }, Math.max(5, config.qris_rotate_seconds) * 1000);
        return () => window.clearInterval(timer);
    }, [infaqCards.length, config.qris_rotate_seconds]);

    // Show floating controls on mouse move, auto-hide after 3s
    const revealControls = useCallback(() => {
        setControlsVisible(true);
        if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), 3000);
    }, []);

    useEffect(() => {
        const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener('fullscreenchange', onFsChange);
        return () => document.removeEventListener('fullscreenchange', onFsChange);
    }, []);

    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch {
            // Ignore if blocked by browser policy
        }
    };

    const timeParts = useMemo(
        () => getTimePartsInZone(now, config.timezone),
        [now, config.timezone],
    );
    const gregorianDate = useMemo(
        () => getGregorianDateLabel(now, config.timezone),
        [now, config.timezone],
    );

    // Determine current prayer state: Quiet Mode, Iqamah Countdown, or Next Prayer Countdown
    const prayerState = useMemo(() => {
        const nowSec = timeParts.totalSeconds;
        const parsed = prayers
            .map((p) => ({
                ...p,
                adhanSec: parseHmToSeconds(p.adhan_time),
                iqamahSec: p.iqamah_time ? parseHmToSeconds(p.iqamah_time) : null,
            }))
            .filter((p) => p.adhanSec !== null);

        // 1. Check Quiet / Shalat Mode (between iqamah and iqamah + quiet_mode_minutes)
        if (config.quiet_mode_enabled) {
            for (const p of parsed) {
                if (!p.is_prayer || p.iqamahSec === null) continue;
                const quietEnd = p.iqamahSec + config.quiet_mode_minutes * 60;
                if (nowSec >= p.iqamahSec && nowSec < quietEnd) {
                    return {
                        mode: 'quiet' as const,
                        activePrayer: p,
                        remainingSeconds: quietEnd - nowSec,
                    };
                }
            }
        }

        // 2. Check Iqamah Countdown Mode (between adhan and iqamah)
        if (config.iqamah_countdown_enabled) {
            for (const p of parsed) {
                if (!p.is_prayer || p.adhanSec === null || p.iqamahSec === null) continue;
                if (nowSec >= p.adhanSec && nowSec < p.iqamahSec) {
                    return {
                        mode: 'iqamah' as const,
                        activePrayer: p,
                        remainingSeconds: p.iqamahSec - nowSec,
                    };
                }
            }
        }

        // 3. Normal Mode: find next upcoming prayer (including Terbit or only prayers? Include all visible, or prefer next)
        const nextToday = parsed.find((p) => (p.adhanSec ?? 0) > nowSec);
        if (nextToday && nextToday.adhanSec !== null) {
            return {
                mode: 'upcoming' as const,
                activePrayer: nextToday,
                remainingSeconds: nextToday.adhanSec - nowSec,
            };
        }

        // Past Isya -> wrap around to Subuh tomorrow
        const firstTomorrow = parsed[0];
        if (firstTomorrow && firstTomorrow.adhanSec !== null) {
            return {
                mode: 'upcoming' as const,
                activePrayer: firstTomorrow,
                remainingSeconds: 86400 - nowSec + firstTomorrow.adhanSec,
            };
        }

        return null;
    }, [
        prayers,
        timeParts.totalSeconds,
        config.quiet_mode_enabled,
        config.quiet_mode_minutes,
        config.iqamah_countdown_enabled,
    ]);

    const activeInfaq =
        infaqCards.length > 0 ? infaqCards[qrisIdx % infaqCards.length] : null;

    const tickerDuration =
        config.ticker_speed === 'slow' ? '55s' : config.ticker_speed === 'fast' ? '24s' : '38s';

    const tickerString = useMemo(
        () => tickers.map((item) => item.content),
        [tickers],
    );

    // Trigger Adzan & Iqamah notification sound once at the exact transition
    useEffect(() => {
        const nowSec = timeParts.totalSeconds;
        const todayKey = now.toISOString().slice(0, 10);

        for (const p of prayers) {
            if (!p.is_prayer) continue;
            const adhanSec = parseHmToSeconds(p.adhan_time);
            const iqamahSec = p.iqamah_time ? parseHmToSeconds(p.iqamah_time) : null;

            if (
                config.audio_adhan_enabled &&
                adhanSec !== null &&
                nowSec >= adhanSec &&
                nowSec <= adhanSec + 2
            ) {
                const key = `${todayKey}-${p.key}-adhan`;
                if (triggeredAdhanRef.current !== key) {
                    triggeredAdhanRef.current = key;
                    playTvNotificationSound(
                        config.audio_adhan_preset,
                        config.audio_volume,
                        config.audio_adhan_url,
                    );
                }
            }

            if (
                config.audio_iqamah_enabled &&
                iqamahSec !== null &&
                nowSec >= iqamahSec &&
                nowSec <= iqamahSec + 2
            ) {
                const key = `${todayKey}-${p.key}-iqamah`;
                if (triggeredIqamahRef.current !== key) {
                    triggeredIqamahRef.current = key;
                    playTvNotificationSound(
                        config.audio_iqamah_preset,
                        config.audio_volume,
                        config.audio_iqamah_url,
                    );
                }
            }
        }
    }, [
        now,
        timeParts.totalSeconds,
        prayers,
        config.audio_adhan_enabled,
        config.audio_adhan_preset,
        config.audio_adhan_url,
        config.audio_iqamah_enabled,
        config.audio_iqamah_preset,
        config.audio_iqamah_url,
        config.audio_volume,
    ]);

    const autoMutedForPrayer =
        prayerState?.mode === 'iqamah' || prayerState?.mode === 'quiet';
    const effectiveMuted = userMuted || autoMutedForPrayer;

    const toggleMasterSound = () => {
        unlockTvAudio();
        setUserMuted((prev) => !prev);
    };

    const activeMurottal =
        murottalPlaylist.length > 0
            ? murottalPlaylist[murottalIdx % murottalPlaylist.length]
            : null;

    const advanceMurottal = useCallback(() => {
        if (murottalPlaylist.length <= 1) return;
        if (config.audio_bg_play_mode === 'shuffle') {
            setMurottalIdx((prev) => {
                let next = Math.floor(Math.random() * murottalPlaylist.length);
                if (next === prev) next = (prev + 1) % murottalPlaylist.length;
                return next;
            });
            return;
        }
        setMurottalIdx((prev) => (prev + 1) % murottalPlaylist.length);
    }, [murottalPlaylist.length, config.audio_bg_play_mode]);

    // Background Murottal / Audio player (respects master mute, Quiet/Iqamah auto-mute, and unmuted video)
    useEffect(() => {
        const audio = bgAudioRef.current;
        if (!audio) return;

        const isQuietPaused =
            (config.audio_bg_pause_quiet && prayerState?.mode === 'quiet') ||
            prayerState?.mode === 'iqamah';
        const isVideoPlayingWithSound =
            activeSlide?.media_type === 'video' && !effectiveMuted;
        const shouldPlay =
            !userMuted &&
            config.audio_bg_enabled &&
            Boolean(activeMurottal?.url) &&
            !isQuietPaused &&
            !isVideoPlayingWithSound;

        audio.muted = effectiveMuted;
        audio.volume = Math.max(0, Math.min(1, config.audio_bg_volume / 100));

        if (shouldPlay) {
            void audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    }, [
        userMuted,
        effectiveMuted,
        config.audio_bg_enabled,
        activeMurottal?.url,
        config.audio_bg_volume,
        config.audio_bg_pause_quiet,
        prayerState?.mode,
        activeSlide?.media_type,
    ]);

    const transitionVariants = {
        fade: {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
        },
        slide: {
            initial: { opacity: 0, x: 28 },
            animate: { opacity: 1, x: 0 },
            exit: { opacity: 0, x: -28 },
        },
        zoom: {
            initial: { opacity: 0, scale: 1.03 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, scale: 0.98 },
        },
    }[config.slide_transition];

    const showRightColumn = true;
    const showQrisCard = config.show_qris && activeInfaq !== null;

    const resolvedLogoUrl =
        config.theme === 'missi-ivory'
            ? !config.logo_url || config.logo_url === '/images/logo/logo_main_white.svg'
                ? '/images/logo/logo_main.svg'
                : config.logo_url
            : !config.logo_url || config.logo_url === '/images/logo/logo_main.svg'
              ? '/images/logo/logo_main_white.svg'
              : config.logo_url;

    return (
        <div
            onMouseMove={revealControls}
            onClick={unlockTvAudio}
            className={cn(
                'relative flex h-screen w-screen flex-col overflow-hidden select-none',
                theme.canvas,
            )}
            style={{ backgroundImage: theme.ambient }}
        >
            <Head title={`${config.mosque_name} | TV Informasi Masjid`} />

            {activeMurottal?.url && (
                <audio
                    ref={bgAudioRef}
                    key={activeMurottal.url}
                    src={activeMurottal.url}
                    loop={murottalPlaylist.length === 1}
                    onEnded={advanceMurottal}
                    preload="auto"
                />
            )}

            {/* Floating hover-only controls (hidden while in fullscreen) */}
            {!isFullscreen && (
                <div
                    className={cn(
                        'fixed right-5 bottom-14 z-50 flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-md transition-opacity duration-300',
                        controlsVisible ? 'opacity-100' : 'pointer-events-none opacity-0',
                    )}
                >
                    <button
                        type="button"
                        onClick={toggleMasterSound}
                        className="flex items-center gap-1 rounded-full px-2 py-1 hover:bg-white/15"
                        title={userMuted ? 'Nyalakan semua suara TV' : 'Matikan semua suara TV'}
                    >
                        {effectiveMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        <span>{effectiveMuted ? 'Mute' : 'Sound'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={toggleFullscreen}
                        className="flex items-center gap-1 rounded-full px-2 py-1 hover:bg-white/15"
                        title="Layar Penuh"
                    >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Fullscreen</span>
                    </button>
                </div>
            )}

            {/* Quiet / Shalat Mode Overlay */}
            <AnimatePresence>
                {prayerState?.mode === 'quiet' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#040B09]/95 px-10 text-center text-[#F5F1E8] backdrop-blur-xl"
                    >
                        <MoonStar className="mb-6 h-16 w-16 text-[#E5B85C]" />
                        <p className="text-sm font-semibold tracking-[0.28em] text-[#A8C5AE] uppercase">
                            {config.mosque_name}
                        </p>
                        <h1 className="mt-3 text-5xl font-extrabold tracking-tight text-[#F3CE74] md:text-6xl">
                            WAKTU SHALAT {prayerState.activePrayer.prayer_name.toUpperCase()}
                        </h1>
                        <p className="mt-6 max-w-3xl text-2xl leading-relaxed font-medium text-[#F5F1E8]/90">
                            {config.quiet_mode_message}
                        </p>
                        <div className="mt-10 font-mono text-6xl font-bold tracking-wider text-white/90 tabular-nums">
                            {timeParts.hh}.{timeParts.mm}
                            {config.show_seconds && (
                                <span className="ml-2 text-3xl text-[#A8C5AE]">{timeParts.ss}</span>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Container */}
            <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2.5 p-3 lg:gap-3.5 lg:px-6 lg:py-4 2xl:gap-4 2xl:px-7 2xl:py-5">
                {/* 1. TOP HEADER BAR */}
                <header className="grid shrink-0 grid-cols-12 items-center gap-3 lg:gap-4">
                    {/* Mosque Identity */}
                    <div className="col-span-5 flex items-center gap-2.5 lg:gap-3.5">
                        <img
                            src={resolvedLogoUrl}
                            alt={config.mosque_name}
                            className="h-10 w-10 shrink-0 object-contain lg:h-12 lg:w-12 2xl:h-14 2xl:w-14"
                        />
                        <div className="min-w-0">
                            <h1 className="truncate text-lg leading-tight font-extrabold tracking-tight lg:text-2xl 2xl:text-3xl">
                                {config.mosque_name}
                            </h1>
                            {config.tagline && (
                                <p
                                    className={cn(
                                        'mt-0.5 truncate text-[10px] font-semibold tracking-[0.22em] uppercase lg:text-xs 2xl:text-sm',
                                        theme.mutedText,
                                    )}
                                >
                                    {config.tagline}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Gregorian & Hijri Dates */}
                    <div className="col-span-4 text-center">
                        <p className="text-base font-bold tracking-tight lg:text-xl 2xl:text-2xl">
                            {gregorianDate}
                        </p>
                        {config.show_hijri && (
                            <p className={cn('mt-0.5 text-xs font-medium lg:text-sm 2xl:text-base', theme.mutedText)}>
                                {serverTime.hijri_label}
                            </p>
                        )}
                    </div>

                    {/* Real-time Digital Clock */}
                    <div className="col-span-3 flex items-baseline justify-end gap-1.5 tabular-nums">
                        <span className="text-3xl leading-none font-black tracking-tight lg:text-4xl xl:text-5xl 2xl:text-6xl">
                            {timeParts.hh}.{timeParts.mm}
                        </span>
                        {config.show_seconds && (
                            <span className="text-lg font-bold opacity-85 lg:text-xl 2xl:text-2xl">
                                {timeParts.ss}
                            </span>
                        )}
                        <span className={cn('ml-1 text-xs font-bold tracking-wider uppercase lg:text-sm 2xl:text-base', theme.mutedText)}>
                            {serverTime.timezone_label}
                        </span>
                    </div>
                </header>

                {/* 2. MIDDLE SECTION: MAIN MEDIA + RIGHT SIDEBAR */}
                <main className="grid min-h-0 flex-1 grid-cols-12 gap-3 lg:gap-4">
                    {/* Left: Hybrid Media Showcase */}
                    <section
                        className={cn(
                            'relative min-h-0 overflow-hidden rounded-2xl border',
                            theme.card,
                            showRightColumn ? 'col-span-8' : 'col-span-12',
                        )}
                    >
                        {activeSlide ? (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeSlide.id}
                                    variants={transitionVariants}
                                    initial="initial"
                                    animate="animate"
                                    exit="exit"
                                    transition={{ duration: 0.55, ease: 'easeInOut' }}
                                    className="relative h-full w-full"
                                >
                                    {activeSlide.media_type === 'image' && (
                                        <div className="relative h-full w-full bg-black/30">
                                            {/* Blurred backdrop for non-16:9 posters */}
                                            <img
                                                src={activeSlide.media_url || '/images/main.jpeg'}
                                                alt=""
                                                aria-hidden="true"
                                                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                                            />
                                            <img
                                                src={activeSlide.media_url || '/images/main.jpeg'}
                                                alt={activeSlide.title}
                                                className="relative z-10 h-full w-full object-contain"
                                            />
                                            {activeSlide.show_caption && (activeSlide.title || activeSlide.subtitle) && (
                                                <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-7 pt-14 pb-6 text-white">
                                                    <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                                                        {activeSlide.title}
                                                    </h2>
                                                    {activeSlide.subtitle && (
                                                        <p className="mt-1 text-sm text-white/85 md:text-base">
                                                            {activeSlide.subtitle}
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {activeSlide.media_type === 'video' && (
                                        <div className="relative h-full w-full bg-black">
                                            <video
                                                key={activeSlide.media_url}
                                                src={activeSlide.media_url || ''}
                                                autoPlay
                                                muted={effectiveMuted}
                                                playsInline
                                                loop={slides.length === 1}
                                                onEnded={advanceSlide}
                                                className="h-full w-full object-contain"
                                            />
                                            {activeSlide.show_caption && activeSlide.title && (
                                                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-7 pt-10 pb-5 text-white">
                                                    <h2 className="text-xl font-bold">{activeSlide.title}</h2>
                                                    {activeSlide.subtitle && (
                                                        <p className="text-sm text-white/80">{activeSlide.subtitle}</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {activeSlide.media_type === 'quote' && (
                                        <div
                                            className={cn(
                                                'flex h-full w-full flex-col items-center justify-center px-8 text-center lg:px-14',
                                                config.theme === 'missi-ivory'
                                                    ? 'missi-ambient-canvas text-[#173F35]'
                                                    : 'text-[#F5F1E8]',
                                            )}
                                        >
                                            <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
                                                <img
                                                    src="/images/logo/logo_name.svg"
                                                    alt={config.mosque_name}
                                                    className={cn(
                                                        'mb-6 h-6 w-auto object-contain opacity-95 lg:h-7',
                                                        config.theme !== 'missi-ivory' && 'brightness-0 invert',
                                                    )}
                                                />

                                                <blockquote className="max-w-xl text-lg leading-relaxed font-semibold tracking-tight lg:text-xl xl:text-2xl xl:leading-snug">
                                                    &ldquo;{activeSlide.quote_text || activeSlide.title}&rdquo;
                                                </blockquote>

                                                <div
                                                    className={cn(
                                                        'my-5 h-px w-40 bg-gradient-to-r from-transparent to-transparent lg:my-6',
                                                        config.theme === 'missi-ivory'
                                                            ? 'via-[#D9D5C9]'
                                                            : 'via-[#A8C5AE]/40',
                                                    )}
                                                />

                                                <div className="space-y-0.5">
                                                    {activeSlide.quote_source && (
                                                        <p className="text-sm font-semibold lg:text-base">
                                                            {activeSlide.quote_source}
                                                        </p>
                                                    )}
                                                    {activeSlide.subtitle && (
                                                        <p className={cn('text-xs lg:text-sm', theme.mutedText)}>
                                                            {activeSlide.subtitle}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeSlide.media_type === 'campaign' && activeSlide.campaign && (
                                        <div className="relative flex h-full w-full items-end overflow-hidden bg-[#0D251F]">
                                            <img
                                                src={
                                                    activeSlide.campaign.cover_image ||
                                                    activeSlide.media_url ||
                                                    '/images/main.jpeg'
                                                }
                                                alt={activeSlide.campaign.title}
                                                className="absolute inset-0 h-full w-full object-cover opacity-50"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#071612] via-[#071612]/70 to-transparent" />
                                            <div className="relative z-10 w-full p-8 text-[#F5F1E8]">
                                                <span className="inline-block rounded-full bg-[#C96F4A] px-3.5 py-1 text-xs font-bold tracking-wider uppercase">
                                                    {activeSlide.subtitle || 'Program Donasi Masjid'}
                                                </span>
                                                <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">
                                                    {activeSlide.campaign.title}
                                                </h2>
                                                {activeSlide.campaign.summary && (
                                                    <p className="mt-2 max-w-3xl text-base text-[#D7E6DA]">
                                                        {activeSlide.campaign.summary}
                                                    </p>
                                                )}
                                                {activeSlide.campaign.target_amount > 0 && (
                                                    <div className="mt-6 max-w-2xl">
                                                        <div className="mb-2 flex justify-between text-sm font-semibold">
                                                            <span className="text-[#F3CE74]">
                                                                Terkumpul:{' '}
                                                                {formatRupiah(activeSlide.campaign.verified_amount)}
                                                            </span>
                                                            <span className="text-[#A8C5AE]">
                                                                Target:{' '}
                                                                {formatRupiah(activeSlide.campaign.target_amount)}
                                                            </span>
                                                        </div>
                                                        <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/15">
                                                            <div
                                                                className="h-full rounded-full bg-gradient-to-r from-[#E5B85C] to-[#C96F4A]"
                                                                style={{
                                                                    width: `${Math.min(
                                                                        100,
                                                                        Math.round(
                                                                            (activeSlide.campaign.verified_amount /
                                                                                activeSlide.campaign.target_amount) *
                                                                                100,
                                                                        ),
                                                                    )}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        ) : (
                            <div className="flex h-full w-full items-center justify-center p-10 text-center">
                                <div>
                                    <p className="text-2xl font-bold">{config.mosque_name}</p>
                                    <p className={cn('mt-2 text-sm', theme.mutedText)}>
                                        Belum ada slide media aktif. Tambahkan melalui Admin TV Display.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Slide Indicator Dots */}
                        {slides.length > 1 && (
                            <div className="absolute right-5 bottom-4 z-30 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
                                {slides.map((s, idx) => (
                                    <span
                                        key={s.id}
                                        className={cn(
                                            'h-2 rounded-full transition-all duration-300',
                                            idx === slideIdx % slides.length
                                                ? cn('w-6', theme.dotActive)
                                                : cn('w-2', theme.dotIdle),
                                        )}
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Right: Countdown + Infaq/QRIS */}
                    <aside className="col-span-4 flex min-h-0 flex-col gap-2.5 lg:gap-3.5 2xl:gap-4">
                        {/* Top Right: Next Prayer / Iqamah Countdown */}
                        <div
                            className={cn(
                                'flex flex-col justify-between rounded-2xl border p-3.5 backdrop-blur-md lg:p-5 2xl:p-6',
                                showQrisCard ? 'shrink-0' : 'flex-1 justify-center',
                                theme.countdownCard,
                            )}
                        >
                            {prayerState ? (
                                <>
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-[11px] font-bold tracking-[0.18em] uppercase opacity-80 lg:text-xs 2xl:text-sm">
                                            {prayerState.mode === 'iqamah'
                                                ? `MENJELANG IQAMAH ${prayerState.activePrayer.prayer_name}`
                                                : `MENUJU SHALAT ${prayerState.activePrayer.prayer_name}`}
                                        </p>
                                        {prayerState.mode === 'iqamah' && (
                                            <span className="animate-pulse rounded-full bg-[#C96F4A] px-2.5 py-0.5 text-[11px] font-bold text-white uppercase">
                                                Iqamah
                                            </span>
                                        )}
                                    </div>

                                    <div className="my-1 lg:my-2">
                                        <p className="text-2xl font-extrabold tracking-tight lg:text-3xl 2xl:text-4xl">
                                            {prayerState.activePrayer.prayer_name}
                                        </p>
                                        <p
                                            className={cn(
                                                'mt-0.5 text-4xl leading-none font-black tracking-tight tabular-nums lg:text-5xl xl:text-6xl 2xl:text-7xl',
                                                theme.countdownHighlight,
                                            )}
                                        >
                                            {formatCountdown(prayerState.remainingSeconds)}
                                        </p>
                                    </div>

                                    <p className="text-xs font-medium opacity-85 lg:text-sm 2xl:text-base">
                                        {prayerState.mode === 'iqamah'
                                            ? `Iqamah pukul ${prayerState.activePrayer.iqamah_time?.replace(':', '.')} ${serverTime.timezone_label}`
                                            : `Shalat ${prayerState.activePrayer.prayer_name} pukul ${prayerState.activePrayer.adhan_time.replace(':', '.')} ${serverTime.timezone_label}`}
                                    </p>
                                </>
                            ) : (
                                <p className="text-lg font-semibold">Jadwal shalat belum tersedia</p>
                            )}
                        </div>

                        {/* Bottom Right: Infaq & QRIS Carousel */}
                        {showQrisCard && activeInfaq && (
                            <div
                                className={cn(
                                    'flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-2xl border p-3.5 backdrop-blur-md lg:p-5 2xl:p-6',
                                    theme.card,
                                )}
                            >
                                <div className="flex shrink-0 items-center justify-between gap-2">
                                    <p
                                        className={cn(
                                            'truncate text-[11px] font-bold tracking-[0.18em] uppercase lg:text-xs 2xl:text-sm',
                                            theme.mutedText,
                                        )}
                                    >
                                        {activeInfaq.title}
                                    </p>
                                    {infaqCards.length > 1 && (
                                        <div className="flex items-center gap-1.5">
                                            {infaqCards.map((c, idx) => (
                                                <span
                                                    key={c.id}
                                                    className={cn(
                                                        'h-2 w-2 rounded-full transition-colors',
                                                        idx === qrisIdx % infaqCards.length
                                                            ? theme.dotActive
                                                            : theme.dotIdle,
                                                    )}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="my-auto flex min-h-0 items-center justify-between gap-3 pt-1.5">
                                    <div className="min-w-0 flex-1">
                                        {activeInfaq.subtitle && (
                                            <p className={cn('truncate text-xs font-medium lg:text-sm', theme.subtleText)}>
                                                {activeInfaq.subtitle}
                                            </p>
                                        )}
                                        {activeInfaq.bank_name && (
                                            <p className="mt-1 truncate text-sm font-bold text-[#F3CE74] lg:mt-1.5 lg:text-base 2xl:text-lg">
                                                {activeInfaq.bank_name}
                                            </p>
                                        )}
                                        {activeInfaq.account_number && (
                                            <p className="mt-0.5 truncate text-lg leading-tight font-black tracking-wide tabular-nums lg:text-xl xl:text-2xl 2xl:text-3xl">
                                                {activeInfaq.account_number}
                                            </p>
                                        )}
                                        {activeInfaq.account_name && (
                                            <p className={cn('mt-0.5 truncate text-xs font-medium lg:text-sm', theme.subtleText)}>
                                                {activeInfaq.account_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 lg:h-24 lg:w-24 lg:p-2 2xl:h-32 2xl:w-32">
                                        {activeInfaq.qris_image_url ? (
                                            <img
                                                src={activeInfaq.qris_image_url}
                                                alt={`QRIS ${activeInfaq.title}`}
                                                className="h-full w-full object-contain"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center text-center text-[#173F35]">
                                                <QrCode className="h-14 w-14 opacity-80" />
                                                <span className="mt-1 text-[10px] font-bold tracking-wider uppercase">
                                                    QRIS MASJID
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </aside>
                </main>

                {/* 3. BOTTOM PRAYER TIMES STRIP */}
                <section
                    className="grid shrink-0 gap-2 lg:gap-3"
                    style={{
                        gridTemplateColumns: `repeat(${Math.max(1, prayers.length)}, minmax(0, 1fr))`,
                    }}
                >
                    {prayers.map((prayer) => {
                        const isHighlighted = prayerState?.activePrayer.key === prayer.key;

                        return (
                            <div
                                key={prayer.key}
                                className={cn(
                                    'flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-all duration-300 backdrop-blur-md lg:rounded-2xl lg:px-3 lg:py-3 2xl:py-3.5',
                                    isHighlighted ? theme.activePrayer : theme.inactivePrayer,
                                )}
                            >
                                <span
                                    className={cn(
                                        'text-xs font-bold tracking-tight lg:text-base 2xl:text-lg',
                                        isHighlighted ? 'opacity-95' : theme.mutedText,
                                    )}
                                >
                                    {prayer.prayer_name}
                                </span>
                                <span className="mt-0.5 text-2xl leading-none font-black tracking-tight tabular-nums lg:mt-1 lg:text-3xl 2xl:text-4xl">
                                    {prayer.adhan_time.replace(':', '.')}
                                </span>
                            </div>
                        );
                    })}
                </section>

                {/* 4. BOTTOM RUNNING TEXT TICKER */}
                {config.show_ticker && tickerString.length > 0 && (
                    <footer
                        className={cn(
                            'flex h-9 shrink-0 items-center overflow-hidden rounded-xl border backdrop-blur-md lg:h-11 2xl:h-12',
                            theme.tickerBar,
                        )}
                    >
                        <div
                            className={cn(
                                'z-10 flex h-full shrink-0 items-center px-4 text-xs font-black tracking-widest uppercase lg:px-5 lg:text-sm',
                                theme.tickerBadge,
                            )}
                        >
                            {config.ticker_badge || 'INFO'}
                        </div>
                        <div className="relative flex-1 overflow-hidden">
                            <div
                                className="animate-tv-marquee items-center whitespace-nowrap text-sm font-semibold lg:text-base 2xl:text-lg"
                                style={{ '--tv-marquee-duration': tickerDuration } as React.CSSProperties}
                            >
                                {[0, 1].map((dup) => (
                                    <div key={dup} className="flex items-center">
                                        {tickerString.map((text, idx) => (
                                            <span key={`${dup}-${idx}`} className="inline-flex items-center">
                                                <span className="px-6">{text}</span>
                                                <span className="text-[#F3CE74]">✦</span>
                                            </span>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </footer>
                )}
            </div>
        </div>
    );
}
