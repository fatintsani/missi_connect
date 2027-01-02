import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Check,
    Copy,
    ExternalLink,
    Film,
    HeartHandshake,
    Image as ImageIcon,
    Megaphone,
    Monitor,
    Palette,
    Pencil,
    Play,
    Plus,
    QrCode,
    Quote,
    Save,
    Sliders,
    Trash2,
    Volume2,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { playTvNotificationSound, type TvAudioPreset } from '@/lib/tvAudio';
import { cn } from '@/lib/utils';
import type { TvDisplayConfig } from '@/pages/Public/TvDisplay';

interface SlideRow {
    id: number;
    title: string;
    subtitle: string | null;
    show_caption: boolean;
    media_type: 'image' | 'video' | 'quote' | 'campaign';
    media_url: string | null;
    quote_text: string | null;
    quote_source: string | null;
    campaign_id: number | null;
    campaign?: { id: number; title: string; slug: string } | null;
    duration_seconds: number;
    sort_order: number;
    starts_at: string | null;
    ends_at: string | null;
    is_active: boolean;
}

interface InfaqRow {
    id: number;
    title: string;
    subtitle: string | null;
    bank_name: string | null;
    account_number: string | null;
    account_name: string | null;
    qris_image_url: string | null;
    accent_label: string | null;
    sort_order: number;
    is_active: boolean;
}

interface TickerRow {
    id: number;
    content: string;
    badge: string | null;
    sort_order: number;
    is_active: boolean;
}

interface CampaignOption {
    id: number;
    title: string;
    slug: string;
}

interface SurahOption {
    nomor: number;
    namaLatin: string;
    arti: string;
    jumlahAyat: number;
}

interface Props {
    config: TvDisplayConfig;
    slides: SlideRow[];
    infaqCards: InfaqRow[];
    tickers: TickerRow[];
    campaigns: CampaignOption[];
    murottalQaris: Record<string, string>;
    murottalSurahs: SurahOption[];
    previewUrl: string;
}

type TabKey = 'slides' | 'infaq' | 'tickers' | 'audio' | 'settings';

