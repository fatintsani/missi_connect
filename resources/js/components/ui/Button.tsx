import React from 'react';
import { Link } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'terracotta' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const variantClasses: Record<ButtonVariant, string> = {
    terracotta:
        'bg-gradient-to-b from-[#FF541F] to-[#E53B09] text-white border border-[#C92E04] hover:from-[#FF6535] hover:to-[#EE4412] focus-visible:ring-[#FF541F]',
    primary:
        'bg-gradient-to-b from-[#1E4F43] to-[#14372E] text-white border border-[#0F2B24] hover:from-[#245D4F] hover:to-[#173F35] focus-visible:ring-dark-green',
    secondary:
        'bg-soft-green-tint text-dark-green border border-soft-green/60 hover:bg-soft-green-light hover:border-soft-green focus-visible:ring-soft-green',
    outline:
        'bg-white text-dark-green border border-grey-border hover:border-dark-green/60 hover:bg-ivory/70 focus-visible:ring-dark-green',
    ghost:
        'bg-transparent text-dark-green border border-transparent hover:bg-dark-green/5 focus-visible:ring-dark-green',
    danger:
        'bg-gradient-to-b from-red-600 to-red-700 text-white border border-red-800 hover:from-red-500 hover:to-red-700 focus-visible:ring-red-600',
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'h-9 px-4 text-xs font-semibold gap-1.5 rounded-[10px]',
    md: 'h-10.5 px-5 text-sm font-semibold gap-2 rounded-[12px]',
    lg: 'h-12 px-7 text-sm font-semibold gap-2.5 rounded-[12px]',
};

interface BaseProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    className?: string;
    children: React.ReactNode;
}

type ButtonAsButton = BaseProps &
    React.ButtonHTMLAttributes<HTMLButtonElement> & {
        href?: undefined;
    };

type ButtonAsLink = BaseProps & {
    href: string;
    external?: boolean;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
    const { variant = 'primary', size = 'md', loading = false, className, children, ...rest } = props;

    const classes = cn(
        'inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0 cursor-pointer',
        variantClasses[variant],
        sizeClasses[size],
        className,
    );

    if ('href' in props && props.href !== undefined) {
        const { href, external, ...linkRest } = rest as Omit<ButtonAsLink, keyof BaseProps>;
        if (external) {
            return (
                <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...linkRest}>
                    {children}
                </a>
            );
        }
        return (
            <Link href={href} className={classes} {...linkRest}>
                {children}
            </Link>
        );
    }

    const buttonProps = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
    return (
        <button className={classes} disabled={loading || buttonProps.disabled} {...buttonProps}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {children}
        </button>
    );
}
