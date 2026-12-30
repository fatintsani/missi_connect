import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
    BarChart2,
    Bell,
    Building2,
    CalendarDays,
    Check,
    CheckCheck,
    ChevronDown,
    ChevronRight,
    ClipboardList,
    Compass,
    ExternalLink,
    FileEdit,
    Globe,
    GraduationCap,
    HeartHandshake,
    Home,
    Image as ImageIcon,
    LogOut,
    Menu,
    Pin,
    PinOff,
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
import { cn, formatDate } from '@/lib/utils';
import type { SharedProps } from '@/types';

interface NavItem {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    children?: { label: string; href: string }[];
}

interface AdminLayoutProps {
    title: string;
    headerActions?: React.ReactNode;
    children: React.ReactNode;
}

export function AdminLayout({ title, headerActions, children }: AdminLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const { auth, flash, adminNotifications } = props;
    const { locale, setLocale, t } = useI18n();

    const primaryNavItems: NavItem[] = useMemo(
        () => [
            { label: t.admin.nav.home, href: '/admin', icon: Home },
            { label: t.admin.nav.registrations, href: '/admin/registrations', icon: ClipboardList },
            { label: t.admin.nav.programs, href: '/admin/programs', icon: Compass },
            { label: t.admin.nav.community, href: '/admin/community', icon: Users },
            { label: t.admin.nav.events, href: '/admin/events', icon: CalendarDays },
            { label: t.admin.nav.donations, href: '/admin/donations', icon: HeartHandshake },
            { label: t.admin.nav.tpq, href: '/admin/tpq', icon: GraduationCap },
            { label: t.admin.nav.finance, href: '/admin/finance', icon: Wallet },
            {
                label: t.admin.nav.analytics,
                href: '/admin/reports',
                icon: BarChart2,
                children: [
                    { label: t.admin.nav.reports, href: '/admin/reports' },
                    { label: t.admin.nav.liveView, href: '/admin' },
                ],
            },
        ],
        [t],
    );

    const channelNavItems: NavItem[] = useMemo(
        () => [
            { label: t.admin.nav.cms, href: '/admin/cms', icon: FileEdit },
            { label: t.admin.nav.galleries, href: '/admin/galleries', icon: ImageIcon },
        ],
        [t],
    );

    const systemNavItems: NavItem[] = useMemo(
        () => [
            { label: t.admin.nav.facilities, href: '/admin/facilities', icon: Building2 },
            { label: t.admin.nav.usersRoles, href: '/admin/users-roles', icon: ShieldCheck },
        ],
        [t],
    );
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarHovered, setSidebarHovered] = useState(false);
    const [sidebarLocked, setSidebarLocked] = useState(false);
    const sidebarCollapsed = !sidebarHovered && !sidebarLocked;
    const [navQuery, setNavQuery] = useState('');
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [headerProfileOpen, setHeaderProfileOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const profileMenuRef = useRef<HTMLDivElement>(null);
    const headerProfileRef = useRef<HTMLDivElement>(null);
    const notifRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setSidebarLocked(true);
                setTimeout(() => searchInputRef.current?.focus(), 40);
            }
            if (e.key === 'Escape') {
                setProfileMenuOpen(false);
                setHeaderProfileOpen(false);
                setNotifOpen(false);
            }
        };
        const onClickOutside = (e: MouseEvent) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
                setProfileMenuOpen(false);
            }
            if (headerProfileRef.current && !headerProfileRef.current.contains(e.target as Node)) {
                setHeaderProfileOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setNotifOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        document.addEventListener('mousedown', onClickOutside);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('mousedown', onClickOutside);
        };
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

    const roleLabel = useMemo(() => {
        const raw = auth.user?.roles?.[0] || 'Admin';
        return raw
            .replace(/[_-]+/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());
    }, [auth.user?.roles]);

    const renderNavItem = (item: NavItem) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
            <div key={item.label}>
                <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={cn(
                        'group flex items-center rounded-[8px] px-[14px] py-[7px] text-[13px] transition-colors duration-150',
                        active
                            ? 'bg-dark-green-700 font-semibold text-white'
                            : 'font-medium text-ivory/80 hover:bg-dark-green-800 hover:text-white',
                    )}
                >
                    <Icon
                        className={cn(
                            'h-[15px] w-[15px] shrink-0 transition-transform duration-150 group-hover:scale-105',
                            active ? 'text-white' : 'text-soft-green/80 group-hover:text-white',
                        )}
                        aria-hidden="true"
                    />
                    <span
                        className={cn(
                            'overflow-hidden whitespace-nowrap transition-all duration-200 ease-out',
                            sidebarCollapsed
                                ? 'ml-0 max-w-0 -translate-x-1 opacity-0'
                                : 'ml-2.5 max-w-[160px] translate-x-0 opacity-100',
                        )}
                    >
                        {item.label}
                    </span>
                </Link>

                <AnimatePresence initial={false}>
                    {!sidebarCollapsed && item.children && active && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="mt-0.5 space-y-0.5 overflow-hidden"
                        >
                            {item.children.map((child) => {
                                const childActive = isActive(child.href);
                                return (
                                    <Link
                                        key={child.label}
                                        href={child.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={cn(
                                            'block rounded-[7px] py-[5px] pr-2.5 pl-[38px] text-[12.5px] transition-colors',
                                            childActive
                                                ? 'font-medium text-white'
                                                : 'font-normal text-soft-green/70 hover:bg-dark-green-800 hover:text-white',
                                        )}
                                    >
                                        {child.label}
                                    </Link>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
        <div className="flex h-full flex-col bg-dark-green-900 text-white select-none">
            {/* Top Brand Row */}
            <div
                className={cn(
                    'flex h-[52px] items-center justify-between px-3.5 pt-1',
                    sidebarCollapsed && !isMobile && 'justify-center px-2',
                )}
            >
                <Link
                    href="/admin"
                    className="flex items-center overflow-hidden focus:outline-none"
                    title="MissiConnect Admin"
                >
                    <AnimatePresence mode="wait" initial={false}>
                        {!sidebarCollapsed || isMobile ? (
                            <motion.img
                                key="logo-name"
                                src="/images/logo/logo_name.png"
                                alt="MissiConnect"
                                initial={{ opacity: 0, x: -6 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -6 }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                                className="h-6 w-auto object-contain brightness-0 invert"
                            />
                        ) : (
                            <motion.img
                                key="logo-icon"
                                src="/images/logo/logo_main_white.png"
                                alt="Logo Masjid Missi Islam"
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                                className="h-7 w-7 object-contain"
                            />
                        )}
                    </AnimatePresence>
                </Link>

                {isMobile ? (
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-md p-1 text-soft-green/80 transition-colors hover:bg-white/10 hover:text-white"
                        aria-label="Tutup sidebar"
                    >
                        <X className="h-4 w-4" />
                    </button>
                ) : (
                    !sidebarCollapsed && (
                        <button
                            type="button"
                            onClick={() => setSidebarLocked((prev) => !prev)}
                            className={cn(
                                'cursor-pointer rounded-md p-1.5 transition-colors',
                                sidebarLocked
                                    ? 'bg-dark-green-700 text-white'
                                    : 'text-soft-green/80 hover:bg-white/10 hover:text-white',
                            )}
                            aria-label={sidebarLocked ? 'Buka kunci sidebar' : 'Kunci sidebar'}
                            aria-pressed={sidebarLocked}
                            title={
                                sidebarLocked
                                    ? locale === 'id'
                                        ? 'Kunci aktif (klik untuk auto-hide)'
                                        : 'Sidebar locked (click for auto-hide)'
                                    : locale === 'id'
                                      ? 'Kunci sidebar agar tetap terbuka'
                                      : 'Lock sidebar open'
                            }
                        >
                            {sidebarLocked ? (
                                <PinOff className="h-3.5 w-3.5" />
                            ) : (
                                <Pin className="h-3.5 w-3.5" />
                            )}
                        </button>
                    )
                )}
            </div>

            {/* Quick Search Input (consistent height when collapsed or expanded) */}
            <div className={cn('pb-3', sidebarCollapsed && !isMobile ? 'px-2.5' : 'px-3')}>
                {!sidebarCollapsed || isMobile ? (
                    <div className="relative flex items-center">
                        <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-soft-green/70" />
                        <input
                            ref={searchInputRef}
                            type="search"
                            value={navQuery}
                            onChange={(e) => setNavQuery(e.target.value)}
                            placeholder={t.admin.nav.searchPlaceholder}
                            className="h-[34px] w-full rounded-[9px] border border-dark-green-700/70 bg-dark-green-800 pr-9 pl-8 text-[12.5px] text-white placeholder:text-soft-green/60 transition-colors focus:border-soft-green focus:bg-dark-green-700/60 focus:outline-none"
                        />
                        <span className="pointer-events-none absolute right-2.5 text-[11px] font-medium text-soft-green/60">
                            ⌘K
                        </span>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => {
                            setSidebarLocked(true);
                            setTimeout(() => searchInputRef.current?.focus(), 40);
                        }}
                        className="flex h-[34px] w-full cursor-pointer items-center justify-center rounded-[9px] border border-dark-green-700/70 bg-dark-green-800 text-soft-green/70 transition-colors hover:border-soft-green/60 hover:text-white"
                        aria-label="Search"
                        title="Search (⌘K)"
                    >
                        <Search className="h-3.5 w-3.5" />
                    </button>
                )}
            </div>

            {/* Main Scrollable Navigation */}
            <nav className="flex-1 overflow-y-auto px-2.5 py-0.5" aria-label="Sidebar Admin">
                <div className="space-y-[2px]">{filteredPrimary.map(renderNavItem)}</div>

                {filteredChannels.length > 0 && (
                    <div className="mt-4">
                        {(!sidebarCollapsed || isMobile) && (
                            <div className="mb-1 flex items-center gap-1 px-2.5 text-[11px] font-medium text-soft-green/65">
                                <span>{t.admin.nav.salesChannels}</span>
                                <ChevronRight className="h-3 w-3" />
                            </div>
                        )}
                        <div className="space-y-[2px]">{filteredChannels.map(renderNavItem)}</div>
                    </div>
                )}

                {filteredSystem.length > 0 && (
                    <div className="mt-4">
                        {(!sidebarCollapsed || isMobile) && (
                            <div className="mb-1 flex items-center gap-1 px-2.5 text-[11px] font-medium text-soft-green/65">
                                <span>{locale === 'id' ? 'Sistem' : 'Apps'}</span>
                                <ChevronRight className="h-3 w-3" />
                            </div>
                        )}
                        <div className="space-y-[2px]">{filteredSystem.map(renderNavItem)}</div>
                    </div>
                )}
            </nav>

            {/* Bottom Utility & Account Profile Menu */}
            <div className="mt-auto">
                <div className="space-y-0.5 px-2.5 pb-2">
                    <Link
                        href="/admin/settings"
                        onClick={() => setSidebarOpen(false)}
                        title={sidebarCollapsed && !isMobile ? 'Settings' : undefined}
                        className={cn(
                            'group flex items-center rounded-[8px] px-[14px] py-[7px] text-[13px] font-medium transition-colors duration-150',
                            isActive('/admin/settings')
                                ? 'bg-dark-green-700 font-semibold text-white'
                                : 'text-ivory/80 hover:bg-dark-green-800 hover:text-white',
                        )}
                    >
                        <Settings className="h-[15px] w-[15px] shrink-0 text-soft-green/80 transition-transform duration-150 group-hover:scale-105" />
                        <span
                            className={cn(
                                'overflow-hidden whitespace-nowrap transition-all duration-200 ease-out',
                                sidebarCollapsed && !isMobile
                                    ? 'ml-0 max-w-0 -translate-x-1 opacity-0'
                                    : 'ml-2.5 max-w-[160px] translate-x-0 opacity-100',
                            )}
                        >
                            Settings
                        </span>
                    </Link>
                </div>

                <div
                    ref={profileMenuRef}
                    onMouseEnter={() => setProfileMenuOpen(true)}
                    onMouseLeave={() => setProfileMenuOpen(false)}
                    className="relative border-t border-white/10 p-2.5"
                    style={{
                        background:
                            'radial-gradient(120% 110% at 15% 100%, rgba(168, 197, 174, 0.28) 0%, rgba(33, 84, 71, 0.42) 48%, rgba(15, 43, 36, 0.95) 100%)',
                    }}
                >
                    {profileMenuOpen && (
                        <div
                            className={cn(
                                'absolute bottom-full z-50 pb-2',
                                sidebarCollapsed && !isMobile ? 'left-2.5 w-56' : 'right-2.5 left-2.5',
                            )}
                        >
                            <div className="rounded-xl border border-dark-green-700 bg-dark-green-900 p-1.5 text-white">
                                <div className="border-b border-white/10 px-2.5 py-2">
                                    <p className="truncate text-[12.5px] font-semibold text-white">
                                        {auth.user?.name || 'Masjid Missi'}
                                    </p>
                                    {auth.user?.email && (
                                        <p className="truncate text-[11px] text-soft-green/75">
                                            {auth.user.email}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-1 space-y-0.5">
                                    <Link
                                        href="/admin/settings"
                                        onClick={() => {
                                            setProfileMenuOpen(false);
                                            setSidebarOpen(false);
                                        }}
                                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-ivory/85 transition-colors hover:bg-dark-green-800 hover:text-white"
                                    >
                                        <Settings className="h-3.5 w-3.5 text-soft-green/80" />
                                        <span>{locale === 'id' ? 'Pengaturan Akun' : 'Account Settings'}</span>
                                    </Link>

                                    <Link
                                        href="/"
                                        onClick={() => {
                                            setProfileMenuOpen(false);
                                            setSidebarOpen(false);
                                        }}
                                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-ivory/85 transition-colors hover:bg-dark-green-800 hover:text-white"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5 text-soft-green/80" />
                                        <span>{locale === 'id' ? 'Website Publik' : 'Public Website'}</span>
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setLocale(locale === 'id' ? 'en' : 'id');
                                            setProfileMenuOpen(false);
                                        }}
                                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-ivory/85 transition-colors hover:bg-dark-green-800 hover:text-white"
                                    >
                                        <span className="flex items-center gap-2">
                                            <Globe className="h-3.5 w-3.5 text-soft-green/80" />
                                            <span>{locale === 'id' ? 'Bahasa' : 'Language'}</span>
                                        </span>
                                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                            {locale}
                                        </span>
                                    </button>
                                </div>

                                <div className="mt-1 border-t border-white/10 pt-1">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                        <span>{t.admin.signOut}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setProfileMenuOpen((prev) => !prev)}
                        aria-expanded={profileMenuOpen}
                        aria-haspopup="menu"
                        className={cn(
                            'flex cursor-pointer items-center rounded-full border border-soft-green/30 bg-dark-green-800 text-left transition-colors hover:border-soft-green/50 hover:bg-dark-green-700',
                            profileMenuOpen && 'border-soft-green/50 bg-dark-green-700',
                            sidebarCollapsed && !isMobile
                                ? 'mx-auto h-9 w-9 justify-center p-0'
                                : 'w-full justify-between px-2.5 py-1.5',
                        )}
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            {auth.user?.avatar ? (
                                <img
                                    src={auth.user.avatar}
                                    alt={auth.user.name}
                                    referrerPolicy="no-referrer"
                                    className="h-7 w-7 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-terracotta text-[10.5px] font-extrabold text-white">
                                    {initials}
                                </span>
                            )}
                            {(!sidebarCollapsed || isMobile) && (
                                <div className="min-w-0">
                                    <p className="truncate text-[12.5px] font-semibold text-white">
                                        {auth.user?.name || 'Masjid Missi'}
                                    </p>
                                    <p className="truncate text-[11px] text-soft-green/75">
                                        {auth.user?.email || roleLabel}
                                    </p>
                                </div>
                            )}
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <MotionConfig reducedMotion="user">
            <div className="flex min-h-screen bg-dark-green-900 text-dark-green">
                {/* Desktop Sidebar (smooth spring auto-expand on hover, lockable) */}
                <motion.aside
                    onMouseEnter={() => setSidebarHovered(true)}
                    onMouseLeave={() => setSidebarHovered(false)}
                    initial={false}
                    animate={{ width: sidebarCollapsed ? 64 : 240 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.8 }}
                    className="hidden shrink-0 lg:block"
                >
                    <div className="sticky top-0 h-screen">
                        <SidebarContent />
                    </div>
                </motion.aside>

                {/* Mobile Sidebar Overlay */}
                <AnimatePresence>
                    {sidebarOpen && (
                        <div className="fixed inset-0 z-50 flex lg:hidden">
                            <motion.div
                                initial={{ x: '-100%' }}
                                animate={{ x: 0 }}
                                exit={{ x: '-100%' }}
                                transition={{ type: 'spring', stiffness: 340, damping: 34 }}
                                className="relative z-10 w-[248px] shrink-0"
                            >
                                <SidebarContent isMobile />
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="flex-1 bg-black/60 backdrop-blur-[1px]"
                                onClick={() => setSidebarOpen(false)}
                            />
                        </div>
                    )}
                </AnimatePresence>

                {/* Main Content Workspace */}
                <div className="flex min-w-0 flex-1 flex-col bg-ivory lg:my-2 lg:mr-2 lg:rounded-[16px]">
                    {/* Top Header Bar */}
                    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-grey-border/60 px-4 py-3.5 sm:px-6">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-grey-border bg-white text-dark-green lg:hidden"
                                aria-label="Buka sidebar"
                            >
                                <Menu className="h-4 w-4" />
                            </button>
                            <div className="flex min-w-0 items-center">
                                <span className="inline-flex items-center gap-2">
                                    <BarChart2
                                        className="h-4 w-4 shrink-0 text-dark-green"
                                        aria-hidden="true"
                                    />
                                    <h1 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-dark-green">
                                        {title}
                                    </h1>
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {headerActions}

                            {/* Simple Language Flag Toggle (flag only, no background) */}
                            <button
                                type="button"
                                onClick={() => setLocale(locale === 'id' ? 'en' : 'id')}
                                className="inline-flex cursor-pointer items-center justify-center transition-opacity hover:opacity-80"
                                title={locale === 'id' ? 'Ganti ke English' : 'Switch to Bahasa Indonesia'}
                                aria-label={locale === 'id' ? 'Ganti ke English' : 'Switch to Bahasa Indonesia'}
                            >
                                {locale === 'id' ? (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 16"
                                        className="h-4 w-6 rounded-[2px] ring-1 ring-black/10"
                                        aria-hidden="true"
                                    >
                                        <rect width="24" height="8" fill="#CE1126" />
                                        <rect y="8" width="24" height="8" fill="#FFFFFF" />
                                    </svg>
                                ) : (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 16"
                                        className="h-4 w-6 rounded-[2px] ring-1 ring-black/10"
                                        aria-hidden="true"
                                    >
                                        <rect width="24" height="16" fill="#012169" />
                                        <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
                                        <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.5" />
                                        <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
                                        <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
                                    </svg>
                                )}
                            </button>

                            {/* Notification Bell with Red Count Badge & Modal Popover */}
                            <div ref={notifRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setNotifOpen((prev) => !prev);
                                        setHeaderProfileOpen(false);
                                    }}
                                    aria-expanded={notifOpen}
                                    aria-haspopup="dialog"
                                    className="relative inline-flex cursor-pointer items-center justify-center text-grey transition-colors hover:text-dark-green"
                                    title={locale === 'id' ? 'Notifikasi' : 'Notifications'}
                                    aria-label={locale === 'id' ? 'Notifikasi' : 'Notifications'}
                                >
                                    <Bell className="h-[18px] w-[18px]" />
                                    {(adminNotifications?.totalUnread ?? 0) > 0 && (
                                        <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9.5px] leading-none font-bold text-white tabular-nums">
                                            {(adminNotifications?.totalUnread ?? 0) > 99
                                                ? '99+'
                                                : adminNotifications?.totalUnread}
                                        </span>
                                    )}
                                </button>

                                {notifOpen && (
                                    <div
                                        role="dialog"
                                        aria-label={locale === 'id' ? 'Notifikasi' : 'Notifications'}
                                        className="absolute top-full right-0 z-50 mt-2.5 w-80 rounded-2xl border border-grey-border bg-white sm:w-96"
                                    >
                                        <div className="flex items-center justify-between border-b border-ivory-dark px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <h2 className="text-[13.5px] font-semibold text-dark-green">
                                                    {locale === 'id' ? 'Notifikasi' : 'Notifications'}
                                                </h2>
                                                {(adminNotifications?.totalUnread ?? 0) > 0 && (
                                                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
                                                        {adminNotifications?.totalUnread}{' '}
                                                        {locale === 'id' ? 'baru' : 'new'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                {(adminNotifications?.totalUnread ?? 0) > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.post(
                                                                '/admin/notifications/read-all',
                                                                {},
                                                                { preserveScroll: true, preserveState: true },
                                                            )
                                                        }
                                                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-dark-green transition-colors hover:bg-ivory"
                                                        title={
                                                            locale === 'id'
                                                                ? 'Tandai semua sudah dibaca'
                                                                : 'Mark all as read'
                                                        }
                                                    >
                                                        <CheckCheck className="h-3.5 w-3.5" />
                                                        <span>
                                                            {locale === 'id' ? 'Baca semua' : 'Read all'}
                                                        </span>
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => setNotifOpen(false)}
                                                    className="cursor-pointer rounded-md p-1 text-grey transition-colors hover:bg-ivory hover:text-dark-green"
                                                    aria-label={locale === 'id' ? 'Tutup notifikasi' : 'Close notifications'}
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="max-h-80 overflow-y-auto">
                                            {(adminNotifications?.items.length ?? 0) === 0 ? (
                                                <div className="px-4 py-8 text-center text-[12.5px] text-grey">
                                                    {locale === 'id'
                                                        ? 'Tidak ada notifikasi baru saat ini.'
                                                        : 'You are all caught up.'}
                                                </div>
                                            ) : (
                                                <div className="divide-y divide-ivory-dark">
                                                    {adminNotifications?.items.map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className={cn(
                                                                'flex items-start justify-between gap-2 px-4 py-3 transition-colors hover:bg-ivory/70',
                                                                item.is_read ? 'opacity-65' : 'bg-red-50/20',
                                                            )}
                                                        >
                                                            <Link
                                                                href={item.href}
                                                                onClick={() => {
                                                                    setNotifOpen(false);
                                                                    if (!item.is_read) {
                                                                        const token = document
                                                                            .querySelector('meta[name="csrf-token"]')
                                                                            ?.getAttribute('content');
                                                                        fetch('/admin/notifications/read', {
                                                                            method: 'POST',
                                                                            keepalive: true,
                                                                            headers: {
                                                                                'Content-Type': 'application/json',
                                                                                'X-Requested-With': 'XMLHttpRequest',
                                                                                ...(token ? { 'X-CSRF-TOKEN': token } : {}),
                                                                            },
                                                                            body: JSON.stringify({ id: item.id }),
                                                                        }).catch(() => {});
                                                                    }
                                                                }}
                                                                className="flex min-w-0 flex-1 items-start gap-2.5"
                                                            >
                                                                <span
                                                                    className={cn(
                                                                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                                                                        item.is_read ? 'bg-transparent' : 'bg-red-500',
                                                                    )}
                                                                    aria-hidden="true"
                                                                />
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-[12.5px] font-semibold text-dark-green">
                                                                        {item.title}
                                                                    </p>
                                                                    <p className="truncate text-[11.5px] text-grey">
                                                                        {item.subtitle}
                                                                    </p>
                                                                    {item.created_at && (
                                                                        <p className="mt-0.5 text-[10.5px] text-grey">
                                                                            {formatDate(item.created_at, locale)}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </Link>

                                                            {!item.is_read && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            '/admin/notifications/read',
                                                                            { id: item.id },
                                                                            { preserveScroll: true, preserveState: true },
                                                                        )
                                                                    }
                                                                    title={
                                                                        locale === 'id'
                                                                            ? 'Tandai sudah dibaca'
                                                                            : 'Mark as read'
                                                                    }
                                                                    aria-label={
                                                                        locale === 'id'
                                                                            ? 'Tandai sudah dibaca'
                                                                            : 'Mark as read'
                                                                    }
                                                                    className="mt-0.5 shrink-0 cursor-pointer rounded-md p-1 text-grey transition-colors hover:bg-ivory hover:text-dark-green"
                                                                >
                                                                    <Check className="h-3.5 w-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="border-t border-ivory-dark px-4 py-2.5 text-center">
                                            <Link
                                                href="/admin/reports"
                                                onClick={() => setNotifOpen(false)}
                                                className="text-[12px] font-semibold text-dark-green transition-colors hover:text-terracotta"
                                            >
                                                {locale === 'id'
                                                    ? 'Lihat semua aktivitas'
                                                    : 'View all activity'}
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Profile with Name & Role (hover or click menu) */}
                            <div
                                ref={headerProfileRef}
                                onMouseEnter={() => setHeaderProfileOpen(true)}
                                onMouseLeave={() => setHeaderProfileOpen(false)}
                                className="relative"
                            >
                                <button
                                    type="button"
                                    onClick={() => setHeaderProfileOpen((prev) => !prev)}
                                    aria-expanded={headerProfileOpen}
                                    aria-haspopup="menu"
                                    className="flex cursor-pointer items-center gap-2 rounded-full border border-grey-border bg-white py-1 pr-3 pl-1.5 text-left transition-colors hover:bg-ivory-dark/40"
                                >
                                    {auth.user?.avatar ? (
                                        <img
                                            src={auth.user.avatar}
                                            alt={auth.user.name}
                                            referrerPolicy="no-referrer"
                                            className="h-7 w-7 shrink-0 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-dark-green text-[10.5px] font-bold text-ivory">
                                            {initials}
                                        </span>
                                    )}
                                    <div className="hidden min-w-0 leading-tight sm:block">
                                        <p className="truncate text-[12.5px] font-semibold text-dark-green">
                                            {auth.user?.name || 'Masjid Missi'}
                                        </p>
                                        <p className="truncate text-[11px] text-grey">
                                            {roleLabel}
                                        </p>
                                    </div>
                                    <ChevronDown className="h-3.5 w-3.5 text-grey" />
                                </button>

                                {headerProfileOpen && (
                                    <div className="absolute top-full right-0 z-50 w-52 pt-1.5">
                                        <div className="rounded-xl border border-grey-border bg-white p-1.5">
                                            <div className="border-b border-ivory-dark px-2.5 py-2">
                                                <p className="truncate text-[12.5px] font-semibold text-dark-green">
                                                    {auth.user?.name || 'Masjid Missi'}
                                                </p>
                                                <p className="truncate text-[11px] text-grey">
                                                    {roleLabel}
                                                    {auth.user?.email ? ` · ${auth.user.email}` : ''}
                                                </p>
                                            </div>

                                            <div className="mt-1 space-y-0.5">
                                                <Link
                                                    href="/profile"
                                                    onClick={() => setHeaderProfileOpen(false)}
                                                    className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-dark-green transition-colors hover:bg-ivory"
                                                >
                                                    <Settings className="h-3.5 w-3.5 text-grey" />
                                                    <span>
                                                        {locale === 'id' ? 'Pengaturan Akun' : 'Account Settings'}
                                                    </span>
                                                </Link>

                                                <Link
                                                    href="/admin/reports"
                                                    onClick={() => setHeaderProfileOpen(false)}
                                                    className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-dark-green transition-colors hover:bg-ivory"
                                                >
                                                    <BarChart2 className="h-3.5 w-3.5 text-grey" />
                                                    <span>
                                                        {locale === 'id' ? 'Laporan & Audit' : 'Reports & Audit'}
                                                    </span>
                                                </Link>

                                                <Link
                                                    href="/"
                                                    onClick={() => setHeaderProfileOpen(false)}
                                                    className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-dark-green transition-colors hover:bg-ivory"
                                                >
                                                    <ExternalLink className="h-3.5 w-3.5 text-grey" />
                                                    <span>
                                                        {locale === 'id' ? 'Website Publik' : 'Public Website'}
                                                    </span>
                                                </Link>
                                            </div>

                                            <div className="mt-1 border-t border-ivory-dark pt-1">
                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-red-600 transition-colors hover:bg-red-50"
                                                >
                                                    <LogOut className="h-3.5 w-3.5" />
                                                    <span>{t.admin.signOut}</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 px-4 pt-5 pb-8 sm:px-6">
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
