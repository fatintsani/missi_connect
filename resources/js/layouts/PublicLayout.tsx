import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { MotionConfig } from 'framer-motion';
import {
    AlertCircle,
    CheckCircle2,
    ChevronDown,
    Globe,
    HeartHandshake,
    Mail,
    MapPin,
    Menu,
    Phone,
    Share2,
    X,
} from 'lucide-react';
import { AccessibilityWidget } from '@/components/ui/AccessibilityWidget';
import { Button } from '@/components/ui/Button';
import { AlertBanner } from '@/components/ui/Feedback';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { DesktopNavigationMenu } from '@/components/ui/NavigationMenu';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

export function PublicLayout({
    children,
    transparentHeader = false,
}: {
    children: React.ReactNode;
    transparentHeader?: boolean;
}) {
    const { url, props } = usePage<SharedProps>();
    const { auth, flash, site, navPrograms = [] } = props;
    const { locale, t } = useI18n();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileGroup, setMobileGroup] = useState<'home' | 'programs' | 'services' | null>(null);
    const [scrolled, setScrolled] = useState(false);
    const [flashDismissed, setFlashDismissed] = useState(false);

    useEffect(() => {
        setFlashDismissed(false);
    }, [flash.success, flash.error]);

    useEffect(() => {
        if (!mobileOpen) return;
        document.body.style.overflow = 'hidden';
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [mobileOpen]);

    const adminRoles = ['super-admin', 'cms-admin'];
    const isAdminUser = Boolean(
        auth.user?.roles?.some((role) => adminRoles.includes(role)),
    );

    const isActive = (href: string) => {
        if (href === '/') return url === '/';
        return url === href || url.startsWith(`${href}/`);
    };

    const mobileDropdownGroups = [
        {
            key: 'home' as const,
            label: t.nav.home,
            active: isActive('/') || isActive('/about'),
            items: [
                { label: t.nav.home, href: '/' },
                { label: t.nav.about, href: '/about' },
                { label: t.nav.contactLocation, href: '/contact' },
            ],
        },
        {
            key: 'programs' as const,
            label: t.nav.programs,
            active: isActive('/programs'),
            items: [
                ...(navPrograms.length > 0
                    ? navPrograms.slice(0, 5).map((program) => ({
                          label: program.title,
                          href: `/programs/${program.slug}`,
                      }))
                    : [
                          { label: t.nav.catWorship, href: '/programs?category=Worship+and+Islamic+Activities' },
                          { label: t.nav.catEducation, href: '/programs?category=Education' },
                          { label: t.nav.catSocial, href: '/programs?category=Social+and+Humanity' },
                          { label: t.nav.catYouth, href: '/programs?category=Youth+and+Community' },
                          { label: t.nav.catEmpowerment, href: '/programs?category=Empowerment' },
                      ]),
                { label: t.nav.allPrograms, href: '/programs' },
            ],
        },
        {
            key: 'services' as const,
            label: t.nav.services,
            active: isActive('/community') || isActive('/tpq'),
            items: [
                { label: t.nav.svcCommunity, href: '/community' },
                { label: t.nav.svcTpq, href: '/tpq' },
                { label: t.nav.svcGallery, href: '/gallery' },
                { label: t.nav.svcContact, href: '/contact' },
            ],
        },
    ];

    const mobileDirectLinks = [
        { label: t.nav.contribute, href: '/contribute' },
        { label: t.nav.tpq, href: '/tpq' },
        { label: t.nav.gallery, href: '/gallery' },
        { label: t.nav.contact, href: '/contact' },
    ];

    useEffect(() => {
        if (!transparentHeader) return;
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [transparentHeader]);

    const mosqueName = site.mosque_name || 'Masjid Missi Islam Majalengka';

    return (
        <MotionConfig reducedMotion="user">
            <div className="missi-ambient-canvas flex min-h-screen flex-col text-dark-green">
                {/* Fixed / Sticky Navbar */}
                <header
                    className={cn(
                        'z-40 w-full transition-all duration-200',
                        transparentHeader
                            ? scrolled
                                ? 'fixed top-0 left-0 right-0 border-b border-white/10 bg-[#173F35]/90 backdrop-blur-md'
                                : 'fixed top-0 left-0 right-0 bg-gradient-to-b from-black/65 to-transparent'
                            : 'sticky top-0 border-b border-white/10 bg-[#173F35]/95 text-white backdrop-blur-md',
                    )}
                >
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                        <Link href="/" className="flex items-center gap-2.5 shrink-0">
                            <img
                                src="/images/logo/logo_main_white.png"
                                alt={mosqueName}
                                className="h-9 w-9 object-contain"
                            />
                            <span className="text-lg font-bold tracking-tight text-white">
                                MissiConnect
                            </span>
                        </Link>

                        <DesktopNavigationMenu currentUrl={url} />

                        <div className="flex items-center gap-3 sm:gap-4">
                            <LanguageSwitcher variant="dark" className="hidden sm:inline-flex" />

                            {auth.user ? (
                                isAdminUser ? (
                                    <Link
                                        href="/admin"
                                        className="hidden text-sm font-medium text-white/85 transition-colors hover:text-white sm:inline-flex"
                                    >
                                        {t.nav.dashboard}
                                    </Link>
                                ) : (
                                    <div className="hidden items-center gap-3 sm:inline-flex">
                                        <Link
                                            href="/profile"
                                            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/85 transition-colors hover:text-white"
                                        >
                                            {auth.user.avatar && (
                                                <img
                                                    src={auth.user.avatar}
                                                    alt={auth.user.name}
                                                    referrerPolicy="no-referrer"
                                                    className="h-6 w-6 rounded-full object-cover"
                                                />
                                            )}
                                            <span>{locale === 'id' ? 'Profil' : 'Profile'}</span>
                                        </Link>
                                        <Link
                                            href="/logout"
                                            method="post"
                                            as="button"
                                            className="cursor-pointer text-sm font-medium text-white/85 transition-colors hover:text-white"
                                        >
                                            {t.admin.signOut}
                                        </Link>
                                    </div>
                                )
                            ) : (
                                <Link
                                    href="/login"
                                    className="hidden text-sm font-medium text-white/85 transition-colors hover:text-white sm:inline-flex"
                                >
                                    {t.nav.signIn}
                                </Link>
                            )}

                            <Button
                                href="/contribute"
                                variant="terracotta"
                                size="sm"
                                className="hidden sm:inline-flex"
                            >
                                {t.nav.supportMissi}
                            </Button>

                            <button
                                type="button"
                                onClick={() => setMobileOpen((prev) => !prev)}
                                className="inline-flex cursor-pointer items-center justify-center p-2 text-white transition-colors hover:text-white/80 xl:hidden"
                                aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
                                aria-expanded={mobileOpen}
                            >
                                {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                            </button>
                        </div>
                    </div>
                </header>

                {/* Full-Screen Mobile / Tablet Navigation Overlay */}
                {mobileOpen && (
                    <div className="fixed inset-0 z-[70] flex flex-col bg-[#173F35] text-white xl:hidden">
                        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4 sm:px-6">
                            <Link
                                href="/"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2.5"
                            >
                                <img
                                    src="/images/logo/logo_main_white.png"
                                    alt={mosqueName}
                                    className="h-9 w-9 object-contain"
                                />
                                <span className="text-lg font-bold tracking-tight text-white">
                                    MissiConnect
                                </span>
                            </Link>

                            <div className="flex items-center gap-3">
                                <LanguageSwitcher variant="dark" />
                                <button
                                    type="button"
                                    onClick={() => setMobileOpen(false)}
                                    className="inline-flex cursor-pointer items-center justify-center p-2 text-white transition-colors hover:text-white/80"
                                    aria-label={t.nav.closeMenu}
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>
                        </div>

                        <nav
                            className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
                            aria-label={t.nav.mobileNavAria}
                        >
                            <div className="space-y-1">
                                {mobileDropdownGroups.map((group) => {
                                    const expanded = mobileGroup === group.key;
                                    return (
                                        <div key={group.key} className="border-b border-white/10 pb-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setMobileGroup(expanded ? null : group.key)
                                                }
                                                aria-expanded={expanded}
                                                className={cn(
                                                    'flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-3 text-left text-base font-semibold transition-colors',
                                                    group.active || expanded
                                                        ? 'text-white'
                                                        : 'text-white/85 hover:bg-white/8 hover:text-white',
                                                )}
                                            >
                                                <span>{group.label}</span>
                                                <ChevronDown
                                                    className={cn(
                                                        'h-4 w-4 text-white/75 transition-transform duration-200',
                                                        expanded && 'rotate-180',
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </button>

                                            {expanded && (
                                                <div className="mb-2 ml-3 space-y-1 border-l border-white/15 pl-3">
                                                    {group.items.map((sub) => (
                                                        <Link
                                                            key={sub.href}
                                                            href={sub.href}
                                                            onClick={() => setMobileOpen(false)}
                                                            className={cn(
                                                                'block rounded-md px-3 py-2 text-sm transition-colors',
                                                                isActive(sub.href)
                                                                    ? 'bg-white/12 font-semibold text-white'
                                                                    : 'text-white/75 hover:bg-white/8 hover:text-white',
                                                            )}
                                                        >
                                                            {sub.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                {mobileDirectLinks.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'block rounded-lg px-3 py-3 text-base font-semibold transition-colors',
                                            isActive(item.href)
                                                ? 'bg-white/12 text-white'
                                                : 'text-white/85 hover:bg-white/8 hover:text-white',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        </nav>

                        <div className="flex flex-col gap-2.5 border-t border-white/10 px-4 py-4 sm:flex-row sm:px-6">
                            {auth.user ? (
                                isAdminUser ? (
                                    <Link
                                        href="/admin"
                                        onClick={() => setMobileOpen(false)}
                                        className="inline-flex items-center justify-center rounded-[12px] border border-white/25 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:flex-1"
                                    >
                                        {t.nav.dashboard}
                                    </Link>
                                ) : (
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        onClick={() => setMobileOpen(false)}
                                        className="inline-flex cursor-pointer items-center justify-center rounded-[12px] border border-white/25 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:flex-1"
                                    >
                                        {t.admin.signOut}
                                    </Link>
                                )
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setMobileOpen(false)}
                                    className="inline-flex items-center justify-center rounded-[12px] border border-white/25 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:flex-1"
                                >
                                    {t.nav.signIn}
                                </Link>
                            )}
                            <Button
                                href="/contribute"
                                variant="terracotta"
                                size="md"
                                className="w-full sm:flex-1"
                            >
                                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                                <span>{t.nav.supportMissi}</span>
                            </Button>
                        </div>
                    </div>
                )}

                {/* Flash Messages */}
                {!flashDismissed && (flash.success || flash.error) && (
                    <div
                        className={cn(
                            'w-full px-4 sm:px-6 lg:px-8',
                            transparentHeader
                                ? 'pointer-events-none fixed top-20 right-4 z-[85] max-w-sm px-0 sm:px-0 lg:px-0'
                                : 'mx-auto mt-4 max-w-7xl',
                        )}
                    >
                        <div className="space-y-2">
                            {flash.success && (
                                <AlertBanner
                                    type="success"
                                    title={locale === 'id' ? 'Berhasil' : 'Success'}
                                    message={flash.success}
                                    onClose={() => setFlashDismissed(true)}
                                    className="pointer-events-auto"
                                />
                            )}
                            {flash.error && (
                                <AlertBanner
                                    type="error"
                                    title={locale === 'id' ? 'Terjadi Kesalahan' : 'Error'}
                                    message={flash.error}
                                    onClose={() => setFlashDismissed(true)}
                                    className="pointer-events-auto"
                                />
                            )}
                        </div>
                    </div>
                )}

                <main
                    className={cn(
                        'flex-1',
                        !transparentHeader &&
                            (!flashDismissed && (flash.success || flash.error)
                                ? 'pt-3 sm:pt-4'
                                : 'pt-8 sm:pt-10 lg:pt-12'),
                    )}
                >
                    {children}
                </main>

                {/* Rounded-Top Editorial Footer with Watermark */}
                <footer className="pt-10">
                    <div className="mx-auto max-w-7xl overflow-hidden px-4 text-center sm:px-6 lg:px-8">
                        <p
                            aria-hidden="true"
                            className="pointer-events-none -mb-2 select-none text-[clamp(2.2rem,11.5vw,8.5rem)] font-bold leading-none tracking-tight text-transparent sm:-mb-5 lg:-mb-7 footer-watermark"
                        >
                            MissiConnect
                        </p>
                    </div>

                    <div className="relative rounded-t-3xl bg-gradient-to-b from-[#173F35] to-[#0F2B24] text-white sm:rounded-t-[2.25rem]">
                        <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 lg:px-10 lg:py-16">
                            <div className="grid gap-12 lg:grid-cols-12">
                                <div className="flex flex-col justify-between gap-10 lg:col-span-5">
                                    <div className="space-y-4">
                                        <Link href="/" className="inline-flex items-center gap-2.5">
                                            <img
                                                src="/images/logo/logo_main_white.png"
                                                alt={mosqueName}
                                                className="h-9 w-9 object-contain"
                                            />
                                            <span className="text-base font-bold tracking-tight text-white">
                                                MissiConnect
                                            </span>
                                        </Link>
                                        <p className="max-w-xs text-lg font-medium leading-snug text-white">
                                            {t.footer.taglineLine1}
                                            <br />
                                            {t.footer.taglineLine2}
                                        </p>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 text-white/75">
                                            <a
                                                href={site.maps_url || 'https://maps.app.goo.gl/SBvcVkSGyPN2ebGJA'}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={t.footer.googleMaps}
                                                className="transition-colors hover:text-white"
                                            >
                                                <MapPin className="h-4 w-4" />
                                            </a>
                                            <a
                                                href={site.instagram || 'https://instagram.com'}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={t.footer.instagram}
                                                className="transition-colors hover:text-white"
                                            >
                                                <Share2 className="h-4 w-4" />
                                            </a>
                                            <a
                                                href={`mailto:${site.email || 'salam@missiconnect.id'}`}
                                                aria-label="Email"
                                                className="transition-colors hover:text-white"
                                            >
                                                <Mail className="h-4 w-4" />
                                            </a>
                                            <a
                                                href={`https://wa.me/${site.whatsapp || '6281234567890'}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={t.footer.whatsapp}
                                                className="transition-colors hover:text-white"
                                            >
                                                <Phone className="h-4 w-4" />
                                            </a>
                                            <Link
                                                href="/about"
                                                aria-label={t.nav.about}
                                                className="transition-colors hover:text-white"
                                            >
                                                <Globe className="h-4 w-4" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold text-white">{t.footer.ecosystemCol}</h3>
                                        <ul className="space-y-3 text-sm text-white/70">
                                            <li>
                                                <Link href="/" className="transition-colors hover:text-white">
                                                    {t.nav.home}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/about" className="transition-colors hover:text-white">
                                                    {t.nav.about}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/programs" className="transition-colors hover:text-white">
                                                    {t.nav.programs}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/tpq" className="transition-colors hover:text-white">
                                                    {t.nav.tpq}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/gallery" className="transition-colors hover:text-white">
                                                    {t.nav.gallery}
                                                </Link>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold text-white">{t.footer.servicesCol}</h3>
                                        <ul className="space-y-3 text-sm text-white/70">
                                            <li>
                                                <Link href="/contribute" className="transition-colors hover:text-white">
                                                    {t.nav.contribute}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/community" className="transition-colors hover:text-white">
                                                    {t.nav.community}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href="/contact" className="transition-colors hover:text-white">
                                                    {t.nav.contact}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    href={auth.user ? '/admin' : '/login'}
                                                    className="transition-colors hover:text-white"
                                                >
                                                    {auth.user ? t.footer.adminDashboard : t.footer.adminPortal}
                                                </Link>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="col-span-2 space-y-4 sm:col-span-1">
                                        <h3 className="text-sm font-semibold text-white">{t.footer.locationCol}</h3>
                                        <ul className="space-y-3 text-sm text-white/70">
                                            <li>
                                                <a
                                                    href={site.maps_url || 'https://maps.app.goo.gl/SBvcVkSGyPN2ebGJA'}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="transition-colors hover:text-white"
                                                >
                                                    {t.footer.googleMaps}
                                                </a>
                                            </li>
                                            <li>
                                                <a
                                                    href={site.instagram || 'https://instagram.com'}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="transition-colors hover:text-white"
                                                >
                                                    {t.footer.instagram}
                                                </a>
                                            </li>
                                            <li>
                                                <a
                                                    href={`https://wa.me/${site.whatsapp || '6281234567890'}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="transition-colors hover:text-white"
                                                >
                                                    {t.footer.whatsapp}
                                                </a>
                                            </li>
                                            <li className="pt-1 text-xs leading-relaxed text-white/55">
                                                {site.address || '583M+PJ9, Garawastu, Kec. Sindang, Kabupaten Majalengka, Jawa Barat 45471'}
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-10 flex flex-col items-center justify-between gap-2 text-center text-xs text-white/60 sm:flex-row sm:text-left">
                                <p>
                                    &copy; {new Date().getFullYear()} MissiConnect · {mosqueName}.
                                </p>
                                <p>
                                    {t.footer.rights}
                                </p>
                            </div>
                        </div>
                    </div>
                </footer>
                <AccessibilityWidget />
            </div>
        </MotionConfig>
    );
}
