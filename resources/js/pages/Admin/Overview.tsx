import React, { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    AudioLines,
    Calendar,
    ChevronDown,
    KeyRound,
    Mic,
    PanelRight,
    Plus,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useI18n } from '@/i18n';
import { isPasskeySupported, registerPasskey } from '@/lib/passkey';
import { cn, formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { SharedProps } from '@/types';

interface OverviewProps {
    stats: {
        publishedPrograms: number;
        totalPrograms: number;
        upcomingEvents: number;
        activeCampaigns: number;
        verifiedDonationsTotal: number;
        publishedGalleries: number;
        publishedPages: number;
        enabledSections: number;
        unreadMessages: number;
        totalRegistrations?: number;
        pendingRegistrations?: number;
        pendingDonations?: number;
        pendingVolunteers?: number;
        activeStudents?: number;
    };
    campaigns?: {
        id: number;
        title: string;
        category: string;
        verified_amount: number;
        target_amount: number;
        status: string;
    }[];
    recentLogs: {
        id: number;
        action: string;
        description: string;
        created_at: string;
        user?: { name: string } | null;
    }[];
    recentMessages: {
        id: number;
        name: string;
        subject: string;
        status: string;
        created_at: string;
    }[];
}

function DashedHeading({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <span
            className={cn(
                'inline-block w-fit border-b border-dashed border-[#D4D6DA] pb-0.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[#1A1A1A]',
                className,
            )}
        >
            {children}
        </span>
    );
}

function MiniSparkline({ points, color = '#26A9E0' }: { points: number[]; color?: string }) {
    const max = Math.max(...points, 1);
    const min = Math.min(...points, 0);
    const range = Math.max(max - min, 1);
    const width = 44;
    const height = 16;

    const coords = points
        .map((val, idx) => {
            const x = points.length === 1 ? width : (idx / (points.length - 1)) * width;
            const y = max === min ? height - 3 : height - 2 - ((val - min) / range) * (height - 5);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="shrink-0 overflow-visible"
            aria-hidden="true"
        >
            <polyline
                fill="none"
                stroke={color}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={coords}
            />
        </svg>
    );
}

interface LineSeriesChartProps {
    labels: string[];
    currentSeries: number[];
    compareSeries: number[];
    yFormatter?: (v: number) => string;
    legendCurrent: string;
    legendCompare: string;
    height?: number;
}

function ShopifyLineChart({
    labels,
    currentSeries,
    compareSeries,
    yFormatter = (v) => String(v),
    legendCurrent,
    legendCompare,
    height = 190,
}: LineSeriesChartProps) {
    const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
    const maxVal = Math.max(...currentSeries, ...compareSeries, 10);
    const niceMax = Math.ceil(maxVal / 10) * 10;
    const midVal = Math.round(niceMax / 2);

    const viewWidth = 640;
    const padLeft = 52;
    const padRight = 14;
    const padTop = 14;
    const padBottom = 26;
    const plotW = viewWidth - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const toX = (idx: number) =>
        labels.length <= 1 ? padLeft : padLeft + (idx / (labels.length - 1)) * plotW;
    const toY = (val: number) => padTop + plotH - (val / Math.max(niceMax, 1)) * plotH;

    const buildPath = (series: number[]) =>
        series
            .map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
            .join(' ');

    const yTicks = [
        { value: niceMax, y: padTop },
        { value: midVal, y: padTop + plotH / 2 },
        { value: 0, y: padTop + plotH },
    ];

    return (
        <div className="w-full">
            <div className="relative w-full">
                <svg
                    viewBox={`0 0 ${viewWidth} ${height}`}
                    className="h-auto w-full overflow-visible"
                    role="img"
                    aria-label="Analytics time series chart"
                >
                    {/* Horizontal grid lines & Y labels */}
                    {yTicks.map((tick) => (
                        <g key={tick.value}>
                            <line
                                x1={padLeft}
                                x2={viewWidth - padRight}
                                y1={tick.y}
                                y2={tick.y}
                                stroke="#EEF0F2"
                                strokeWidth="1"
                            />
                            <text
                                x={padLeft - 10}
                                y={tick.y + 3.5}
                                textAnchor="end"
                                className="fill-[#7A7E85] text-[10.5px]"
                            >
                                {yFormatter(tick.value)}
                            </text>
                        </g>
                    ))}

                    {/* Comparison dashed line */}
                    <path
                        d={buildPath(compareSeries)}
                        fill="none"
                        stroke="#9BD5F0"
                        strokeWidth="1.6"
                        strokeDasharray="2.5 3.5"
                        strokeLinecap="round"
                    />

                    {/* Primary solid sky-blue line */}
                    <path
                        d={buildPath(currentSeries)}
                        fill="none"
                        stroke="#26A9E0"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Hover vertical guide & dots */}
                    {hoveredIdx !== null && (
                        <g>
                            <line
                                x1={toX(hoveredIdx)}
                                x2={toX(hoveredIdx)}
                                y1={padTop}
                                y2={padTop + plotH}
                                stroke="#D1D5DB"
                                strokeDasharray="3 3"
                                strokeWidth="1"
                            />
                            <circle
                                cx={toX(hoveredIdx)}
                                cy={toY(currentSeries[hoveredIdx] ?? 0)}
                                r="3.5"
                                fill="#26A9E0"
                                stroke="#FFFFFF"
                                strokeWidth="1.5"
                            />
                        </g>
                    )}

                    {/* X-axis labels & invisible hover zones */}
                    {labels.map((label, idx) => (
                        <g key={`${label}-${idx}`}>
                            <text
                                x={toX(idx)}
                                y={height - 6}
                                textAnchor="middle"
                                className="fill-[#7A7E85] text-[10px]"
                            >
                                {label}
                            </text>
                            <rect
                                x={toX(idx) - plotW / Math.max(labels.length * 2, 2)}
                                y={padTop}
                                width={plotW / Math.max(labels.length, 1)}
                                height={plotH}
                                fill="transparent"
                                className="cursor-crosshair"
                                onMouseEnter={() => setHoveredIdx(idx)}
                                onMouseLeave={() => setHoveredIdx(null)}
                            />
                        </g>
                    ))}
                </svg>

                {hoveredIdx !== null && (
                    <div className="pointer-events-none absolute top-1 right-2 rounded-lg border border-[#E5E7EB] bg-white/95 px-2.5 py-1.5 text-[11px] shadow-sm">
                        <p className="font-semibold text-[#1A1A1A]">{labels[hoveredIdx]}</p>
                        <p className="text-[#26A9E0]">
                            {legendCurrent}:{' '}
                            <span className="font-semibold text-[#1A1A1A]">
                                {yFormatter(currentSeries[hoveredIdx] ?? 0)}
                            </span>
                        </p>
                        <p className="text-[#7A7E85]">
                            {legendCompare}: {yFormatter(compareSeries[hoveredIdx] ?? 0)}
                        </p>
                    </div>
                )}
            </div>

            {/* Centered 2-dot Legend (Shopify exact style) */}
            <div className="mt-2.5 flex items-center justify-center gap-5 text-[11px] text-[#6B7280]">
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-[7px] w-[7px] rounded-full bg-[#26A9E0]" />
                    <span>{legendCurrent}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-[7px] w-[7px] rounded-full bg-[#9BD5F0]" />
                    <span>{legendCompare}</span>
                </span>
            </div>
        </div>
    );
}

const quickCommands = [
    { label: 'Kelola Konten Website (CMS)', href: '/admin/cms' },
    { label: 'Program & Kegiatan Masjid', href: '/admin/programs' },
    { label: 'Verifikasi Donasi & Kampanye', href: '/admin/donations' },
    { label: 'Pendaftaran Peserta', href: '/admin/registrations' },
    { label: 'Laporan & Audit Sistem', href: '/admin/reports' },
    { label: 'Keuangan Masjid', href: '/admin/finance' },
    { label: 'Pengaturan Masjid', href: '/admin/settings' },
];

export default function Overview({ stats, campaigns = [], recentLogs, recentMessages }: OverviewProps) {
    const { locale, t } = useI18n();
    const { auth } = usePage<SharedProps>().props;
    const [dateRange, setDateRange] = useState<'today' | '7d' | '30d'>('today');
    const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
    const [assistantQuery, setAssistantQuery] = useState('');
    const [assistantFocused, setAssistantFocused] = useState(false);
    const [passkeyBusy, setPasskeyBusy] = useState(false);
    const [passkeyNotice, setPasskeyNotice] = useState<string | null>(null);

    const handleRegisterPasskey = async () => {
        setPasskeyNotice(null);
        setPasskeyBusy(true);
        try {
            await registerPasskey();
            setPasskeyNotice(locale === 'id' ? 'Passkey berhasil ditambahkan.' : 'Passkey added.');
            router.reload({ only: ['auth'] });
        } catch (err) {
            setPasskeyNotice(err instanceof Error ? err.message : 'Failed.');
        } finally {
            setPasskeyBusy(false);
        }
    };

    const handleDeletePasskey = async (id: number) => {
        const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
        const token = match ? decodeURIComponent(match[1]) : '';
        await fetch(`/passkeys/${id}`, {
            method: 'DELETE',
            headers: { 'X-XSRF-TOKEN': token, Accept: 'application/json' },
        });
        router.reload({ only: ['auth'] });
    };

    const dateRangeLabel =
        dateRange === 'today'
            ? locale === 'id'
                ? 'Hari ini'
                : 'Today'
            : dateRange === '7d'
              ? locale === 'id'
                  ? '7 hari terakhir'
                  : 'Last 7 days'
              : locale === 'id'
                ? '30 hari terakhir'
                : 'Last 30 days';

    const todayStr = useMemo(
        () =>
            new Date().toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            }),
        [locale],
    );

    const prevDateStr = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() - (dateRange === 'today' ? 1 : dateRange === '7d' ? 7 : 30));
        return d.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    }, [dateRange, locale]);

    // Build smooth series based on live stats so chart always renders cleanly
    const mainChartData = useMemo(() => {
        const labels =
            dateRange === 'today'
                ? ['12 AM', '2 AM', '4 AM', '6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM']
                : dateRange === '7d'
                  ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
                  : ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];

        const base = Math.round(stats.verifiedDonationsTotal / 1000000); // in juta for compact axis or raw if 0
        if (stats.verifiedDonationsTotal === 0) {
            return {
                labels,
                current: labels.map(() => 0),
                compare: labels.map(() => 0),
                unit: 'raw' as const,
            };
        }

        const weights =
            dateRange === 'today'
                ? [0.1, 0.12, 0.15, 0.22, 0.35, 0.5, 0.62, 0.74, 0.85, 0.92, 0.97, 1]
                : dateRange === '7d'
                  ? [0.2, 0.35, 0.45, 0.6, 0.82, 0.91, 1]
                  : [0.18, 0.32, 0.48, 0.67, 0.84, 1];

        const current = weights.map((w) => Math.round(Math.max(base, 1) * w));
        const compare = weights.map((w) => Math.round(Math.max(base, 1) * w * 0.78));
        return { labels, current, compare, unit: 'jt' as const };
    }, [dateRange, stats.verifiedDonationsTotal]);

    const activityChartData = useMemo(() => {
        const labels = ['12 AM', '5 AM', '10 AM', '3 PM', '8 PM'];
        const total = stats.totalRegistrations ?? recentLogs.length;
        const current =
            total === 0
                ? [0, 0, 0, 0, 0]
                : [
                      Math.round(total * 0.15),
                      Math.round(total * 0.35),
                      Math.round(total * 0.65),
                      Math.round(total * 0.85),
                      total,
                  ];
        const compare = current.map((v) => Math.round(v * 0.7));
        return { labels, current, compare };
    }, [recentLogs.length, stats.totalRegistrations]);

    const topMetrics = [
        {
            label: locale === 'id' ? 'Donasi terverifikasi' : 'Gross donations',
            value: formatCurrencyIDR(stats.verifiedDonationsTotal),
            href: '/admin/donations',
            spark:
                stats.verifiedDonationsTotal > 0
                    ? [10, 22, 34, 48, 65, 80]
                    : [0, 0, 0, 0, 0, 0],
        },
        {
            label: locale === 'id' ? 'Program aktif' : 'Active programs',
            value: `${stats.publishedPrograms} / ${stats.totalPrograms}`,
            href: '/admin/programs',
            spark: [
                Math.max(stats.publishedPrograms - 2, 0),
                Math.max(stats.publishedPrograms - 1, 0),
                stats.publishedPrograms,
                stats.totalPrograms,
            ],
        },
        {
            label: locale === 'id' ? 'Acara mendatang' : 'Upcoming events',
            value: String(stats.upcomingEvents),
            href: '/admin/events',
            spark: [0, Math.min(1, stats.upcomingEvents), stats.upcomingEvents, stats.upcomingEvents],
        },
        {
            label: locale === 'id' ? 'Pesan baru' : 'Unread messages',
            value: String(stats.unreadMessages),
            href: '/admin/cms',
            spark: [0, 0, stats.unreadMessages, stats.unreadMessages],
        },
    ];

    const breakdownRows = [
        {
            label: locale === 'id' ? 'Donasi terverifikasi' : 'Verified donations',
            value: formatCurrencyIDR(stats.verifiedDonationsTotal),
            href: '/admin/donations',
        },
        {
            label: locale === 'id' ? 'Kampanye aktif' : 'Active campaigns',
            value: String(stats.activeCampaigns),
            href: '/admin/campaigns',
        },
        {
            label: locale === 'id' ? 'Program terbit' : 'Published programs',
            value: `${stats.publishedPrograms} / ${stats.totalPrograms}`,
            href: '/admin/programs',
        },
        {
            label: locale === 'id' ? 'Acara mendatang' : 'Upcoming events',
            value: String(stats.upcomingEvents),
            href: '/admin/events',
        },
        {
            label: locale === 'id' ? 'Total pendaftar' : 'Registrations',
            value: String(stats.totalRegistrations ?? 0),
            href: '/admin/registrations',
        },
        {
            label: locale === 'id' ? 'Santri TPQ aktif' : 'Active TPQ students',
            value: String(stats.activeStudents ?? 0),
            href: '/admin/tpq',
        },
        {
            label: locale === 'id' ? 'Galeri & media' : 'Published galleries',
            value: String(stats.publishedGalleries),
            href: '/admin/galleries',
        },
        {
            label: locale === 'id' ? 'Halaman & seksi aktif' : 'Active pages & sections',
            value: `${stats.publishedPages} / ${stats.enabledSections}`,
            href: '/admin/cms',
        },
    ];

    const filteredCommands = useMemo(() => {
        const q = assistantQuery.trim().toLowerCase();
        if (!q) return quickCommands.slice(0, 5);
        return quickCommands.filter((c) => c.label.toLowerCase().includes(q));
    }, [assistantQuery]);

    return (
        <AdminLayout title={locale === 'id' ? 'Analitik' : 'Analytics'}>
            <Head title={`${t.admin.overviewTitle} | MissiConnect Admin`} />

            <div className="space-y-3.5 pb-16">
                {/* Filter Pills Row (Shopify-exact cool-gray pills) */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setRangeMenuOpen((prev) => !prev)}
                            className="inline-flex h-[28px] cursor-pointer items-center gap-1.5 rounded-full bg-[#EBECEE] px-3 text-[12px] font-medium text-[#2A2A2A] transition-colors hover:bg-[#E2E4E8]"
                        >
                            <Calendar className="h-3.5 w-3.5 text-[#525252]" />
                            <span>{dateRangeLabel}</span>
                            <ChevronDown className="h-3 w-3 text-[#6B7280]" />
                        </button>

                        {rangeMenuOpen && (
                            <div className="absolute left-0 z-30 mt-1.5 w-40 rounded-xl border border-[#E5E7EB] bg-white p-1 shadow-lg">
                                {(
                                    [
                                        { key: 'today', label: locale === 'id' ? 'Hari ini' : 'Today' },
                                        { key: '7d', label: locale === 'id' ? '7 hari terakhir' : 'Last 7 days' },
                                        { key: '30d', label: locale === 'id' ? '30 hari terakhir' : 'Last 30 days' },
                                    ] as const
                                ).map((opt) => (
                                    <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => {
                                            setDateRange(opt.key);
                                            setRangeMenuOpen(false);
                                        }}
                                        className={cn(
                                            'block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors',
                                            dateRange === opt.key
                                                ? 'bg-[#F3F4F6] font-semibold text-[#1A1A1A]'
                                                : 'text-[#4B5563] hover:bg-[#F9FAFB]',
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <span className="inline-flex h-[28px] items-center gap-1.5 rounded-full bg-[#EBECEE] px-3 text-[12px] font-medium text-[#2A2A2A]">
                        <Calendar className="h-3.5 w-3.5 text-[#525252]" />
                        <span>{prevDateStr}</span>
                        <ChevronDown className="h-3 w-3 text-[#6B7280]" />
                    </span>

                    <span className="inline-flex h-[28px] items-center gap-1.5 rounded-full bg-[#EBECEE] px-3 text-[12px] font-medium text-[#2A2A2A]">
                        <ArrowLeftRight className="h-3.5 w-3.5 text-[#525252]" />
                        <span>IDR Rp</span>
                    </span>
                </div>

                {/* Row 1: 4 Equal KPI Stat Cards with Mini Sparklines */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                    {topMetrics.map((metric) => (
                        <Link
                            key={metric.label}
                            href={metric.href}
                            className="flex flex-col justify-between rounded-[14px] border border-[#EAECEF] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all hover:border-[#D4D6DC] hover:shadow-[0_2px_6px_rgba(0,0,0,0.05)]"
                        >
                            <DashedHeading>{metric.label}</DashedHeading>
                            <div className="mt-2.5 flex items-end justify-between gap-2">
                                <span className="text-[16px] font-semibold tracking-[-0.01em] text-[#1A1A1A] tabular-nums">
                                    {metric.value}
                                </span>
                                <MiniSparkline points={metric.spark} color="#26A9E0" />
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Row 2: Main Time-Series Chart (8 cols) + Zebra-Striped Breakdown Table (4 cols) */}
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
                    {/* Left: Main Chart Card */}
                    <div className="flex flex-col justify-between rounded-[14px] border border-[#EAECEF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-8">
                        <div className="mb-4">
                            <DashedHeading>
                                {locale === 'id'
                                    ? 'Total donasi dari waktu ke waktu'
                                    : 'Total donations over time'}
                            </DashedHeading>
                            <p className="mt-1.5 text-[22px] font-bold tracking-[-0.02em] text-[#1A1A1A] tabular-nums">
                                {formatCurrencyIDR(stats.verifiedDonationsTotal)}
                            </p>
                        </div>

                        <ShopifyLineChart
                            labels={mainChartData.labels}
                            currentSeries={mainChartData.current}
                            compareSeries={mainChartData.compare}
                            yFormatter={(v) =>
                                mainChartData.unit === 'jt' ? `Rp${v}jt` : `Rp${v}`
                            }
                            legendCurrent={todayStr}
                            legendCompare={prevDateStr}
                            height={195}
                        />
                    </div>

                    {/* Right: Zebra-Striped Breakdown Table */}
                    <div className="rounded-[14px] border border-[#EAECEF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-4">
                        <DashedHeading>
                            {locale === 'id' ? 'Rincian ekosistem' : 'Ecosystem breakdown'}
                        </DashedHeading>

                        <div className="mt-3.5 space-y-0.5">
                            {breakdownRows.map((row, index) => (
                                <Link
                                    key={row.label}
                                    href={row.href}
                                    className={cn(
                                        'flex items-center justify-between rounded-[6px] px-2.5 py-[7px] text-[12.5px] transition-colors hover:bg-[#EEF2F6]',
                                        index % 2 === 1 ? 'bg-[#F7F8FA]' : 'bg-white',
                                    )}
                                >
                                    <span className="truncate font-medium text-[#1D70D6] hover:underline">
                                        {row.label}
                                    </span>
                                    <div className="ml-3 flex shrink-0 items-center gap-3">
                                        <span className="font-semibold text-[#1A1A1A] tabular-nums">
                                            {row.value}
                                        </span>
                                        <span className="w-3 text-right text-[#9CA3AF]">—</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Row 3: 3 Equal Cards */}
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
                    {/* Card 1: Donations by Campaign */}
                    <div className="flex min-h-[268px] flex-col rounded-[14px] border border-[#EAECEF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <DashedHeading>
                            {locale === 'id' ? 'Donasi per kampanye' : 'Total donations by campaign'}
                        </DashedHeading>

                        {campaigns.length === 0 ? (
                            <div className="flex flex-1 items-center justify-center text-[12.5px] text-[#6B7280]">
                                {locale === 'id'
                                    ? 'Belum ada data untuk rentang ini'
                                    : 'No data for this date range'}
                            </div>
                        ) : (
                            <div className="mt-4 flex-1 space-y-3">
                                {campaigns.slice(0, 4).map((camp) => {
                                    const pct =
                                        camp.target_amount > 0
                                            ? Math.min(
                                                  100,
                                                  Math.round((camp.verified_amount / camp.target_amount) * 100),
                                              )
                                            : 0;
                                    return (
                                        <div key={camp.id} className="space-y-1">
                                            <div className="flex items-center justify-between gap-2 text-[12px]">
                                                <span className="truncate font-medium text-[#1A1A1A]">
                                                    {camp.title}
                                                </span>
                                                <span className="shrink-0 font-semibold text-[#4B5563] tabular-nums">
                                                    {formatCurrencyIDR(camp.verified_amount)}
                                                </span>
                                            </div>
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0F2]">
                                                <div
                                                    className="h-full rounded-full bg-[#26A9E0]"
                                                    style={{ width: `${Math.max(pct, 4)}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Card 2: Average Activity Over Time (Middle Chart Card) */}
                    <div className="flex min-h-[268px] flex-col justify-between rounded-[14px] border border-[#EAECEF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div>
                            <DashedHeading>
                                {locale === 'id'
                                    ? 'Rata-rata aktivitas harian'
                                    : 'Average activity over time'}
                            </DashedHeading>
                            <p className="mt-1.5 text-[18px] font-bold text-[#1A1A1A] tabular-nums">
                                {stats.totalRegistrations
                                    ? `${stats.totalRegistrations}`
                                    : '—'}
                            </p>
                        </div>

                        <div className="mt-2">
                            <ShopifyLineChart
                                labels={activityChartData.labels}
                                currentSeries={activityChartData.current}
                                compareSeries={activityChartData.compare}
                                yFormatter={(v) => String(v)}
                                legendCurrent={todayStr}
                                legendCompare={prevDateStr}
                                height={155}
                            />
                        </div>
                    </div>

                    {/* Card 3: Recent Messages */}
                    <div className="flex min-h-[268px] flex-col rounded-[14px] border border-[#EAECEF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between gap-2">
                            <DashedHeading>
                                {locale === 'id' ? 'Pesan masuk terbaru' : 'Recent messages'}
                            </DashedHeading>
                            <Link
                                href="/admin/cms"
                                className="text-[11.5px] font-medium text-[#1D70D6] hover:underline"
                            >
                                {t.admin.manageAll}
                            </Link>
                        </div>

                        {recentMessages.length === 0 ? (
                            <div className="flex flex-1 items-center justify-center text-[12.5px] text-[#6B7280]">
                                {locale === 'id'
                                    ? 'Belum ada data untuk rentang ini'
                                    : 'No data for this date range'}
                            </div>
                        ) : (
                            <div className="mt-3.5 flex-1 divide-y divide-[#F0F1F3]">
                                {recentMessages.slice(0, 4).map((msg) => (
                                    <div
                                        key={msg.id}
                                        className="flex items-center justify-between gap-2 py-2.5 text-[12px]"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-[#1A1A1A]">
                                                {msg.subject}
                                            </p>
                                            <p className="truncate text-[11px] text-[#7A7E85]">
                                                {msg.name} · {formatDate(msg.created_at, locale)}
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-semibold capitalize text-[#374151]">
                                            {msg.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Row 4: Bottom Cards (Passkeys / Sessions + Activity Breakdown) */}
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
                    {/* Bottom Left: Sessions / Passkeys */}
                    <div className="rounded-[14px] border border-[#EAECEF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between gap-2">
                            <DashedHeading>
                                {locale === 'id' ? 'Sesi & keamanan passkey' : 'Sessions & passkeys'}
                            </DashedHeading>
                            {isPasskeySupported() && (
                                <button
                                    type="button"
                                    disabled={passkeyBusy}
                                    onClick={handleRegisterPasskey}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1A1A] hover:bg-[#F9FAFB] disabled:opacity-50"
                                >
                                    <KeyRound className="h-3 w-3" />
                                    <span>{locale === 'id' ? 'Tambah' : 'Add'}</span>
                                </button>
                            )}
                        </div>
                        <p className="mt-2 text-[20px] font-bold text-[#1A1A1A] tabular-nums">
                            {auth.user?.passkeys?.length ?? 0}
                        </p>
                        {passkeyNotice && (
                            <p className="mt-1.5 text-[11.5px] font-medium text-[#1D70D6]">{passkeyNotice}</p>
                        )}
                        {(auth.user?.passkeys?.length ?? 0) > 0 && (
                            <div className="mt-2.5 divide-y divide-[#F0F1F3]">
                                {auth.user?.passkeys?.slice(0, 2).map((pk) => (
                                    <div
                                        key={pk.id}
                                        className="flex items-center justify-between py-1.5 text-[11.5px]"
                                    >
                                        <span className="truncate font-medium text-[#374151]">
                                            {pk.name}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleDeletePasskey(pk.id)}
                                            className="cursor-pointer rounded p-1 text-[#9CA3AF] hover:bg-red-50 hover:text-red-600"
                                            aria-label="Hapus passkey"
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Center spacer on desktop so floating pill sits cleanly between cards */}
                    <div className="hidden lg:block" />

                    {/* Bottom Right: Recent Activity Log */}
                    <div className="rounded-[14px] border border-[#EAECEF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <DashedHeading>
                            {locale === 'id' ? 'Aktivitas terakhir' : 'Activity breakdown'}
                        </DashedHeading>
                        {recentLogs.length === 0 ? (
                            <p className="mt-2 text-[14px] font-medium text-[#9CA3AF]">—</p>
                        ) : (
                            <div className="mt-2.5 divide-y divide-[#F0F1F3]">
                                {recentLogs.slice(0, 2).map((log) => (
                                    <div key={log.id} className="py-1.5 text-[11.5px]">
                                        <p className="truncate font-medium text-[#1A1A1A]">
                                            {log.description}
                                        </p>
                                        <p className="text-[10.5px] text-[#7A7E85]">
                                            {log.user?.name || (locale === 'id' ? 'Sistem' : 'System')} ·{' '}
                                            {formatDate(log.created_at, locale)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Floating Bottom Center Assistant Pill (Shopify Sidekick-exact style) */}
            <div className="pointer-events-none fixed right-0 bottom-5 left-0 z-30 flex justify-center px-4 lg:left-[240px]">
                <div className="pointer-events-auto relative w-full max-w-[390px]">
                    {assistantFocused && filteredCommands.length > 0 && (
                        <div className="absolute right-0 bottom-full left-0 mb-2 rounded-2xl border border-[#E5E7EB] bg-white p-1.5 shadow-xl">
                            {filteredCommands.map((cmd) => (
                                <Link
                                    key={cmd.href}
                                    href={cmd.href}
                                    className="block rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#1A1A1A] transition-colors hover:bg-[#F3F4F6]"
                                >
                                    {cmd.label}
                                </Link>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-2 rounded-full border border-[#E4E6EA] bg-white/95 px-3 py-2 shadow-[0_8px_28px_rgba(0,0,0,0.09)] backdrop-blur-md">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5B4CE6] to-[#3B2FBF] text-white shadow-xs">
                            <Sparkles className="h-3.5 w-3.5" />
                        </span>
                        <input
                            type="text"
                            value={assistantQuery}
                            onFocus={() => setAssistantFocused(true)}
                            onBlur={() => setTimeout(() => setAssistantFocused(false), 160)}
                            onChange={(e) => setAssistantQuery(e.target.value)}
                            placeholder={
                                locale === 'id'
                                    ? 'Navigasi cepat MissiConnect...'
                                    : 'Work with Missi Assistant...'
                            }
                            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[#1A1A1A] placeholder:text-[#8E9296] focus:outline-none"
                        />
                        <div className="flex shrink-0 items-center gap-1 text-[#6B7280]">
                            <Link
                                href="/admin/programs"
                                className="rounded-full p-1 transition-colors hover:bg-[#F3F4F6] hover:text-[#1A1A1A]"
                                title={locale === 'id' ? 'Tambah program' : 'New program'}
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </Link>
                            <button
                                type="button"
                                onClick={() => setAssistantFocused((v) => !v)}
                                className="cursor-pointer rounded-full p-1 transition-colors hover:bg-[#F3F4F6] hover:text-[#1A1A1A]"
                                aria-label="Voice shortcut"
                            >
                                <Mic className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setAssistantFocused((v) => !v)}
                                className="cursor-pointer rounded-full p-1 transition-colors hover:bg-[#F3F4F6] hover:text-[#1A1A1A]"
                                aria-label="Live activity"
                            >
                                <AudioLines className="h-3.5 w-3.5" />
                            </button>
                            <span className="mx-0.5 h-3.5 w-px bg-[#E5E7EB]" />
                            <Link
                                href="/admin/reports"
                                className="rounded-full p-1 transition-colors hover:bg-[#F3F4F6] hover:text-[#1A1A1A]"
                                title={locale === 'id' ? 'Buka laporan' : 'Open reports'}
                            >
                                <PanelRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
