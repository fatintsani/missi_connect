import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { stripHtmlToText } from '@/components/ui/RichTextContent';
import { cn } from '@/lib/utils';

interface ShowcaseCardProps {
    image: string;
    imageAlt: string;
    topPill?: string;
    title: string;
    description?: string | null;
    tags?: string[];
    href?: string;
    onClick?: () => void;
    featured?: boolean;
    surfaceBg?: 'ivory' | 'white';
    extra?: React.ReactNode;
    className?: string;
}

export function ShowcaseCard({
    image,
    imageAlt,
    topPill,
    title,
    description,
    tags = [],
    href,
    onClick,
    featured = false,
    surfaceBg = 'ivory',
    extra,
    className,
}: ShowcaseCardProps) {
    const cutoutBg = surfaceBg === 'white' ? 'bg-white' : 'bg-ivory';

    const inner = (
        <div className={cn('group flex flex-col text-left', className)}>
            {/* Image frame with top-center pill and bottom-right circular cutout */}
            <div className="relative">
                <div className="overflow-hidden rounded-2xl">
                    <img
                        src={image}
                        alt={imageAlt}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/35 via-transparent to-black/20" />
                </div>

                {topPill && (
                    <span className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#173F35]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
                        {topPill}
                    </span>
                )}

                {/* Cutout corner notch + circular arrow button */}
                <div
                    className={cn(
                        'absolute -right-px -bottom-px rounded-tl-[1.75rem] pt-2 pl-2',
                        cutoutBg,
                    )}
                >
                    <span
                        className={cn(
                            'flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 group-hover:scale-105',
                            featured
                                ? 'bg-terracotta text-white'
                                : 'bg-[#173F35] text-white group-hover:bg-terracotta',
                        )}
                    >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                </div>
            </div>

            {/* Editorial typography below image */}
            <div className="mt-4 space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-dark-green transition-colors group-hover:text-terracotta">
                    {title}
                </h3>

                {description && (
                    <p className="line-clamp-3 text-sm leading-relaxed text-grey">
                        {stripHtmlToText(description)}
                    </p>
                )}

                {extra}

                {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                        {tags.map((tag) => (
                            <span
                                key={tag}
                                className="rounded-md border border-grey-border bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-grey"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    if (href) {
        return (
            <Link href={href} className="block focus:outline-none">
                {inner}
            </Link>
        );
    }

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className="block w-full text-left cursor-pointer focus:outline-none">
                {inner}
            </button>
        );
    }

    return inner;
}
