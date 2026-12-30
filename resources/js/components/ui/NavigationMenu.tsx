import React, { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

type MenuKey = 'home' | 'programs' | 'services' | null;

export function DesktopNavigationMenu({ currentUrl }: { currentUrl: string }) {
    const { t } = useI18n();
    const { navPrograms = [] } = usePage<SharedProps>().props;
    const [openMenu, setOpenMenu] = useState<MenuKey>(null);
    const closeTimer = useRef<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const cancelClose = () => {
        if (closeTimer.current !== null) {
            window.clearTimeout(closeTimer.current);
            closeTimer.current = null;
        }
    };

    const scheduleClose = () => {
        cancelClose();
        closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140);
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpenMenu(null);
        };
        const onClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpenMenu(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        document.addEventListener('mousedown', onClickOutside);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('mousedown', onClickOutside);
        };
    }, []);

    const isActive = (href: string) => {
        if (href === '/') return currentUrl === '/';
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    };

    const triggerClass = (active: boolean, isOpen: boolean) =>
        cn(
            'inline-flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer select-none',
            isOpen || active ? 'text-white' : 'text-white/75 hover:text-white',
        );

    return (
        <nav
            ref={containerRef}
            className="relative hidden items-center gap-1 xl:flex"
            aria-label={t.nav.mainNavAria}
            onMouseLeave={scheduleClose}
        >
            {/* 1. Home Mega Dropdown */}
            <div
                className="relative"
                onMouseEnter={() => {
                    cancelClose();
                    setOpenMenu('home');
                }}
            >
                <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'home' ? null : 'home')}
                    aria-expanded={openMenu === 'home'}
                    className={triggerClass(isActive('/') || isActive('/about'), openMenu === 'home')}
                >
                    <span>{t.nav.home}</span>
                    <ChevronDown
                        className={cn(
                            'h-3.5 w-3.5 transition-transform duration-200',
                            openMenu === 'home' && 'rotate-180',
                        )}
                        aria-hidden="true"
                    />
                </button>

                {openMenu === 'home' && (
                    <div
                        onMouseEnter={cancelClose}
                        className="absolute top-full left-0 z-50 mt-2.5 w-[540px] rounded-xl border border-white/15 bg-dark-green-900/95 p-4 backdrop-blur-md"
                    >
                        <div className="grid grid-cols-12 gap-4">
                            <Link
                                href="/"
                                onClick={() => setOpenMenu(null)}
                                className="col-span-5 flex flex-col justify-between rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                            >
                                <img
                                    src="/images/logo/logo_main_white.png"
                                    alt="Masjid Missi Islam"
                                    className="h-9 w-9 object-contain"
                                />
                                <div className="mt-8 space-y-1.5">
                                    <p className="text-sm font-bold text-white">MissiConnect</p>
                                    <p className="text-xs leading-relaxed text-white/65">
                                        {t.nav.homeIntro}
                                    </p>
                                </div>
                            </Link>

                            <div className="col-span-7 flex flex-col justify-center gap-1">
                                <Link
                                    href="/"
                                    onClick={() => setOpenMenu(null)}
                                    className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-white/8"
                                >
                                    <img
                                        src="/images/icon/MissiWorship.png"
                                        alt=""
                                        aria-hidden="true"
                                        className="mt-0.5 h-7 w-7 shrink-0 object-contain"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-white">{t.nav.homeMain}</p>
                                        <p className="mt-0.5 text-xs text-white/60">{t.nav.homeMainDesc}</p>
                                    </div>
                                </Link>
                                <Link
                                    href="/about"
                                    onClick={() => setOpenMenu(null)}
                                    className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-white/8"
                                >
                                    <img
                                        src="/images/icon/TentangMasjidMissi.png"
                                        alt=""
                                        aria-hidden="true"
                                        className="mt-0.5 h-7 w-7 shrink-0 object-contain"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-white">{t.nav.about}</p>
                                        <p className="mt-0.5 text-xs text-white/60">{t.nav.aboutDesc}</p>
                                    </div>
                                </Link>
                                <Link
                                    href="/contact"
                                    onClick={() => setOpenMenu(null)}
                                    className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-white/8"
                                >
                                    <img
                                        src="/images/error/KontakdanArahlokasi.png"
                                        alt=""
                                        aria-hidden="true"
                                        className="mt-0.5 h-7 w-7 shrink-0 object-contain"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-white">{t.nav.contactLocation}</p>
                                        <p className="mt-0.5 text-xs text-white/60">{t.nav.contactDesc}</p>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 2. Programs Mega Dropdown */}
            <div
                className="relative"
                onMouseEnter={() => {
                    cancelClose();
                    setOpenMenu('programs');
                }}
            >
                <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'programs' ? null : 'programs')}
                    aria-expanded={openMenu === 'programs'}
                    className={triggerClass(isActive('/programs'), openMenu === 'programs')}
                >
                    <span>{t.nav.programs}</span>
                    <ChevronDown
                        className={cn(
                            'h-3.5 w-3.5 transition-transform duration-200',
                            openMenu === 'programs' && 'rotate-180',
                        )}
                        aria-hidden="true"
                    />
                </button>

                {openMenu === 'programs' && (
                    <div
                        onMouseEnter={cancelClose}
                        className="absolute top-full left-0 z-50 mt-2.5 w-[560px] rounded-xl border border-white/15 bg-dark-green-900/95 p-4 backdrop-blur-md"
                    >
                        <div className="grid grid-cols-2 gap-2">
                            {(navPrograms.length > 0
                                ? navPrograms.slice(0, 5).map((program) => ({
                                      title: program.title,
                                      desc: program.summary || program.category,
                                      href: `/programs/${program.slug}`,
                                  }))
                                : [
                                      {
                                          title: t.nav.catWorship,
                                          desc: t.nav.catWorshipDesc,
                                          href: '/programs?category=Worship+and+Islamic+Activities',
                                      },
                                      {
                                          title: t.nav.catEducation,
                                          desc: t.nav.catEducationDesc,
                                          href: '/programs?category=Education',
                                      },
                                      {
                                          title: t.nav.catSocial,
                                          desc: t.nav.catSocialDesc,
                                          href: '/programs?category=Social+and+Humanity',
                                      },
                                      {
                                          title: t.nav.catYouth,
                                          desc: t.nav.catYouthDesc,
                                          href: '/programs?category=Youth+and+Community',
                                      },
                                      {
                                          title: t.nav.catEmpowerment,
                                          desc: t.nav.catEmpowermentDesc,
                                          href: '/programs?category=Empowerment',
                                      },
                                  ]
                            )
                                .concat([
                                    {
                                        title: t.nav.allPrograms,
                                        desc: t.nav.allProgramsDesc,
                                        href: '/programs',
                                    },
                                ])
                                .map((item) => (
                                    <Link
                                        key={item.href + item.title}
                                        href={item.href}
                                        onClick={() => setOpenMenu(null)}
                                        className="rounded-lg p-3 transition-colors hover:bg-white/8"
                                    >
                                        <p className="line-clamp-1 text-sm font-semibold text-white">
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-white/60">
                                            {item.desc}
                                        </p>
                                    </Link>
                                ))}
                        </div>
                    </div>
                )}
            </div>

            {/* 3. Direct Link: Contribute */}
            <Link
                href="/contribute"
                onMouseEnter={() => setOpenMenu(null)}
                className={triggerClass(isActive('/contribute'), false)}
            >
                <span>{t.nav.contribute}</span>
            </Link>

            {/* 4. Services Dropdown */}
            <div
                className="relative"
                onMouseEnter={() => {
                    cancelClose();
                    setOpenMenu('services');
                }}
            >
                <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'services' ? null : 'services')}
                    aria-expanded={openMenu === 'services'}
                    className={triggerClass(
                        isActive('/community') || isActive('/tpq') || isActive('/gallery'),
                        openMenu === 'services',
                    )}
                >
                    <span>{t.nav.services}</span>
                    <ChevronDown
                        className={cn(
                            'h-3.5 w-3.5 transition-transform duration-200',
                            openMenu === 'services' && 'rotate-180',
                        )}
                        aria-hidden="true"
                    />
                </button>

                {openMenu === 'services' && (
                    <div
                        onMouseEnter={cancelClose}
                        className="absolute top-full left-0 z-50 mt-2.5 w-[280px] rounded-xl border border-white/15 bg-dark-green-900/95 p-2.5 backdrop-blur-md"
                    >
                        <div className="space-y-1">
                            {[
                                { label: t.nav.svcCommunity, href: '/community', image: '/images/icon/KomunitasdanRelawan.png' },
                                { label: t.nav.svcTpq, href: '/tpq', image: '/images/icon/TPQMissiIslam.png' },
                                { label: t.nav.svcGallery, href: '/gallery', image: '/images/icon/GaleriFotodanVideo.png' },
                                { label: t.nav.svcContribute, href: '/contribute', image: '/images/icon/DonasidanWakaf.png' },
                                { label: t.nav.svcAbout, href: '/about', image: '/images/icon/TentangMasjidMissi.png' },
                                { label: t.nav.svcContact, href: '/contact', image: '/images/error/KontakdanArahlokasi.png' },
                            ].map((item) => (
                                <Link
                                    key={item.href + item.label}
                                    href={item.href}
                                    onClick={() => setOpenMenu(null)}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                                >
                                    <img
                                        src={item.image}
                                        alt=""
                                        aria-hidden="true"
                                        className="h-6 w-6 shrink-0 object-contain"
                                    />
                                    <span>{item.label}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* 5. Direct Links */}
            <Link
                href="/tpq"
                onMouseEnter={() => setOpenMenu(null)}
                className={triggerClass(isActive('/tpq'), false)}
            >
                <span>{t.nav.tpq}</span>
            </Link>
            <Link
                href="/gallery"
                onMouseEnter={() => setOpenMenu(null)}
                className={triggerClass(isActive('/gallery'), false)}
            >
                <span>{t.nav.gallery}</span>
            </Link>
            <Link
                href="/contact"
                onMouseEnter={() => setOpenMenu(null)}
                className={triggerClass(isActive('/contact'), false)}
            >
                <span>{t.nav.contact}</span>
            </Link>
        </nav>
    );
}
