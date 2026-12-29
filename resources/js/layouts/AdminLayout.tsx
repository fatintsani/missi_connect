import React, { useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { MotionConfig } from 'framer-motion';
import {
    AlertCircle,
    BarChart3,
    Building2,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Compass,
    ExternalLink,
    FileEdit,
    GraduationCap,
    HeartHandshake,
    Image as ImageIcon,
    LayoutDashboard,
    LogOut,
    Menu,
    Search,
    Settings,
    ShieldCheck,
    Users,
    Wallet,
    X,
} from 'lucide-react';
import { AccessibilityWidget } from '@/components/ui/AccessibilityWidget';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

const sidebarItems = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard, phase: null },
    { label: 'Website Management', href: '/admin/cms', icon: FileEdit, phase: null },
    { label: 'Programs', href: '/admin/programs', icon: Compass, phase: null },
    { label: 'Events', href: '/admin/events', icon: CalendarDays, phase: null },
    { label: 'Registrations', href: '/admin/roadmap/registrations', icon: ClipboardList, phase: 'P2' },
    { label: 'Donations', href: '/admin/roadmap/donations', icon: HeartHandshake, phase: 'P3' },
    { label: 'Community', href: '/admin/roadmap/community', icon: Users, phase: 'P4' },
    { label: 'TPQ', href: '/admin/roadmap/tpq', icon: GraduationCap, phase: 'P4' },
    { label: 'Finance', href: '/admin/roadmap/finance', icon: Wallet, phase: 'P5' },
    { label: 'Facilities', href: '/admin/roadmap/facilities', icon: Building2, phase: 'P5' },
    { label: 'Gallery and Media', href: '/admin/galleries', icon: ImageIcon, phase: null },
    { label: 'Reports', href: '/admin/roadmap/reports', icon: BarChart3, phase: 'P5' },
    { label: 'Users and Roles', href: '/admin/roadmap/users-roles', icon: ShieldCheck, phase: 'P5' },
    { label: 'Settings', href: '/admin/settings', icon: Settings, phase: null },
];

export function AdminLayout({ title, children }: { title: string; children: React.ReactNode }) {
    const { url, props } = usePage<SharedProps>();
    const { auth, flash } = props;
    const { locale, t } = useI18n();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [navQuery, setNavQuery] = useState('');

    const filteredItems = useMemo(() => {
        const q = navQuery.trim().toLowerCase();
        if (!q) return sidebarItems;
        return sidebarItems.filter((item) => item.label.toLowerCase().includes(q));
    }, [navQuery]);

    const isActive = (href: string) => {
        if (href === '/admin') return url === '/admin';
        return url === href || url.startsWith(`${href}/`);
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-[#0F241E] text-white">
            {/* Brand Header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <Link href="/admin" className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#173F35] p-1">
                        <img
                            src="/images/logo/logo_main_white.png"
                            alt="Logo Masjid Missi Islam"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div>
                        <p className="text-sm font-bold leading-tight text-white">MissiConnect</p>
                        <p className="text-[11px] text-white/60">{t.admin.managementSystem}</p>
                    </div>
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-md p-1 text-white/70 hover:text-white lg:hidden"
                    aria-label="Tutup sidebar"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Shopify-style Quick Search */}
            <div className="px-3 pb-3">
                <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-white/50" />
                    <input
                        type="search"
                        value={navQuery}
                        onChange={(e) => setNavQuery(e.target.value)}
                        placeholder={locale === 'id' ? 'Cari menu...' : 'Search...'}
                        className="h-8 w-full rounded-lg border border-white/12 bg-white/8 pl-8 pr-3 text-xs text-white placeholder:text-white/45 focus:border-white/30 focus:outline-none"
                    />
                </div>
            </div>

            <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-1" aria-label="Sidebar Admin">
                {filteredItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            className={cn(
                                'flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                                active
                                    ? 'bg-white/14 text-white'
                                    : 'text-white/70 hover:bg-white/6 hover:text-white',
                            )}
                        >
                            <span className="flex items-center gap-2.5">
                                <Icon
                                    className={cn('h-4 w-4 shrink-0', active ? 'text-white' : 'text-white/65')}
                                    aria-hidden="true"
                                />
                                <span>{item.label}</span>
                            </span>
                            {item.phase && (
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#A8C5AE]">
                                    {item.phase}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="space-y-1.5 border-t border-white/10 p-3">
                <Link
                    href="/"
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/8 hover:text-white"
                >
                    <span>{t.admin.viewPublicSite}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#A8C5AE]" />
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-white/75 transition-colors hover:bg-white/8 hover:text-white"
                >
                    <LogOut className="h-3.5 w-3.5 text-terracotta" />
                    <span className="truncate">{t.admin.signOut} ({auth.user?.name})</span>
                </button>
            </div>
        </div>
    );

    return (
        <MotionConfig reducedMotion="user">
            <div className="flex min-h-screen bg-[#0F241E] text-dark-green">
                {/* Desktop Sidebar */}
                <aside className="hidden w-60 shrink-0 lg:block">
                    <div className="sticky top-0 h-screen">
                        <SidebarContent />
                    </div>
                </aside>

                {/* Mobile Sidebar Overlay */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div className="w-60 shrink-0">
                            <SidebarContent />
                        </div>
                        <div
                            className="flex-1 bg-black/55"
                            onClick={() => setSidebarOpen(false)}
                        />
                    </div>
                )}

                {/* Main Content Shell (Shopify-style rounded light/dark workspace) */}
                <div className="flex min-w-0 flex-1 flex-col bg-ivory lg:my-2 lg:mr-2 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-grey-border">
                    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-grey-border bg-white px-4 py-3 sm:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-grey-border text-dark-green lg:hidden"
                                aria-label="Buka sidebar"
                            >
                                <Menu className="h-4 w-4" />
                            </button>
                            <div className="flex items-center gap-2.5">
                                <BarChart3 className="hidden h-4 w-4 text-grey sm:block" aria-hidden="true" />
                                <h1 className="truncate text-sm font-bold tracking-tight text-dark-green sm:text-base">
                                    {title}
                                </h1>
                                <span className="hidden text-xs text-grey md:inline">
                                    {locale === 'id' ? 'Masjid Missi Islam' : 'Masjid Missi Islam'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <LanguageSwitcher variant="light" />
                            <div className="hidden items-center gap-2 rounded-full border border-grey-border bg-ivory/60 px-3 py-1 text-xs sm:flex">
                                <span className="h-2 w-2 rounded-full bg-soft-green" />
                                <span className="font-semibold text-dark-green">{auth.user?.name}</span>
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 p-4 sm:p-6">
                        {(flash.success || flash.error) && (
                            <div className="mb-5 space-y-2">
                                {flash.success && (
                                    <div className="flex items-center gap-2.5 rounded-xl border border-soft-green bg-soft-green-tint px-4 py-3 text-sm font-medium text-dark-green">
                                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                                        <span>{flash.success}</span>
                                    </div>
                                )}
                                {flash.error && (
                                    <div className="flex items-center gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                                        <AlertCircle className="h-4 w-4 shrink-0" />
                                        <span>{flash.error}</span>
                                    </div>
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