export default function TvDisplayAdminIndex({
    config,
    slides,
    infaqCards,
    tickers,
    campaigns,
    murottalQaris,
    murottalSurahs,
    previewUrl,
}: Props) {
    const [activeTab, setActiveTab] = useState<TabKey>('slides');
    const [copied, setCopied] = useState(false);
    const [surahQuery, setSurahQuery] = useState('');

    // Slide modal state
    const [slideModalOpen, setSlideModalOpen] = useState(false);
    const [editingSlide, setEditingSlide] = useState<SlideRow | null>(null);

    // Infaq modal state
    const [infaqModalOpen, setInfaqModalOpen] = useState(false);
    const [editingInfaq, setEditingInfaq] = useState<InfaqRow | null>(null);

    // Ticker modal state
    const [tickerModalOpen, setTickerModalOpen] = useState(false);
    const [editingTicker, setEditingTicker] = useState<TickerRow | null>(null);

    const copyUrl = async () => {
        try {
            await navigator.clipboard.writeText(previewUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Ignore clipboard errors
        }
    };

    // Config Form
    const configForm = useForm({
        enabled: config.enabled,
        theme: config.theme,
        mosque_name: config.mosque_name,
        tagline: config.tagline,
        logo_url: config.logo_url,
        logo_file: null as File | null,
        timezone: config.timezone,
        hijri_offset: config.hijri_offset,
        show_seconds: config.show_seconds,
        show_hijri: config.show_hijri,
        show_terbit: config.show_terbit,
        show_qris: config.show_qris,
        show_ticker: config.show_ticker,
        friday_jumat_mode: config.friday_jumat_mode,
        slide_duration: config.slide_duration,
        slide_transition: config.slide_transition,
        video_muted: config.video_muted,
        qris_rotate_seconds: config.qris_rotate_seconds,
        ticker_badge: config.ticker_badge,
        ticker_speed: config.ticker_speed,
        refresh_interval: config.refresh_interval,
        iqamah_countdown_enabled: config.iqamah_countdown_enabled,
        iqamah_subuh: config.iqamah_minutes.subuh ?? 10,
        iqamah_dzuhur: config.iqamah_minutes.dzuhur ?? 10,
        iqamah_ashar: config.iqamah_minutes.ashar ?? 10,
        iqamah_maghrib: config.iqamah_minutes.maghrib ?? 8,
        iqamah_isya: config.iqamah_minutes.isya ?? 10,
        quiet_mode_enabled: config.quiet_mode_enabled,
        quiet_mode_minutes: config.quiet_mode_minutes,
        quiet_mode_message: config.quiet_mode_message,
        terbit_fallback: config.terbit_fallback,
    });

    const submitConfig = (e: React.FormEvent) => {
        e.preventDefault();
        configForm.post('/admin/tv-display/config', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    // Audio & Notification Form
    const audioForm = useForm({
        video_muted: config.video_muted,
        audio_adhan_enabled: config.audio_adhan_enabled,
        audio_adhan_preset: config.audio_adhan_preset,
        audio_adhan_url: config.audio_adhan_url,
        audio_adhan_file: null as File | null,
        audio_iqamah_enabled: config.audio_iqamah_enabled,
        audio_iqamah_preset: config.audio_iqamah_preset,
        audio_iqamah_url: config.audio_iqamah_url,
        audio_iqamah_file: null as File | null,
        audio_volume: config.audio_volume,
        audio_bg_enabled: config.audio_bg_enabled,
        audio_bg_source: config.audio_bg_source,
        audio_bg_qari: config.audio_bg_qari,
        audio_bg_surahs: config.audio_bg_surahs,
        audio_bg_play_mode: config.audio_bg_play_mode,
        audio_bg_url: config.audio_bg_url,
        audio_bg_file: null as File | null,
        audio_bg_volume: config.audio_bg_volume,
        audio_bg_pause_quiet: config.audio_bg_pause_quiet,
    });

    const toggleSurah = (nomor: number) => {
        const current = audioForm.data.audio_bg_surahs;
        if (current.includes(nomor)) {
            audioForm.setData(
                'audio_bg_surahs',
                current.filter((n) => n !== nomor),
            );
        } else {
            audioForm.setData(
                'audio_bg_surahs',
                [...current, nomor].sort((a, b) => a - b),
            );
        }
    };

    const filteredSurahs = murottalSurahs.filter((s) => {
        const q = surahQuery.trim().toLowerCase();
        if (!q) return true;
        return (
            s.namaLatin.toLowerCase().includes(q) ||
            s.arti.toLowerCase().includes(q) ||
            String(s.nomor) === q
        );
    });

    const submitAudio = (e: React.FormEvent) => {
        e.preventDefault();
        audioForm.post('/admin/tv-display/audio', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    // Slide Form
    const slideForm = useForm({
        title: '',
        subtitle: '',
        show_caption: false,
        media_type: 'image' as 'image' | 'video' | 'quote' | 'campaign',
        media_url: '',
        media_file: null as File | null,
        quote_text: '',
        quote_source: '',
        campaign_id: '' as string | number,
        duration_seconds: 10,
        sort_order: slides.length + 1,
        starts_at: '',
        ends_at: '',
        is_active: true,
    });

    const openCreateSlide = () => {
        setEditingSlide(null);
        slideForm.setData({
            title: '',
            subtitle: '',
            show_caption: false,
            media_type: 'image',
            media_url: '',
            media_file: null,
            quote_text: '',
            quote_source: '',
            campaign_id: '',
            duration_seconds: config.slide_duration,
            sort_order: slides.length + 1,
            starts_at: '',
            ends_at: '',
            is_active: true,
        });
        setSlideModalOpen(true);
    };

    const openEditSlide = (slide: SlideRow) => {
        setEditingSlide(slide);
        slideForm.setData({
            title: slide.title,
            subtitle: slide.subtitle || '',
            show_caption: Boolean(slide.show_caption),
            media_type: slide.media_type,
            media_url: slide.media_url || '',
            media_file: null,
            quote_text: slide.quote_text || '',
            quote_source: slide.quote_source || '',
            campaign_id: slide.campaign_id ?? '',
            duration_seconds: slide.duration_seconds,
            sort_order: slide.sort_order,
            starts_at: slide.starts_at ? slide.starts_at.slice(0, 16) : '',
            ends_at: slide.ends_at ? slide.ends_at.slice(0, 16) : '',
            is_active: slide.is_active,
        });
        setSlideModalOpen(true);
    };

    const submitSlide = (e: React.FormEvent) => {
        e.preventDefault();
        const url = editingSlide
            ? `/admin/tv-display/slides/${editingSlide.id}`
            : '/admin/tv-display/slides';

        slideForm.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setSlideModalOpen(false),
        });
    };

    // Infaq Form
    const infaqForm = useForm({
        title: '',
        subtitle: 'Pindai QRIS atau transfer ke:',
        bank_name: 'Bank Syariah Indonesia',
        account_number: '',
        account_name: '',
        qris_image_url: '',
        qris_file: null as File | null,
        accent_label: '',
        sort_order: infaqCards.length + 1,
        is_active: true,
    });

    const openCreateInfaq = () => {
        setEditingInfaq(null);
        infaqForm.setData({
            title: '',
            subtitle: 'Pindai QRIS atau transfer ke:',
            bank_name: 'Bank Syariah Indonesia',
            account_number: '',
            account_name: '',
            qris_image_url: '',
            qris_file: null,
            accent_label: '',
            sort_order: infaqCards.length + 1,
            is_active: true,
        });
        setInfaqModalOpen(true);
    };

    const openEditInfaq = (card: InfaqRow) => {
        setEditingInfaq(card);
        infaqForm.setData({
            title: card.title,
            subtitle: card.subtitle || '',
            bank_name: card.bank_name || '',
            account_number: card.account_number || '',
            account_name: card.account_name || '',
            qris_image_url: card.qris_image_url || '',
            qris_file: null,
            accent_label: card.accent_label || '',
            sort_order: card.sort_order,
            is_active: card.is_active,
        });
        setInfaqModalOpen(true);
    };

    const submitInfaq = (e: React.FormEvent) => {
        e.preventDefault();
        const url = editingInfaq
            ? `/admin/tv-display/infaq/${editingInfaq.id}`
            : '/admin/tv-display/infaq';

        infaqForm.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setInfaqModalOpen(false),
        });
    };

    // Ticker Form
    const tickerForm = useForm({
        content: '',
        badge: '',
        sort_order: tickers.length + 1,
        is_active: true,
    });

    const openCreateTicker = () => {
        setEditingTicker(null);
        tickerForm.setData({
            content: '',
            badge: '',
            sort_order: tickers.length + 1,
            is_active: true,
        });
        setTickerModalOpen(true);
    };

    const openEditTicker = (ticker: TickerRow) => {
        setEditingTicker(ticker);
        tickerForm.setData({
            content: ticker.content,
            badge: ticker.badge || '',
            sort_order: ticker.sort_order,
            is_active: ticker.is_active,
        });
        setTickerModalOpen(true);
    };

    const submitTicker = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingTicker) {
            tickerForm.put(`/admin/tv-display/tickers/${editingTicker.id}`, {
                preserveScroll: true,
                onSuccess: () => setTickerModalOpen(false),
            });
        } else {
            tickerForm.post('/admin/tv-display/tickers', {
                preserveScroll: true,
                onSuccess: () => setTickerModalOpen(false),
            });
        }
    };

    const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
        { key: 'slides', label: 'Media Utama (Slide)', icon: ImageIcon, count: slides.length },
        { key: 'infaq', label: 'Infaq & QRIS', icon: QrCode, count: infaqCards.length },
        { key: 'tickers', label: 'Running Text', icon: Megaphone, count: tickers.length },
        { key: 'audio', label: 'Audio & Notifikasi', icon: Volume2 },
        { key: 'settings', label: 'Tampilan & Jadwal', icon: Sliders },
    ];

    return (
        <AdminLayout
            title="TV Display Masjid"
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={copyUrl}>
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {copied ? 'URL Disalin' : 'Salin URL TV'}
                    </Button>
                    <a
                        href="/tv"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-dark-green px-3.5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-dark-green-700"
                    >
                        <Monitor className="h-4 w-4" />
                        Buka Layar TV
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </div>
            }
        >
            <Head title="TV Display Masjid | MissiConnect Admin" />

            <div className="space-y-6">
                <AdminPageHeader
                    title="Studio TV Informasi Masjid"
                    description="Kelola playlist foto & video utama, kartu QRIS infaq, running text, tema warna, hingga mode adzan/iqamah secara real-time."
                />

                {/* Tabs Navigation */}
                <div className="flex flex-wrap gap-2 border-b border-grey-border pb-3">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key)}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',
                                    active
                                        ? 'bg-dark-green text-ivory'
                                        : 'border border-grey-border bg-white text-dark-green hover:bg-soft-green-tint/50',
                                )}
                            >
                                <Icon className="h-4 w-4" />
                                <span>{tab.label}</span>
                                {tab.count !== undefined && (
                                    <span
                                        className={cn(
                                            'rounded-full px-2 py-0.5 text-xs',
                                            active
                                                ? 'bg-white/20 text-ivory'
                                                : 'bg-ivory text-dark-green',
                                        )}
                                    >
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* TAB 1: SLIDES */}
                {activeTab === 'slides' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-dark-green">
                                    Playlist Media Utama (Foto, Video, Ayat & Program)
                                </h2>
                                <p className="text-sm text-grey">
                                    Slide akan diputar berurutan di panel utama layar TV. Video otomatis lanjut saat selesai.
                                </p>
                            </div>
                            <Button onClick={openCreateSlide}>
                                <Plus className="h-4 w-4" />
                                Tambah Slide
                            </Button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {slides.map((slide) => (
                                <Card key={slide.id} className="flex flex-col overflow-hidden">
                                    <div className="relative h-44 bg-dark-green-900 text-ivory">
                                        {slide.media_type === 'image' && (
                                            <img
                                                src={slide.media_url || '/images/main.jpeg'}
                                                alt={slide.title}
                                                className="h-full w-full object-cover"
                                            />
                                        )}
                                        {slide.media_type === 'video' && (
                                            <div className="flex h-full w-full flex-col items-center justify-center bg-black/80 p-4 text-center">
                                                <Film className="mb-2 h-10 w-10 text-soft-green" />
                                                <span className="text-xs font-semibold text-soft-green">
                                                    VIDEO MP4 / WEBM
                                                </span>
                                                <span className="mt-1 max-w-full truncate text-[11px] text-white/70">
                                                    {slide.media_url}
                                                </span>
                                            </div>
                                        )}
                                        {slide.media_type === 'quote' && (
                                            <div className="flex h-full w-full flex-col items-center justify-center bg-dark-green p-5 text-center">
                                                <Quote className="mb-2 h-7 w-7 text-soft-green" />
                                                <p className="line-clamp-3 text-xs italic text-ivory/90">
                                                    “{slide.quote_text}”
                                                </p>
                                            </div>
                                        )}
                                        {slide.media_type === 'campaign' && (
                                            <div className="flex h-full w-full flex-col items-center justify-center bg-dark-green-700 p-5 text-center">
                                                <HeartHandshake className="mb-2 h-8 w-8 text-soft-green" />
                                                <p className="text-sm font-bold">
                                                    {slide.campaign?.title || slide.title}
                                                </p>
                                            </div>
                                        )}

                                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                            <Badge variant={slide.is_active ? 'soft-green' : 'muted'}>
                                                {slide.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                            <Badge variant="dark-green">{slide.media_type.toUpperCase()}</Badge>
                                        </div>
                                        <div className="absolute top-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-semibold text-white">
                                            #{slide.sort_order} · {slide.duration_seconds}d
                                        </div>
                                    </div>

                                    <div className="flex flex-1 flex-col justify-between p-4">
                                        <div>
                                            <h3 className="font-bold text-dark-green">{slide.title}</h3>
                                            {slide.subtitle && (
                                                <p className="mt-0.5 text-xs text-grey">{slide.subtitle}</p>
                                            )}
                                            {(slide.media_type === 'image' ||
                                                slide.media_type === 'video') && (
                                                <p className="mt-1.5 text-[11px] font-medium text-grey">
                                                    Teks di TV:{' '}
                                                    <span className="font-semibold text-dark-green">
                                                        {slide.show_caption ? 'Ditampilkan' : 'Disembunyikan'}
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                        <div className="mt-4 flex items-center justify-end gap-2 border-t border-grey-border/60 pt-3">
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => openEditSlide(slide)}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                Edit
                                            </Button>
                                            <Button
                                                variant="danger"
                                                size="sm"
                                                onClick={() => {
                                                    if (confirm(`Hapus slide "${slide.title}"?`)) {
                                                        router.delete(`/admin/tv-display/slides/${slide.id}`, {
                                                            preserveScroll: true,
                                                        });
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB 2: INFAQ & QRIS */}
                {activeTab === 'infaq' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-dark-green">
                                    Kartu Infaq & QRIS Masjid
                                </h2>
                                <p className="text-sm text-grey">
                                    Jika lebih dari 1 kartu aktif, kartu akan bergantian otomatis dengan indikator titik di pojok kanan atas.
                                </p>
                            </div>
                            <Button onClick={openCreateInfaq}>
                                <Plus className="h-4 w-4" />
                                Tambah Kartu Infaq
                            </Button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            {infaqCards.map((card) => (
                                <Card key={card.id} className="p-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Badge variant={card.is_active ? 'soft-green' : 'muted'}>
                                                    {card.is_active ? 'Aktif' : 'Nonaktif'}
                                                </Badge>
                                                <span className="text-xs font-semibold text-grey">
                                                    Urutan #{card.sort_order}
                                                </span>
                                            </div>
                                            <h3 className="pt-1 text-base font-extrabold tracking-wide text-dark-green uppercase">
                                                {card.title}
                                            </h3>
                                            {card.subtitle && (
                                                <p className="text-xs text-grey">{card.subtitle}</p>
                                            )}
                                            <p className="pt-2 text-sm font-bold text-terracotta">
                                                {card.bank_name}
                                            </p>
                                            <p className="text-xl font-black tracking-wide text-dark-green tabular-nums">
                                                {card.account_number}
                                            </p>
                                            <p className="text-xs text-grey">{card.account_name}</p>
                                        </div>

                                        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-grey-border bg-ivory/40 p-1.5">
                                            {card.qris_image_url ? (
                                                <img
                                                    src={card.qris_image_url}
                                                    alt={card.title}
                                                    className="h-full w-full object-contain"
                                                />
                                            ) : (
                                                <QrCode className="h-10 w-10 text-grey" />
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-4 flex justify-end gap-2 border-t border-grey-border/60 pt-3">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => openEditInfaq(card)}
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => {
                                                if (confirm(`Hapus kartu infaq "${card.title}"?`)) {
                                                    router.delete(`/admin/tv-display/infaq/${card.id}`, {
                                                        preserveScroll: true,
                                                    });
                                                }
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB 3: RUNNING TEXT */}
                {activeTab === 'tickers' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-dark-green">
                                    Running Text Pengumuman (Footer TV)
                                </h2>
                                <p className="text-sm text-grey">
                                    Teks berjalan di bagian paling bawah layar TV.
                                </p>
                            </div>
                            <Button onClick={openCreateTicker}>
                                <Plus className="h-4 w-4" />
                                Tambah Running Text
                            </Button>
                        </div>

                        <Card className="divide-y divide-grey-border">
                            {tickers.map((ticker) => (
                                <div
                                    key={ticker.id}
                                    className="flex flex-wrap items-center justify-between gap-4 p-4"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <Badge variant={ticker.is_active ? 'soft-green' : 'muted'}>
                                                {ticker.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                            <span className="text-xs font-semibold text-grey">
                                                #{ticker.sort_order}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-sm font-medium text-dark-green">
                                            {ticker.content}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => openEditTicker(ticker)}
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => {
                                                if (confirm('Hapus running text ini?')) {
                                                    router.delete(`/admin/tv-display/tickers/${ticker.id}`, {
                                                        preserveScroll: true,
                                                    });
                                                }
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </Card>
                    </div>
                )}

                {/* TAB 4: AUDIO & NOTIFIKASI */}
                {activeTab === 'audio' && (
                    <form onSubmit={submitAudio} className="space-y-6">
                        <Card className="p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <Volume2 className="h-5 w-5 text-terracotta" />
                                <h2 className="text-lg font-bold text-dark-green">
                                    Notifikasi Suara Adzan &amp; Iqamah
                                </h2>
                            </div>
                            <p className="mb-5 text-sm text-grey">
                                Putar bel/nada pengingat otomatis saat masuk waktu Adzan atau Iqamah. Anda bisa memakai nada bawaan atau mengunggah file audio (MP3/WAV/OGG).
                            </p>

                            <div className="grid gap-6 lg:grid-cols-2">
                                {/* Adzan Notification */}
                                <div className="space-y-4 rounded-xl border border-grey-border bg-ivory/25 p-4">
                                    <div className="flex items-center justify-between">
                                        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-dark-green">
                                            <input
                                                type="checkbox"
                                                checked={audioForm.data.audio_adhan_enabled}
                                                onChange={(e) =>
                                                    audioForm.setData('audio_adhan_enabled', e.target.checked)
                                                }
                                                className="h-4 w-4 rounded"
                                            />
                                            <span>Aktifkan Suara Masuk Adzan</span>
                                        </label>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={() =>
                                                playTvNotificationSound(
                                                    audioForm.data.audio_adhan_preset,
                                                    audioForm.data.audio_volume,
                                                    audioForm.data.audio_adhan_url,
                                                )
                                            }
                                        >
                                            <Play className="h-3.5 w-3.5" />
                                            Tes Suara
                                        </Button>
                                    </div>

                                    <Select
                                        label="Pilihan Nada Adzan"
                                        value={audioForm.data.audio_adhan_preset}
                                        onChange={(e) =>
                                            audioForm.setData(
                                                'audio_adhan_preset',
                                                e.target.value as TvAudioPreset,
                                            )
                                        }
                                    >
                                        <option value="soft-chime">Bel Masjid Lembut (Bawaan)</option>
                                        <option value="iqamah-beep">Nada Pengingat 3x (Bawaan)</option>
                                        <option value="custom">File Audio Custom (MP3 / WAV)</option>
                                    </Select>

                                    {audioForm.data.audio_adhan_preset === 'custom' && (
                                        <div className="space-y-3">
                                            <Input
                                                label="URL Audio Adzan"
                                                placeholder="/storage/tv-display/audio/..."
                                                value={audioForm.data.audio_adhan_url}
                                                onChange={(e) =>
                                                    audioForm.setData('audio_adhan_url', e.target.value)
                                                }
                                            />
                                            <div className="space-y-1.5">
                                                <label className="block text-sm font-medium text-dark-green">
                                                    Upload Audio Adzan (MP3/WAV/OGG, maks 10MB)
                                                </label>
                                                <input
                                                    type="file"
                                                    accept="audio/*"
                                                    onChange={(e) =>
                                                        audioForm.setData(
                                                            'audio_adhan_file',
                                                            e.target.files?.[0] ?? null,
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-grey-border bg-white px-3 py-2 text-sm text-dark-green"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Iqamah Notification */}
                                <div className="space-y-4 rounded-xl border border-grey-border bg-ivory/25 p-4">
                                    <div className="flex items-center justify-between">
                                        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-dark-green">
                                            <input
                                                type="checkbox"
                                                checked={audioForm.data.audio_iqamah_enabled}
                                                onChange={(e) =>
                                                    audioForm.setData('audio_iqamah_enabled', e.target.checked)
                                                }
                                                className="h-4 w-4 rounded"
                                            />
                                            <span>Aktifkan Suara Masuk Iqamah</span>
                                        </label>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={() =>
                                                playTvNotificationSound(
                                                    audioForm.data.audio_iqamah_preset,
                                                    audioForm.data.audio_volume,
                                                    audioForm.data.audio_iqamah_url,
                                                )
                                            }
                                        >
                                            <Play className="h-3.5 w-3.5" />
                                            Tes Suara
                                        </Button>
                                    </div>

                                    <Select
                                        label="Pilihan Nada Iqamah"
                                        value={audioForm.data.audio_iqamah_preset}
                                        onChange={(e) =>
                                            audioForm.setData(
                                                'audio_iqamah_preset',
                                                e.target.value as TvAudioPreset,
                                            )
                                        }
                                    >
                                        <option value="iqamah-beep">Nada Pengingat 3x (Bawaan)</option>
                                        <option value="soft-chime">Bel Masjid Lembut (Bawaan)</option>
                                        <option value="custom">File Audio Custom (MP3 / WAV)</option>
                                    </Select>

                                    {audioForm.data.audio_iqamah_preset === 'custom' && (
                                        <div className="space-y-3">
                                            <Input
                                                label="URL Audio Iqamah"
                                                placeholder="/storage/tv-display/audio/..."
                                                value={audioForm.data.audio_iqamah_url}
                                                onChange={(e) =>
                                                    audioForm.setData('audio_iqamah_url', e.target.value)
                                                }
                                            />
                                            <div className="space-y-1.5">
                                                <label className="block text-sm font-medium text-dark-green">
                                                    Upload Audio Iqamah (MP3/WAV/OGG, maks 10MB)
                                                </label>
                                                <input
                                                    type="file"
                                                    accept="audio/*"
                                                    onChange={(e) =>
                                                        audioForm.setData(
                                                            'audio_iqamah_file',
                                                            e.target.files?.[0] ?? null,
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-grey-border bg-white px-3 py-2 text-sm text-dark-green"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-dark-green">
                                        Volume Notifikasi ({audioForm.data.audio_volume}%)
                                    </label>
                                    <input
                                        type="range"
                                        min={0}
                                        max={100}
                                        value={audioForm.data.audio_volume}
                                        onChange={(e) =>
                                            audioForm.setData('audio_volume', Number(e.target.value))
                                        }
                                        className="w-full accent-dark-green"
                                    />
                                </div>
                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-grey-border bg-ivory/30 px-3.5 py-2.5 text-sm font-medium text-dark-green">
                                    <input
                                        type="checkbox"
                                        checked={audioForm.data.video_muted}
                                        onChange={(e) =>
                                            audioForm.setData('video_muted', e.target.checked)
                                        }
                                        className="h-4 w-4 rounded"
                                    />
                                    <span>Bisukan Audio Slide Video Secara Default</span>
                                </label>
                            </div>
                        </Card>

                        {/* Background Murottal / Audio Latar */}
                        <Card className="p-6">
                            <h2 className="mb-2 text-lg font-bold text-dark-green">
                                Audio Latar / Murottal Al-Qur&apos;an
                            </h2>
                            <p className="mb-4 text-sm text-grey">
                                Pilih sumber murottal dari API EQuran.id (114 surat, 6 qari) atau unggah/tempel URL audio custom Anda sendiri. Otomatis dijeda saat Layar Tenang Shalat aktif atau saat video bersuara diputar.
                            </p>

                            <div className="mb-5 grid gap-3 sm:grid-cols-2">
                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-grey-border bg-ivory/30 px-3.5 py-2.5 text-sm font-medium text-dark-green">
                                    <input
                                        type="checkbox"
                                        checked={audioForm.data.audio_bg_enabled}
                                        onChange={(e) =>
                                            audioForm.setData('audio_bg_enabled', e.target.checked)
                                        }
                                        className="h-4 w-4 rounded"
                                    />
                                    <span>Aktifkan Audio Latar / Murottal di TV</span>
                                </label>
                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-grey-border bg-ivory/30 px-3.5 py-2.5 text-sm font-medium text-dark-green">
                                    <input
                                        type="checkbox"
                                        checked={audioForm.data.audio_bg_pause_quiet}
                                        onChange={(e) =>
                                            audioForm.setData('audio_bg_pause_quiet', e.target.checked)
                                        }
                                        className="h-4 w-4 rounded"
                                    />
                                    <span>Jeda Otomatis Saat Shalat (Layar Tenang)</span>
                                </label>
                            </div>

                            {/* Source Switcher */}
                            <div className="mb-5 grid gap-3 sm:grid-cols-2">
                                {[
                                    {
                                        key: 'api' as const,
                                        title: 'Murottal Bawaan API (EQuran.id)',
                                        desc: 'Pilih Qari & daftar surat Al-Qur\'an secara langsung.',
                                    },
                                    {
                                        key: 'custom' as const,
                                        title: 'Inputan / File Audio Custom',
                                        desc: 'Unggah file MP3/WAV/OGG atau masukkan URL streaming sendiri.',
                                    },
                                ].map((opt) => (
                                    <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => audioForm.setData('audio_bg_source', opt.key)}
                                        className={cn(
                                            'rounded-xl border p-4 text-left transition-all',
                                            audioForm.data.audio_bg_source === opt.key
                                                ? 'border-dark-green bg-soft-green-tint/60 ring-2 ring-dark-green/20'
                                                : 'border-grey-border bg-white hover:bg-ivory/40',
                                        )}
                                    >
                                        <p className="text-sm font-bold text-dark-green">{opt.title}</p>
                                        <p className="mt-1 text-xs text-grey">{opt.desc}</p>
                                    </button>
                                ))}
                            </div>

                            {audioForm.data.audio_bg_source === 'api' ? (
                                <div className="space-y-4 rounded-xl border border-grey-border bg-ivory/20 p-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Select
                                            label="Pilih Qari"
                                            value={audioForm.data.audio_bg_qari}
                                            onChange={(e) =>
                                                audioForm.setData('audio_bg_qari', e.target.value)
                                            }
                                        >
                                            {Object.entries(murottalQaris).map(([id, name]) => (
                                                <option key={id} value={id}>
                                                    {name}
                                                </option>
                                            ))}
                                        </Select>
                                        <Select
                                            label="Mode Pemutaran Playlist"
                                            value={audioForm.data.audio_bg_play_mode}
                                            onChange={(e) =>
                                                audioForm.setData(
                                                    'audio_bg_play_mode',
                                                    e.target.value as 'sequential' | 'shuffle',
                                                )
                                            }
                                        >
                                            <option value="sequential">Berurutan (Sequential)</option>
                                            <option value="shuffle">Acak (Shuffle)</option>
                                        </Select>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-xs font-semibold text-dark-green">
                                            Surat Dipilih:{' '}
                                            <span className="text-terracotta">
                                                {audioForm.data.audio_bg_surahs.length === 0
                                                    ? 'Semua 114 Surat'
                                                    : `${audioForm.data.audio_bg_surahs.length} Surat`}
                                            </span>
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="sm"
                                                onClick={() =>
                                                    audioForm.setData('audio_bg_surahs', [1, 18, 36, 55, 56, 67])
                                                }
                                            >
                                                Surat Pilihan
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="sm"
                                                onClick={() =>
                                                    audioForm.setData(
                                                        'audio_bg_surahs',
                                                        Array.from({ length: 37 }, (_, i) => 78 + i),
                                                    )
                                                }
                                            >
                                                Juz 30 (An-Naba – An-Nas)
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => audioForm.setData('audio_bg_surahs', [])}
                                            >
                                                Semua 114 Surat
                                            </Button>
                                        </div>
                                    </div>

                                    <Input
                                        placeholder="Cari nama surat atau nomor (contoh: Al-Kahfi, 36)..."
                                        value={surahQuery}
                                        onChange={(e) => setSurahQuery(e.target.value)}
                                    />

                                    <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-grey-border bg-white p-3 sm:grid-cols-3 lg:grid-cols-4">
                                        {filteredSurahs.map((surah) => {
                                            const checked = audioForm.data.audio_bg_surahs.includes(
                                                surah.nomor,
                                            );
                                            return (
                                                <button
                                                    key={surah.nomor}
                                                    type="button"
                                                    onClick={() => toggleSurah(surah.nomor)}
                                                    className={cn(
                                                        'flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition-colors',
                                                        checked
                                                            ? 'border-dark-green bg-soft-green-tint text-dark-green font-semibold'
                                                            : 'border-grey-border/70 bg-white text-grey hover:border-dark-green/40 hover:text-dark-green',
                                                    )}
                                                >
                                                    <span className="truncate">
                                                        {surah.nomor}. {surah.namaLatin}
                                                    </span>
                                                    {checked && <Check className="ml-1 h-3.5 w-3.5 shrink-0" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input
                                        label="URL Audio Murottal / Latar"
                                        placeholder="/storage/tv-display/audio/... atau https://..."
                                        value={audioForm.data.audio_bg_url}
                                        onChange={(e) =>
                                            audioForm.setData('audio_bg_url', e.target.value)
                                        }
                                    />
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-medium text-dark-green">
                                            Upload File Audio Latar (MP3/WAV/OGG, maks 30MB)
                                        </label>
                                        <input
                                            type="file"
                                            accept="audio/*"
                                            onChange={(e) =>
                                                audioForm.setData(
                                                    'audio_bg_file',
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                            className="w-full rounded-xl border border-grey-border bg-white px-3 py-2 text-sm text-dark-green"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="mt-4 max-w-md space-y-1.5">
                                <label className="block text-sm font-medium text-dark-green">
                                    Volume Audio Latar ({audioForm.data.audio_bg_volume}%)
                                </label>
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={audioForm.data.audio_bg_volume}
                                    onChange={(e) =>
                                        audioForm.setData('audio_bg_volume', Number(e.target.value))
                                    }
                                    className="w-full accent-dark-green"
                                />
                            </div>

                            <div className="mt-6 flex justify-end">
                                <Button type="submit" disabled={audioForm.processing}>
                                    <Save className="h-4 w-4" />
                                    {audioForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan Audio'}
                                </Button>
                            </div>
                        </Card>
                    </form>
                )}

                {/* TAB 5: STUDIO SETTINGS */}
                {activeTab === 'settings' && (
                    <form onSubmit={submitConfig} className="space-y-6">
                        {/* Theme & Identity */}
                        <Card className="p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <Palette className="h-5 w-5 text-terracotta" />
                                <h2 className="text-lg font-bold text-dark-green">
                                    Tema Visual & Identitas Masjid
                                </h2>
                            </div>

                            <div className="mb-5 grid gap-3 sm:grid-cols-3">
                                {[
                                    {
                                        key: 'missi-emerald',
                                        title: 'Missi Emerald (Dark)',
                                        desc: 'Hijau tua khas Missi Connect + aksen emas & terracotta. Nyaman untuk TV.',
                                        swatch: 'bg-[#0F2B24] border-[#A8C5AE]',
                                    },
                                    {
                                        key: 'missi-ivory',
                                        title: 'Missi Ivory (Light)',
                                        desc: 'Kanvas ivory terang khas web utama Missi Connect.',
                                        swatch: 'bg-[#F5F1E8] border-[#173F35]',
                                    },
                                    {
                                        key: 'midnight-gold',
                                        title: 'Midnight Gold',
                                        desc: 'Biru malam klasik + aksen emas kontras tinggi.',
                                        swatch: 'bg-[#071124] border-[#E5B85C]',
                                    },
                                ].map((preset) => (
                                    <button
                                        key={preset.key}
                                        type="button"
                                        onClick={() =>
                                            configForm.setData(
                                                'theme',
                                                preset.key as TvDisplayConfig['theme'],
                                            )
                                        }
                                        className={cn(
                                            'rounded-xl border p-4 text-left transition-all',
                                            configForm.data.theme === preset.key
                                                ? 'border-dark-green bg-soft-green-tint/60 ring-2 ring-dark-green/20'
                                                : 'border-grey-border bg-white hover:bg-ivory/40',
                                        )}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className={cn(
                                                    'h-5 w-5 rounded-full border-2',
                                                    preset.swatch,
                                                )}
                                            />
                                            <span className="text-sm font-bold text-dark-green">
                                                {preset.title}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-xs text-grey">{preset.desc}</p>
                                    </button>
                                ))}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="Nama Masjid di TV"
                                    required
                                    value={configForm.data.mosque_name}
                                    onChange={(e) => configForm.setData('mosque_name', e.target.value)}
                                />
                                <Input
                                    label="Tagline / Motto (Header)"
                                    value={configForm.data.tagline}
                                    onChange={(e) => configForm.setData('tagline', e.target.value)}
                                />
                                <Input
                                    label="URL Logo Masjid"
                                    value={configForm.data.logo_url}
                                    onChange={(e) => configForm.setData('logo_url', e.target.value)}
                                />
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-dark-green">
                                        Upload Logo Baru (Opsional)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) =>
                                            configForm.setData('logo_file', e.target.files?.[0] ?? null)
                                        }
                                        className="w-full rounded-xl border border-grey-border bg-white px-3 py-2 text-sm text-dark-green"
                                    />
                                </div>
                                <Select
                                    label="Zona Waktu"
                                    value={configForm.data.timezone}
                                    onChange={(e) =>
                                        configForm.setData(
                                            'timezone',
                                            e.target.value as TvDisplayConfig['timezone'],
                                        )
                                    }
                                >
                                    <option value="Asia/Jakarta">WIB (Asia/Jakarta)</option>
                                    <option value="Asia/Makassar">WITA (Asia/Makassar)</option>
                                    <option value="Asia/Jayapura">WIT (Asia/Jayapura)</option>
                                </Select>
                                <Select
                                    label="Koreksi Tanggal Hijriah"
                                    value={String(configForm.data.hijri_offset)}
                                    onChange={(e) =>
                                        configForm.setData('hijri_offset', Number(e.target.value))
                                    }
                                >
                                    <option value="-2">-2 Hari</option>
                                    <option value="-1">-1 Hari</option>
                                    <option value="0">0 Hari (Standar)</option>
                                    <option value="1">+1 Hari</option>
                                    <option value="2">+2 Hari</option>
                                </Select>
                            </div>
                        </Card>

                        {/* Widgets & Playback */}
                        <Card className="p-6">
                            <h2 className="mb-4 text-lg font-bold text-dark-green">
                                Widget, Animasi & Pemutaran
                            </h2>
                            <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {[
                                    { key: 'show_seconds', label: 'Tampilkan Detik Jam' },
                                    { key: 'show_hijri', label: 'Tampilkan Tanggal Hijriah' },
                                    { key: 'show_terbit', label: 'Tampilkan Kartu Terbit/Syuruq' },
                                    { key: 'show_qris', label: 'Tampilkan Kartu Infaq/QRIS' },
                                    { key: 'show_ticker', label: 'Tampilkan Running Text' },
                                    { key: 'friday_jumat_mode', label: 'Mode Shalat Jumat (Hari Jumat)' },
                                    { key: 'video_muted', label: 'Bisukan Video Secara Default' },
                                ].map((toggle) => (
                                    <label
                                        key={toggle.key}
                                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-grey-border bg-ivory/30 px-3.5 py-2.5 text-sm font-medium text-dark-green"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={Boolean(
                                                configForm.data[
                                                    toggle.key as keyof typeof configForm.data
                                                ],
                                            )}
                                            onChange={(e) =>
                                                configForm.setData(
                                                    toggle.key as keyof typeof configForm.data,
                                                    e.target.checked as never,
                                                )
                                            }
                                            className="h-4 w-4 rounded border-grey-border text-dark-green"
                                        />
                                        <span>{toggle.label}</span>
                                    </label>
                                ))}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <Select
                                    label="Transisi Slide Utama"
                                    value={configForm.data.slide_transition}
                                    onChange={(e) =>
                                        configForm.setData(
                                            'slide_transition',
                                            e.target.value as TvDisplayConfig['slide_transition'],
                                        )
                                    }
                                >
                                    <option value="fade">Fade (Halus)</option>
                                    <option value="slide">Slide (Geser)</option>
                                    <option value="zoom">Zoom</option>
                                </Select>
                                <Input
                                    type="number"
                                    label="Durasi Default Slide (Detik)"
                                    value={configForm.data.slide_duration}
                                    onChange={(e) =>
                                        configForm.setData('slide_duration', Number(e.target.value))
                                    }
                                />
                                <Input
                                    type="number"
                                    label="Rotasi Kartu QRIS (Detik)"
                                    value={configForm.data.qris_rotate_seconds}
                                    onChange={(e) =>
                                        configForm.setData('qris_rotate_seconds', Number(e.target.value))
                                    }
                                />
                                <Input
                                    label="Label Badge Running Text"
                                    value={configForm.data.ticker_badge}
                                    onChange={(e) => configForm.setData('ticker_badge', e.target.value)}
                                />
                                <Select
                                    label="Kecepatan Running Text"
                                    value={configForm.data.ticker_speed}
                                    onChange={(e) =>
                                        configForm.setData(
                                            'ticker_speed',
                                            e.target.value as TvDisplayConfig['ticker_speed'],
                                        )
                                    }
                                >
                                    <option value="slow">Lambat</option>
                                    <option value="normal">Normal</option>
                                    <option value="fast">Cepat</option>
                                </Select>
                                <Input
                                    type="number"
                                    label="Interval Sinkronisasi TV (Detik)"
                                    value={configForm.data.refresh_interval}
                                    onChange={(e) =>
                                        configForm.setData('refresh_interval', Number(e.target.value))
                                    }
                                />
                            </div>
                        </Card>

                        {/* Iqamah & Quiet Mode */}
                        <Card className="p-6">
                            <h2 className="mb-4 text-lg font-bold text-dark-green">
                                Mode Hitung Mundur Iqamah & Layar Tenang Shalat
                            </h2>

                            <div className="mb-4 grid gap-3 sm:grid-cols-2">
                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-grey-border bg-ivory/30 px-3.5 py-2.5 text-sm font-medium text-dark-green">
                                    <input
                                        type="checkbox"
                                        checked={configForm.data.iqamah_countdown_enabled}
                                        onChange={(e) =>
                                            configForm.setData(
                                                'iqamah_countdown_enabled',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded"
                                    />
                                    <span>Aktifkan Hitung Mundur Menuju Iqamah</span>
                                </label>
                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-grey-border bg-ivory/30 px-3.5 py-2.5 text-sm font-medium text-dark-green">
                                    <input
                                        type="checkbox"
                                        checked={configForm.data.quiet_mode_enabled}
                                        onChange={(e) =>
                                            configForm.setData('quiet_mode_enabled', e.target.checked)
                                        }
                                        className="h-4 w-4 rounded"
                                    />
                                    <span>Aktifkan Layar Tenang Saat Shalat Berlangsung</span>
                                </label>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-5">
                                <Input
                                    type="number"
                                    label="Iqamah Subuh (mnt)"
                                    value={configForm.data.iqamah_subuh}
                                    onChange={(e) =>
                                        configForm.setData('iqamah_subuh', Number(e.target.value))
                                    }
                                />
                                <Input
                                    type="number"
                                    label="Iqamah Dzuhur (mnt)"
                                    value={configForm.data.iqamah_dzuhur}
                                    onChange={(e) =>
                                        configForm.setData('iqamah_dzuhur', Number(e.target.value))
                                    }
                                />
                                <Input
                                    type="number"
                                    label="Iqamah Ashar (mnt)"
                                    value={configForm.data.iqamah_ashar}
                                    onChange={(e) =>
                                        configForm.setData('iqamah_ashar', Number(e.target.value))
                                    }
                                />
                                <Input
                                    type="number"
                                    label="Iqamah Maghrib (mnt)"
                                    value={configForm.data.iqamah_maghrib}
                                    onChange={(e) =>
                                        configForm.setData('iqamah_maghrib', Number(e.target.value))
                                    }
                                />
                                <Input
                                    type="number"
                                    label="Iqamah Isya (mnt)"
                                    value={configForm.data.iqamah_isya}
                                    onChange={(e) =>
                                        configForm.setData('iqamah_isya', Number(e.target.value))
                                    }
                                />
                            </div>

                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <Input
                                    type="number"
                                    label="Durasi Layar Tenang (Menit)"
                                    value={configForm.data.quiet_mode_minutes}
                                    onChange={(e) =>
                                        configForm.setData('quiet_mode_minutes', Number(e.target.value))
                                    }
                                />
                                <Input
                                    label="Fallback Waktu Terbit"
                                    value={configForm.data.terbit_fallback}
                                    onChange={(e) =>
                                        configForm.setData('terbit_fallback', e.target.value)
                                    }
                                />
                                <div className="sm:col-span-3">
                                    <Textarea
                                        label="Pesan Layar Tenang Saat Shalat"
                                        value={configForm.data.quiet_mode_message}
                                        onChange={(e) =>
                                            configForm.setData('quiet_mode_message', e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end">
                                <Button type="submit" disabled={configForm.processing}>
                                    <Save className="h-4 w-4" />
                                    {configForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan TV'}
                                </Button>
                            </div>
                        </Card>
                    </form>
                )}
            </div>

            {/* MODAL: SLIDE CREATE / EDIT */}
            <Modal
                open={slideModalOpen}
                onClose={() => setSlideModalOpen(false)}
                title={editingSlide ? 'Edit Slide TV' : 'Tambah Slide TV Baru'}
                maxWidth="2xl"
            >
                <form onSubmit={submitSlide} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Judul Slide"
                            required
                            value={slideForm.data.title}
                            onChange={(e) => slideForm.setData('title', e.target.value)}
                            error={slideForm.errors.title}
                        />
                        <Select
                            label="Tipe Konten"
                            value={slideForm.data.media_type}
                            onChange={(e) =>
                                slideForm.setData(
                                    'media_type',
                                    e.target.value as SlideRow['media_type'],
                                )
                            }
                        >
                            <option value="image">Foto / Poster (Image Slide)</option>
                            <option value="video">Video (MP4 / WebM)</option>
                            <option value="quote">Ayat / Hadits / Pengumuman Teks</option>
                            <option value="campaign">Kampanye Donasi Aktif</option>
                        </Select>
                    </div>

                    <Input
                        label="Subjudul / Keterangan Singkat (Opsional)"
                        value={slideForm.data.subtitle}
                        onChange={(e) => slideForm.setData('subtitle', e.target.value)}
                    />

                    {(slideForm.data.media_type === 'image' ||
                        slideForm.data.media_type === 'video') && (
                        <div className="space-y-3">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label={
                                        slideForm.data.media_type === 'video'
                                            ? 'URL Video (MP4/WebM)'
                                            : 'URL Gambar / Poster'
                                    }
                                    placeholder="/images/... atau https://..."
                                    value={slideForm.data.media_url}
                                    onChange={(e) => slideForm.setData('media_url', e.target.value)}
                                />
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-dark-green">
                                        Atau Upload File (Maks 50MB)
                                    </label>
                                    <input
                                        type="file"
                                        accept={
                                            slideForm.data.media_type === 'video'
                                                ? 'video/mp4,video/webm'
                                                : 'image/*'
                                        }
                                        onChange={(e) =>
                                            slideForm.setData('media_file', e.target.files?.[0] ?? null)
                                        }
                                        className="w-full rounded-xl border border-grey-border bg-white px-3 py-2 text-sm text-dark-green"
                                    />
                                </div>
                            </div>
                            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-grey-border bg-ivory/30 px-3.5 py-2.5 text-sm font-medium text-dark-green">
                                <input
                                    type="checkbox"
                                    checked={slideForm.data.show_caption}
                                    onChange={(e) =>
                                        slideForm.setData('show_caption', e.target.checked)
                                    }
                                    className="h-4 w-4 rounded"
                                />
                                <span>
                                    Tampilkan teks judul &amp; subjudul di atas poster/video (biarkan mati agar poster tampil penuh tanpa tertutup teks)
                                </span>
                            </label>
                        </div>
                    )}

                    {slideForm.data.media_type === 'quote' && (
                        <div className="space-y-3">
                            <Textarea
                                label="Isi Kutipan / Ayat / Pengumuman"
                                required
                                value={slideForm.data.quote_text}
                                onChange={(e) => slideForm.setData('quote_text', e.target.value)}
                            />
                            <Input
                                label="Sumber (misal: QS. At-Taubah: 18)"
                                value={slideForm.data.quote_source}
                                onChange={(e) => slideForm.setData('quote_source', e.target.value)}
                            />
                        </div>
                    )}

                    {slideForm.data.media_type === 'campaign' && (
                        <Select
                            label="Pilih Kampanye Donasi"
                            value={String(slideForm.data.campaign_id)}
                            onChange={(e) => slideForm.setData('campaign_id', Number(e.target.value))}
                        >
                            <option value="">-- Pilih Kampanye --</option>
                            {campaigns.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.title}
                                </option>
                            ))}
                        </Select>
                    )}

                    <div className="grid gap-4 sm:grid-cols-3">
                        <Input
                            type="number"
                            label="Durasi Tampil (Detik)"
                            value={slideForm.data.duration_seconds}
                            onChange={(e) =>
                                slideForm.setData('duration_seconds', Number(e.target.value))
                            }
                        />
                        <Input
                            type="number"
                            label="Urutan"
                            value={slideForm.data.sort_order}
                            onChange={(e) => slideForm.setData('sort_order', Number(e.target.value))}
                        />
                        <div className="flex items-end pb-2">
                            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-dark-green">
                                <input
                                    type="checkbox"
                                    checked={slideForm.data.is_active}
                                    onChange={(e) => slideForm.setData('is_active', e.target.checked)}
                                    className="h-4 w-4 rounded"
                                />
                                <span>Aktifkan Slide</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setSlideModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={slideForm.processing}>
                            {slideForm.processing ? 'Menyimpan...' : 'Simpan Slide'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* MODAL: INFAQ CREATE / EDIT */}
            <Modal
                open={infaqModalOpen}
                onClose={() => setInfaqModalOpen(false)}
                title={editingInfaq ? 'Edit Kartu Infaq & QRIS' : 'Tambah Kartu Infaq & QRIS'}
                maxWidth="2xl"
            >
                <form onSubmit={submitInfaq} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Judul Kartu"
                            required
                            placeholder="INFAQ CINTA MASJID"
                            value={infaqForm.data.title}
                            onChange={(e) => infaqForm.setData('title', e.target.value)}
                        />
                        <Input
                            label="Subjudul"
                            value={infaqForm.data.subtitle}
                            onChange={(e) => infaqForm.setData('subtitle', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Input
                            label="Nama Bank"
                            value={infaqForm.data.bank_name}
                            onChange={(e) => infaqForm.setData('bank_name', e.target.value)}
                        />
                        <Input
                            label="Nomor Rekening"
                            value={infaqForm.data.account_number}
                            onChange={(e) => infaqForm.setData('account_number', e.target.value)}
                        />
                        <Input
                            label="Atas Nama"
                            value={infaqForm.data.account_name}
                            onChange={(e) => infaqForm.setData('account_name', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="URL Gambar QRIS (Opsional)"
                            value={infaqForm.data.qris_image_url}
                            onChange={(e) => infaqForm.setData('qris_image_url', e.target.value)}
                        />
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium text-dark-green">
                                Upload Gambar QRIS
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    infaqForm.setData('qris_file', e.target.files?.[0] ?? null)
                                }
                                className="w-full rounded-xl border border-grey-border bg-white px-3 py-2 text-sm text-dark-green"
                            />
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            type="number"
                            label="Urutan"
                            value={infaqForm.data.sort_order}
                            onChange={(e) => infaqForm.setData('sort_order', Number(e.target.value))}
                        />
                        <div className="flex items-end pb-2">
                            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-dark-green">
                                <input
                                    type="checkbox"
                                    checked={infaqForm.data.is_active}
                                    onChange={(e) => infaqForm.setData('is_active', e.target.checked)}
                                    className="h-4 w-4 rounded"
                                />
                                <span>Aktifkan Kartu</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setInfaqModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={infaqForm.processing}>
                            {infaqForm.processing ? 'Menyimpan...' : 'Simpan Kartu'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* MODAL: TICKER CREATE / EDIT */}
            <Modal
                open={tickerModalOpen}
                onClose={() => setTickerModalOpen(false)}
                title={editingTicker ? 'Edit Running Text' : 'Tambah Running Text'}
            >
                <form onSubmit={submitTicker} className="space-y-4">
                    <Textarea
                        label="Teks Pengumuman"
                        required
                        value={tickerForm.data.content}
                        onChange={(e) => tickerForm.setData('content', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            type="number"
                            label="Urutan"
                            value={tickerForm.data.sort_order}
                            onChange={(e) => tickerForm.setData('sort_order', Number(e.target.value))}
                        />
                        <div className="flex items-end pb-2">
                            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-dark-green">
                                <input
                                    type="checkbox"
                                    checked={tickerForm.data.is_active}
                                    onChange={(e) => tickerForm.setData('is_active', e.target.checked)}
                                    className="h-4 w-4 rounded"
                                />
                                <span>Aktifkan Teks</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setTickerModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={tickerForm.processing}>
                            {tickerForm.processing ? 'Menyimpan...' : 'Simpan Running Text'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
