import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { MotionConfig } from 'framer-motion';
import {
    BarChart2,
    Bell,
    Building2,
    CalendarDays,
    ChevronDown,
    ChevronRight,
    ClipboardList,
    Compass,
    FileEdit,
    GraduationCap,
    HeartHandshake,
    Home,
    Image as ImageIcon,
    LogOut,
    Menu,
    MoreHorizontal,
    PanelLeft,
    Search,
    Settings,
    ShieldCheck,
    Users,
    Wallet,
    X,
} from 'lucide-react';
import { AccessibilityWidget } from '@/components/ui/AccessibilityWidget';
import { AlertBanner } from '@/components/ui/Feedback';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

interface NavItem {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    children?: { label: string; href: string }[];
}

const primaryNavItems: NavItem[] = [
    { label: 'Home', href: '/admin', icon: Home },
    { label: 'Registrations', href: '/admin/registrations', icon: ClipboardList },
    { label: 'Programs', href: '/admin/programs', icon: Compass },
    { label: 'Community', href: '/admin/community', icon: Users },
    { label: 'Events', href: '/admin/events', icon: CalendarDays },
    { label: 'Donations', href: '/admin/donations', icon: HeartHandshake },
    { label: 'TPQ', href: '/admin/tpq', icon: GraduationCap },
    { label: 'Finance', href: '/admin/finance', icon: Wallet },
    {
        label: 'Analytics',
        href: '/admin/reports',
        icon: BarChart2,
        children: [
            { label: 'Reports', href: '/admin/reports' },
            { label: 'Live View', href: '/admin' },
        ],
    },
];

const channelNavItems: NavItem[] = [
    { label: 'Website CMS', href: '/admin/cms', icon: FileEdit },
    { label: 'Gallery & Media', href: '/admin/galleries', icon: ImageIcon },
];

const systemNavItems: NavItem[] = [
    { label: 'Facilities', href: '/admin/facilities', icon: Building2 },
    { label: 'Users & Roles', href: '/admin/users-roles', icon: ShieldCheck },
];

interface AdminLayoutProps {
    title: string;
    subtitle?: string;
    headerActions?: React.ReactNode;
    children: React.ReactNode;
}

