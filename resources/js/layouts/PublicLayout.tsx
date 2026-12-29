import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { MotionConfig } from 'framer-motion';
import {
    AlertCircle,
    CheckCircle2,
    Globe,
    HeartHandshake,
    Mail,
    MapPin,
    Menu,
    Phone,
    Share2,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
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
    const { auth, flash, site } = props;
    const { t } = useI18n();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const navItems = [
        { label: t.nav.home, href: '/' },
        { label: t.nav.about, href: '/about' },
        { label: t.nav.programs, href: '/programs' },
        { label: t.nav.contribute, href: '/contribute' },
        { label: t.nav.community, href: '/community' },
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

    const isActive = (href: string) => {
        if (href === '/') return url === '/';
        return url === href || url.startsWith(`${href}/`);
    };

    const mosqueName = site.mosque_name || 'Masjid Missi Islam Majalengka';

    return (
        <MotionConfig reducedMotion="user">
            <div className="flex min-h-screen flex-col bg-ivory text-dark-green">
                {/* Fixed / Sticky Navbar */}
                <header
                    className={cn(
                        'z-40 w-full transition-all duration-200',
                        transparentHeader
                            ? scrolled
                                ? 'fixed top-0 left-0 right-0 border-b border-white/10 bg-dark-green/95 backdrop-blur-md'
                                : 'fixed top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent'
                            : 'sticky top-0 border-b border-dark-green-900/20 bg-dark-green text-white',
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

                            <Link
                                href={auth.user ? '/admin' : '/login'}
                                className="hidden text-sm font-medium text-white/85 transition-colors hover:text-white sm:inline-flex"
                            >
                                {auth.user ? t.nav.dashboard : t.nav.signIn}
                            </Link>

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
                                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 bg-black/30 text-white xl:hidden"
                                aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
                                aria-expanded={mobileOpen}
                            >
                                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile / Tablet Drawer */}
                    {mobileOpen && (
                        <div className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-white/10 bg-dark-green px-4 py-4 xl:hidden">
                            <div className="mb-3 flex items-center justify-between">
                                <LanguageSwitcher variant="dark" />
                            </div>
                            <nav className="grid gap-1 sm:grid-cols-2" aria-label={t.nav.mobileNavAria}>
                                {navItems.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'rounded-md px-3.5 py-2 text-sm font-medium transition-colors',
                                            isActive(item.href)
                                                ? 'bg-white/15 font-semibold text-white'
                                                : 'text-white/80 hover:bg-white/10 hover:text-white',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </nav>
                            <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row">
                                <Link
                                    href={auth.user ? '/admin' : '/login'}
                                    className="inline-flex items-center justify-center rounded-md border border-white/25 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                                >
                                    {auth.user ? t.nav.dashboard : t.nav.signIn}
                                </Link>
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
                </header>

                {/* Flash Messages */}
                {(flash.success || flash.error) && (
                    <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                        {flash.success && (
                            <div className="flex items-center gap-2.5 rounded-xl border border-soft-green bg-soft-green-tint px-4 py-3 text-sm font-medium text-dark-green">
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-dark-green" />
                                <span>{flash.success}</span>
                            </div>
                        )}
                        {flash.error && (
                            <div className="flex items-center gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                                <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
                                <span>{flash.error}</span>
                            </div>
                        )}
                    </div>
                )}

                <main className="flex-1">{children}</main>

                {/* Rounded-Top Editorial Footer with Watermark */}
                <footer className="bg-ivory pt-10">
                    <div className="mx-auto max-w-7xl overflow-hidden px-4 text-center sm:px-6 lg:px-8">
                        <p
                            aria-hidden="true"
                            className="pointer-events-none -mb-3 select-none text-[clamp(3.25rem,11vw,8.5rem)] font-bold leading-none tracking-tight text-transparent sm:-mb-5 lg:-mb-7"
                            style={{ WebkitTextStroke: '1px rgba(23, 63, 53, 0.14)' }}
                        >
                            MissiConnect
                        </p>
                    </div>

                    <div className="relative rounded-t-3xl bg-dark-green text-white sm:rounded-t-[2.25rem]">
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
                                        <p className="text-xs text-white/60">
                                            &copy; {new Date().getFullYear()} MissiConnect, {mosqueName}.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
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

                                    <div className="space-y-4">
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
                        </div>
                    </div>
                </footer>
            </div>
        </MotionConfig>
    );
}
