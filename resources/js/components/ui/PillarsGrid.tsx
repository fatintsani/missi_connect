import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '@/i18n';

const pillarImages = [
    '/images/icon/MissiWorship.png',
    '/images/icon/MissiLearn.png',
    '/images/icon/MissiCare.png',
    '/images/icon/MissiCommunity.png',
    '/images/icon/MissiGrow.png',
];

export function PillarsGrid() {
    const { locale, t } = useI18n();
    const pillars = t.home.pillars;

    const pillarThemes = [
        {
            bg: 'bg-[#173F35]',
            title: 'text-white',
            desc: 'text-white/80',
            badgeBg: 'bg-white/15 text-white',
            dot: 'bg-[#A8C5AE]',
            iconColor: 'text-white',
            tag: locale === 'id' ? 'Ibadah Harian' : 'Daily Worship',
            href: '/programs?category=Worship+and+Islamic+Activities',
        },
        {
            bg: 'bg-[#A8C5AE]',
            title: 'text-[#173F35]',
            desc: 'text-[#173F35]/85',
            badgeBg: 'bg-white/80 text-[#173F35]',
            dot: 'bg-[#173F35]',
            iconColor: 'text-[#173F35]',
            tag: locale === 'id' ? 'Pendidikan' : 'Education',
            href: '/tpq',
        },
        {
            bg: 'bg-[#C96F4A]',
            title: 'text-white',
            desc: 'text-white/85',
            badgeBg: 'bg-white/18 text-white',
            dot: 'bg-white',
            iconColor: 'text-white',
            tag: locale === 'id' ? 'Sosial' : 'Social Care',
            href: '/contribute',
        },
        {
            bg: 'bg-[#215447]',
            title: 'text-white',
            desc: 'text-white/80',
            badgeBg: 'bg-white/15 text-white',
            dot: 'bg-[#A8C5AE]',
            iconColor: 'text-white',
            tag: locale === 'id' ? 'Komunitas' : 'Community',
            href: '/community',
        },
        {
            bg: 'bg-[#EAE3D3] border border-[#CFC5AE]',
            title: 'text-[#173F35]',
            desc: 'text-[#173F35]/80',
            badgeBg: 'bg-white/85 text-[#173F35]',
            dot: 'bg-[#C96F4A]',
            iconColor: 'text-[#173F35]',
            tag: locale === 'id' ? 'Pemberdayaan' : 'Empowerment',
            href: '/programs?category=Empowerment',
        },
    ];

    return (
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar, index) => {
                const pillarImage = pillarImages[index % pillarImages.length];
                const theme = pillarThemes[index % pillarThemes.length];
                return (
                    <Link
                        key={pillar.name}
                        href={theme.href}
                        className={`group relative flex min-h-[235px] flex-col justify-between overflow-hidden rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5 ${theme.bg} ${
                            index === 4 ? 'sm:col-span-2 lg:col-span-4' : ''
                        }`}
                    >
                        <div className="relative z-10 max-w-[78%] space-y-3">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${theme.badgeBg}`}
                            >
                                <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                                <span>{theme.tag}</span>
                            </span>
                            <h3 className={`text-xl font-bold tracking-tight sm:text-2xl ${theme.title}`}>
                                {pillar.name}
                            </h3>
                            <p className={`text-sm leading-relaxed ${theme.desc}`}>{pillar.desc}</p>
                        </div>

                        <div
                            className={`relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${theme.title}`}
                        >
                            <span>{t.home.explorePillars}</span>
                            <ArrowRight
                                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                                aria-hidden="true"
                            />
                        </div>

                        <img
                            src={pillarImage}
                            alt={pillar.name}
                            loading="lazy"
                            className="pointer-events-none absolute -right-2 -bottom-2 h-24 w-24 object-contain opacity-95 drop-shadow-md transition-transform duration-300 group-hover:scale-110 sm:h-28 sm:w-28"
                        />
                    </Link>
                );
            })}
        </div>
    );
}