export function AdminLayout({ title, subtitle, headerActions, children }: AdminLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const { auth, flash } = props;
    const { locale, setLocale, t } = useI18n();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [navQuery, setNavQuery] = useState('');
    const [moreMenuOpen, setMoreMenuOpen] = useState(false);
    const searchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setSidebarCollapsed(false);
                setTimeout(() => searchInputRef.current?.focus(), 40);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const filterList = (items: NavItem[]) => {
        const q = navQuery.trim().toLowerCase();
        if (!q) return items;
        return items.filter(
            (item) =>
                item.label.toLowerCase().includes(q) ||
                item.children?.some((c) => c.label.toLowerCase().includes(q)),
        );
    };

    const filteredPrimary = useMemo(() => filterList(primaryNavItems), [navQuery]);
    const filteredChannels = useMemo(() => filterList(channelNavItems), [navQuery]);
    const filteredSystem = useMemo(() => filterList(systemNavItems), [navQuery]);

    const isActive = (href: string) => {
        const cleanUrl = url.split('?')[0];
        if (href === '/admin') return cleanUrl === '/admin';
        return cleanUrl === href || cleanUrl.startsWith(`${href}/`);
    };

    const isOverviewOrReports = useMemo(() => {
        const cleanUrl = url.split('?')[0];
        return cleanUrl === '/admin' || cleanUrl.startsWith('/admin/reports');
    }, [url]);

    const handleLogout = () => {
        router.post('/logout');
    };

    const initials = useMemo(() => {
        const name = auth.user?.name || 'MI';
        return name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    }, [auth.user?.name]);

    const refreshedText = useMemo(() => {
        if (subtitle) return subtitle;
        const now = new Date();
        const timeStr = now.toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', {
            hour: 'numeric',
            minute: '2-digit',
        });
        return locale === 'id' ? `Diperbarui hari ini pukul ${timeStr}` : `Refreshed today at ${timeStr}`;
    }, [locale, subtitle]);

    const renderNavItem = (item: NavItem) => {
        const Icon = item.icon;
        const active =
            item.label === 'Analytics'
                ? isOverviewOrReports
                : item.href === '/admin'
                  ? false
                  : isActive(item.href);

        return (
            <div key={item.label}>
                <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={cn(
                        'group flex items-center gap-2.5 rounded-[8px] px-2.5 py-[6.5px] text-[13px] transition-colors',
                        active
                            ? 'bg-[#2A2B2D] font-semibold text-white'
                            : 'font-medium text-[#C4C7CA] hover:bg-[#1E1F21] hover:text-white',
                        sidebarCollapsed && 'justify-center px-2',
                    )}
                >
                    <Icon
                        className={cn(
                            'h-[15px] w-[15px] shrink-0 transition-colors',
                            active ? 'text-white' : 'text-[#8E9296] group-hover:text-white',
                        )}
                        aria-hidden="true"
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </Link>

                {!sidebarCollapsed && item.children && isOverviewOrReports && (
                    <div className="mt-0.5 space-y-0.5">
                        {item.children.map((child) => {
                            const childActive = isActive(child.href);
                            return (
                                <Link
                                    key={child.label}
                                    href={child.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={cn(
                                        'block rounded-[7px] py-[5px] pr-2.5 pl-[34px] text-[12.5px] transition-colors',
                                        childActive
                                            ? 'font-medium text-white'
                                            : 'font-normal text-[#9A9EA4] hover:bg-[#1E1F21] hover:text-white',
                                    )}
                                >
                                    {child.label}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
        <div className="flex h-full flex-col bg-[#111213] text-white select-none">
            {/* Top Brand Row */}
            <div
                className={cn(
                    'flex items-center justify-between px-3.5 pt-3.5 pb-2.5',
                    sidebarCollapsed && !isMobile && 'justify-center px-2',
                )}
            >
                <Link
                    href="/admin"
                    className="flex items-center gap-2 focus:outline-none"
                    title="MissiConnect Admin"
                >
                    <div className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[#22A355] p-1 shadow-xs">
                        <img
                            src="/images/logo/logo_main_white.png"
                            alt="Logo Masjid Missi Islam"
                            className="h-full w-full object-contain"
                        />
                    </div>
                </Link>

                {isMobile ? (
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-md p-1 text-[#8E9296] transition-colors hover:bg-white/8 hover:text-white"
                        aria-label="Tutup sidebar"
                    >
                        <X className="h-4 w-4" />
                    </button>
                ) : (
                    !sidebarCollapsed && (
                        <button
                            type="button"
                            onClick={() => setSidebarCollapsed(true)}
                            className="rounded-md p-1 text-[#8E9296] transition-colors hover:bg-white/8 hover:text-white"
                            aria-label="Ciutkan sidebar"
                            title="Toggle sidebar"
                        >
                            <PanelLeft className="h-4 w-4" />
                        </button>
                    )
                )}
            </div>

            {sidebarCollapsed && !isMobile && (
                <div className="flex justify-center pb-2">
                    <button
                        type="button"
                        onClick={() => setSidebarCollapsed(false)}
                        className="rounded-md p-1.5 text-[#8E9296] transition-colors hover:bg-white/8 hover:text-white"
                        aria-label="Perluas sidebar"
                    >
                        <PanelLeft className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* Quick Search Input (Shopify-exact dark pill with ⌘K) */}
            {(!sidebarCollapsed || isMobile) && (
                <div className="px-3 pb-3">
                    <div className="relative flex items-center">
                        <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#8E9296]" />
                        <input
                            ref={searchInputRef}
                            type="search"
                            value={navQuery}
                            onChange={(e) => setNavQuery(e.target.value)}
                            placeholder="Search"
                            className="h-[34px] w-full rounded-[9px] border border-[#323335] bg-[#242526] pr-9 pl-8 text-[12.5px] text-white placeholder:text-[#8E9296] transition-colors focus:border-[#4B4D50] focus:bg-[#2A2B2D] focus:outline-none"
                        />
                        <span className="pointer-events-none absolute right-2.5 text-[11px] font-medium text-[#7D8185]">
                            ⌘K
                        </span>
                    </div>
                </div>
            )}

            {/* Main Scrollable Navigation */}
            <nav className="flex-1 overflow-y-auto px-2.5 py-0.5" aria-label="Sidebar Admin">
                <div className="space-y-[2px]">{filteredPrimary.map(renderNavItem)}</div>

                {filteredChannels.length > 0 && (
                    <div className="mt-4">
                        {(!sidebarCollapsed || isMobile) && (
                            <div className="mb-1 flex items-center gap-1 px-2.5 text-[11px] font-medium text-[#7D8185]">
                                <span>{locale === 'id' ? 'Saluran publik' : 'Sales channels'}</span>
                                <ChevronRight className="h-3 w-3" />
                            </div>
                        )}
                        <div className="space-y-[2px]">{filteredChannels.map(renderNavItem)}</div>
                    </div>
                )}

                {filteredSystem.length > 0 && (
                    <div className="mt-4">
                        {(!sidebarCollapsed || isMobile) && (
                            <div className="mb-1 flex items-center gap-1 px-2.5 text-[11px] font-medium text-[#7D8185]">
                                <span>{locale === 'id' ? 'Sistem' : 'Apps'}</span>
                                <ChevronRight className="h-3 w-3" />
                            </div>
                        )}
                        <div className="space-y-[2px]">{filteredSystem.map(renderNavItem)}</div>
                    </div>
                )}
            </nav>

            {/* Bottom Utility & Ambient Green Glow Card */}
            <div className="mt-auto">
                <div className="space-y-0.5 px-2.5 pb-2">
                    <Link
                        href="/admin/settings"
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                            'flex items-center gap-2.5 rounded-[8px] px-2.5 py-[6.5px] text-[13px] font-medium transition-colors',
                            isActive('/admin/settings')
                                ? 'bg-[#2A2B2D] font-semibold text-white'
                                : 'text-[#C4C7CA] hover:bg-[#1E1F21] hover:text-white',
                            sidebarCollapsed && !isMobile && 'justify-center px-2',
                        )}
                    >
                        <Settings className="h-[15px] w-[15px] shrink-0 text-[#8E9296]" />
                        {(!sidebarCollapsed || isMobile) && <span>Settings</span>}
                    </Link>

                    <div
                        className={cn(
                            'flex items-center justify-between rounded-[8px] px-2.5 py-[6.5px] text-[13px] font-medium text-[#D1D5DB]',
                            sidebarCollapsed && !isMobile && 'justify-center px-2',
                        )}
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[5px] bg-[#E3DE2F] text-[9.5px] font-extrabold text-[#111213]">
                                {initials}
                            </span>
                            {(!sidebarCollapsed || isMobile) && (
                                <span className="truncate text-[12.5px] font-medium text-[#E5E7EB]">
                                    {auth.user?.name || 'Masjid Missi'}
                                </span>
                            )}
                        </div>
                        {(!sidebarCollapsed || isMobile) && (
                            <div className="flex items-center gap-1.5">
                                <Link
                                    href="/admin/cms"
                                    className="relative rounded-md p-1 text-[#9A9EA4] transition-colors hover:bg-white/10 hover:text-white"
                                    title={t.admin.recentMessages}
                                >
                                    <Bell className="h-3.5 w-3.5" />
                                    <span className="absolute top-0.5 right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#E5484D] text-[8px] font-bold text-white">
                                        1
                                    </span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="cursor-pointer rounded-md p-1 text-[#9A9EA4] transition-colors hover:bg-white/10 hover:text-white"
                                    title={t.admin.signOut}
                                    aria-label={t.admin.signOut}
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Green Ambient Glow Footer (exact reference match) */}
                {(!sidebarCollapsed || isMobile) && (
                    <div
                        className="border-t border-white/[0.07] px-3 pt-3.5 pb-3"
                        style={{
                            background:
                                'radial-gradient(120% 110% at 15% 100%, rgba(72, 145, 52, 0.42) 0%, rgba(30, 68, 28, 0.34) 48%, rgba(17, 18, 19, 0.95) 100%)',
                        }}
                    >
                        <p className="mb-2.5 text-[12px] font-medium text-[#D7E0D8]">
                            {locale === 'id' ? 'Portal Publik Aktif' : 'Public Portal Live'}
                        </p>
                        <Link
                            href="/"
                            className="block w-full rounded-full bg-white py-[7px] text-center text-[12.5px] font-semibold text-[#111213] shadow-xs transition-colors hover:bg-[#F1F2F4]"
                        >
                            {locale === 'id' ? 'Lihat Website Publik' : 'View Public Website'}
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <MotionConfig reducedMotion="user">
            <div className="flex min-h-screen bg-[#111213] text-[#1A1A1A]">
                {/* Desktop Sidebar */}
                <aside
                    className={cn(
                        'hidden shrink-0 transition-[width] duration-200 lg:block',
                        sidebarCollapsed ? 'w-[64px]' : 'w-[240px]',
                    )}
                >
                    <div className="sticky top-0 h-screen">
                        <SidebarContent />
                    </div>
                </aside>

                {/* Mobile Sidebar Overlay */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div className="w-[248px] shrink-0">
                            <SidebarContent isMobile />
                        </div>
                        <div
                            className="flex-1 bg-black/60 backdrop-blur-[1px]"
                            onClick={() => setSidebarOpen(false)}
                        />
                    </div>
                )}

                {/* Main Content Workspace (Exact rounded light-cool-gray shell) */}
                <div className="flex min-w-0 flex-1 flex-col bg-[#F6F6F7] lg:my-2 lg:mr-2 lg:rounded-[16px] lg:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
                    {/* Top Seamless Header Bar */}
                    <header className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3.5 pb-2 sm:px-6">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E3E5E7] bg-white text-[#1A1A1A] shadow-2xs lg:hidden"
                                aria-label="Buka sidebar"
                            >
                                <Menu className="h-4 w-4" />
                            </button>
                            <div className="flex min-w-0 items-baseline gap-2">
                                <span className="inline-flex items-center gap-2">
                                    <BarChart2
                                        className="h-4 w-4 shrink-0 text-[#1A1A1A]"
                                        aria-hidden="true"
                                    />
                                    <h1 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#1A1A1A]">
                                        {title}
                                    </h1>
                                </span>
                                <span className="hidden truncate text-[12px] font-normal text-[#737373] sm:inline">
                                    {refreshedText}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {headerActions ? (
                                headerActions
                            ) : (
                                <>
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setMoreMenuOpen((prev) => !prev)}
                                            className="inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#F9FAFB]"
                                            aria-label="More options"
                                        >
                                            <MoreHorizontal className="h-4 w-4" />
                                        </button>
                                        {moreMenuOpen && (
                                            <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setLocale(locale === 'id' ? 'en' : 'id');
                                                        setMoreMenuOpen(false);
                                                    }}
                                                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#1A1A1A] hover:bg-[#F3F4F6]"
                                                >
                                                    <span>{locale === 'id' ? 'Bahasa' : 'Language'}</span>
                                                    <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#4B5563]">
                                                        {locale}
                                                    </span>
                                                </button>
                                                <Link
                                                    href="/admin/reports"
                                                    onClick={() => setMoreMenuOpen(false)}
                                                    className="block rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-[#1A1A1A] hover:bg-[#F3F4F6]"
                                                >
                                                    {locale === 'id' ? 'Laporan & Audit' : 'Reports & Audit'}
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-red-600 hover:bg-red-50"
                                                >
                                                    <LogOut className="h-3.5 w-3.5" />
                                                    <span>{t.admin.signOut}</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <Link
                                        href="/admin/cms"
                                        className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-[12.5px] font-medium text-[#1A1A1A] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#F9FAFB]"
                                    >
                                        <span>{t.admin.manageWebsite}</span>
                                        <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
                                    </Link>

                                    <Link
                                        href="/admin/programs"
                                        className="inline-flex h-[32px] items-center rounded-full bg-[#1A1A1A] px-3.5 text-[12.5px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#303030]"
                                    >
                                        <span>{locale === 'id' ? 'Eksplorasi baru' : 'New exploration'}</span>
                                    </Link>
                                </>
                            )}
                        </div>
                    </header>

                    <main className="flex-1 px-4 pt-1 pb-6 sm:px-6">
                        {(flash.success || flash.error) && (
                            <div className="mb-4 space-y-2">
                                {flash.success && (
                                    <AlertBanner
                                        type="success"
                                        title={locale === 'id' ? 'Berhasil' : 'Success'}
                                        message={flash.success}
                                    />
                                )}
                                {flash.error && (
                                    <AlertBanner
                                        type="error"
                                        title={locale === 'id' ? 'Terjadi Kesalahan' : 'Error'}
                                        message={flash.error}
                                    />
                                )}
                            </div>
                        )}
                        {children}
                    </main>
                </div>
                <AccessibilityWidget />
            </div>
        </MotionConfig>
    );
}
