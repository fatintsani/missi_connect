import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Clock, Frown, ServerCrash, ShieldAlert, Wrench } from 'lucide-react';
import { useI18n } from '@/i18n';

interface ErrorPageProps {
    status: number;
}

export default function Error({ status }: ErrorPageProps) {
    const { locale } = useI18n();

    const copy: Record<
        number,
        {
            icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
            title: { id: string; en: string };
            desc: { id: string; en: string };
        }
    > = {
        403: {
            icon: ShieldAlert,
            title: {
                id: 'Akses Ditolak',
                en: 'Access Forbidden',
            },
            desc: {
                id: 'Anda tidak memiliki izin untuk membuka halaman ini. Silakan kembali ke beranda atau masuk dengan akun yang sesuai.',
                en: 'You do not have permission to view this page. Please return home or sign in with an authorized account.',
            },
        },
        404: {
            icon: Frown,
            title: {
                id: 'Ups! Halaman tidak ditemukan',
                en: 'Oops! Page not found',
            },
            desc: {
                id: 'Halaman yang Anda cari mungkin telah dihapus, namanya diubah, atau sedang tidak tersedia untuk sementara.',
                en: 'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.',
            },
        },
        419: {
            icon: Clock,
            title: {
                id: 'Sesi Telah Kedaluwarsa',
                en: 'Page Expired',
            },
            desc: {
                id: 'Sesi formulir Anda telah berakhir karena terlalu lama tidak aktif. Silakan muat ulang halaman dan coba lagi.',
                en: 'Your session expired due to inactivity. Please refresh the page and try again.',
            },
        },
        429: {
            icon: Clock,
            title: {
                id: 'Terlalu Banyak Permintaan',
                en: 'Too Many Requests',
            },
            desc: {
                id: 'Anda mengirim terlalu banyak permintaan dalam waktu singkat. Tunggu beberapa saat sebelum mencoba kembali.',
                en: 'You have made too many requests in a short period. Please wait a moment before trying again.',
            },
        },
        500: {
            icon: ServerCrash,
            title: {
                id: 'Terjadi Gangguan Server',
                en: 'Server Error',
            },
            desc: {
                id: 'Terjadi kesalahan pada sistem kami saat memproses permintaan Anda. Tim kami sedang menanganinya.',
                en: 'Something went wrong on our end while processing your request. Please try again shortly.',
            },
        },
        503: {
            icon: Wrench,
            title: {
                id: 'Sedang Dalam Pemeliharaan',
                en: 'Service Unavailable',
            },
            desc: {
                id: 'Layanan MissiConnect sedang menjalani pemeliharaan singkat. Silakan kembali beberapa saat lagi.',
                en: 'MissiConnect is undergoing brief maintenance. Please check back soon.',
            },
        },
    };

    const meta = copy[status] ?? {
        icon: Frown,
        title: {
            id: 'Terjadi Kesalahan',
            en: 'Something went wrong',
        },
        desc: {
            id: 'Permintaan Anda tidak dapat diproses saat ini. Silakan kembali ke beranda.',
            en: 'Your request could not be processed right now. Please return to the homepage.',
        },
    };

    const Icon = meta.icon;
    const titleText = meta.title[locale];
    const descText = meta.desc[locale];
    const backLabel = locale === 'id' ? 'Kembali ke Beranda' : 'Back to Home';

    return (
        <div className="missi-ambient-canvas flex min-h-dvh items-center justify-center px-4 py-12 text-dark-green">
            <Head title={`${status} · ${titleText}`} />

            <div className="mx-auto flex max-w-md flex-col items-center text-center">
                <Icon className="h-14 w-14 text-grey" strokeWidth={1.75} aria-hidden="true" />

                <h1 className="mt-5 text-4xl font-bold tracking-tight text-dark-green sm:text-5xl">
                    {status}
                </h1>

                <p className="mt-3 text-base font-medium text-grey sm:text-lg">
                    {titleText}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-grey/90">
                    {descText}
                </p>

                <Link
                    href="/"
                    className="mt-7 inline-flex items-center gap-2 rounded-[10px] bg-[#173F35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#215447]"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{backLabel}</span>
                </Link>
            </div>
        </div>
    );
}
