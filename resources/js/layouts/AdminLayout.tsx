import React, { useState } from 'react';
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
    const { t } = useI18n();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isActive = (href: string) => {
        if (href === '/admin') return url === '/admin';
        return url === href || url.startsWith(`${href}/`);
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-[#173F35] text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <Link href="/admin" className="flex items-center gap-2.5">
                    <img
                        src="/images/logo/logo_main_white.png"
                        alt="Logo Masjid Missi Islam"
                        className="h-8 w-8 object-contain"
                    />
                    <div>
                        <p className="text-sm font-bold text-white">MissiConnect</p>
                        <p className="text-[11px] text-soft-green">{t.admin.managementSystem}</p>
                    </div>
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-md p-1 text-ivory/70 hover:text-white lg:hidden"
                    aria-label="Tutup sidebar"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Sidebar Admin">
                {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            className={cn(
                                'flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                active
                                    ? 'bg-white/12 text-white'
                                    : 'text-ivory/75 hover:bg-white/5 hover:text-white',
                            )}
                        >
                            <span className="flex items-center gap-2.5">
                                <Icon className="h-4 w-4 shrink-0 text-soft-green" aria-hidden="true" />
                                <span>{item.label}</span>
                            </span>
                            {item.phase && (
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-soft-green">
                                    {item.phase}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 p-4 space-y-2">
                <Link
                    href="/"
                    className="flex items-center justify-between rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-ivory/90 hover:bg-white/5"
                >
                    <span>{t.admin.viewPublicSite}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-soft-green" />
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-ivory/80 hover:bg-white/5 hover:text-white cursor-pointer"
                >
                    <LogOut className="h-3.5 w-3.5 text-terracotta" />
                    <span>{t.admin.signOut} ({auth.user?.name})</span>
                </button>
            </div>
        </div>
    );

    return (
        <MotionConfig reducedMotion="user">
            <div className="flex min-h-screen bg-ivory text-dark-green">
                {/* Desktop Sidebar */}
                <aside className="hidden w-64 shrink-0 lg:block">
                    <div className="sticky top-0 h-screen">
                        <SidebarContent />
                    </div>
                </aside>

                {/* Mobile Sidebar Overlay */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div className="w-64 shrink-0">
                            <SidebarContent />
                        </div>
                        <div
                            className="flex-1 bg-dark-green-900/50"
                            onClick={() => setSidebarOpen(false)}
                        />
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-grey-border bg-white px-4 py-3.5 sm:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-grey-border text-dark-green lg:hidden"
                                aria-label="Buka sidebar"
                            >
                                <Menu className="h-4 w-4" />
                            </button>
                            <h1 className="truncate text-base font-bold tracking-tight text-dark-green sm:text-lg">{title}</h1>
                        </div>
                        <div className="flex items-center gap-3">
                            <LanguageSwitcher variant="light" />
                            <div className="hidden text-xs text-grey sm:block">
                                {t.admin.signedInAs}{' '}
                                <span className="font-semibold text-dark-green">{auth.user?.name}</span>
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 p-4 sm:p-6 lg:p-8">
                        {(flash.success || flash.error) && (
                            <div className="mb-6 space-y-2">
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
