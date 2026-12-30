import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '@/i18n';

interface ErrorPageProps {
    status: number;
}

export default function Error({ status }: ErrorPageProps) {
    const { locale } = useI18n();

    const copy: Record<
        number,
        {
            image: string;
            title: { id: string; en: string };
            desc: { id: string; en: string };
        }
    > = {
        400: {
            image: '/images/error/permintaantidakvalid.png',
            title: {
                id: 'Permintaan Tidak Valid',
                en: 'Bad Request',
            },
            desc: {
                id: 'Permintaan yang dikirim tidak dapat dipahami oleh sistem. Silakan periksa kembali tautan atau data yang Anda masukkan.',
                en: 'The request could not be understood by the server. Please check your input or link and try again.',
            },
        },
        401: {
            image: '/images/error/masukuntukmelanjutkan.png',
            title: {
                id: 'Masuk untuk Melanjutkan',
                en: 'Authentication Required',
            },
            desc: {
                id: 'Anda perlu masuk ke akun MissiConnect terlebih dahulu untuk mengakses halaman ini.',
                en: 'You need to sign in to your MissiConnect account to access this page.',
            },
        },
        402: {
            image: '/images/error/pembayarandiperlukan.png',
            title: {
                id: 'Pembayaran Diperlukan',
                en: 'Payment Required',
            },
            desc: {
                id: 'Layanan atau transaksi ini memerlukan penyelesaian pembayaran terlebih dahulu.',
                en: 'This service or transaction requires payment completion before proceeding.',
            },
        },
        403: {
            image: '/images/error/aksesditolak.png',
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
            image: '/images/icon/halamantidakditemukan.png',
            title: {
                id: 'Ups! Halaman tidak ditemukan',
                en: 'Oops! Page not found',
            },
            desc: {
                id: 'Halaman yang Anda cari mungkin telah dihapus, namanya diubah, atau sedang tidak tersedia untuk sementara.',
                en: 'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.',
            },
        },
        408: {
            image: '/images/error/terlalulamamerespon.png',
            title: {
                id: 'Waktu Permintaan Habis',
                en: 'Request Timeout',
            },
            desc: {
                id: 'Server terlalu lama merespons permintaan Anda. Silakan periksa koneksi internet dan coba lagi.',
                en: 'The server took too long to respond. Please check your connection and try again.',
            },
        },
        419: {
            image: '/images/error/sesiberakhir.png',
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
            image: '/images/error/terlalubanyakpercobaan.png',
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
            image: '/images/error/terjadikesalahanserver.png',
            title: {
                id: 'Terjadi Gangguan Server',
                en: 'Server Error',
            },
            desc: {
                id: 'Terjadi kesalahan pada sistem kami saat memproses permintaan Anda. Tim kami sedang menanganinya.',
                en: 'Something went wrong on our end while processing your request. Please try again shortly.',
            },
        },
        502: {
            image: '/images/icon/gangguankoneksiserver.png',
            title: {
                id: 'Gangguan Koneksi Server',
                en: 'Bad Gateway',
            },
            desc: {
                id: 'Koneksi antar server sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.',
                en: 'There is a temporary connection issue with our upstream server. Please try again shortly.',
            },
        },
        503: {
            image: '/images/error/pemeliharaanserver.png',
            title: {
                id: 'Sedang Dalam Pemeliharaan',
                en: 'Service Unavailable',
            },
            desc: {
                id: 'Layanan MissiConnect sedang menjalani pemeliharaan singkat. Silakan kembali beberapa saat lagi.',
                en: 'MissiConnect is undergoing brief maintenance. Please check back soon.',
            },
        },
        504: {
            image: '/images/error/terlalulamamerespon.png',
            title: {
                id: 'Server Terlalu Lama Merespons',
                en: 'Gateway Timeout',
            },
            desc: {
                id: 'Server membutuhkan waktu lebih lama dari biasanya untuk merespons. Silakan coba muat ulang halaman.',
                en: 'The server took longer than expected to respond. Please try refreshing the page.',
            },
        },
    };

    const meta = copy[status] ?? {
        image: '/images/error/gagal.png',
        title: {
            id: 'Terjadi Kesalahan',
            en: 'Something went wrong',
        },
        desc: {
            id: 'Permintaan Anda tidak dapat diproses saat ini. Silakan kembali ke beranda.',
            en: 'Your request could not be processed right now. Please return to the homepage.',
        },
    };

    const titleText = meta.title[locale];
    const descText = meta.desc[locale];
    const backLabel = locale === 'id' ? 'Kembali ke Beranda' : 'Back to Home';

    return (
        <div className="missi-ambient-canvas flex min-h-dvh items-center justify-center px-4 py-12 text-dark-green">
            <Head title={`${status} · ${titleText}`} />

            <div className="mx-auto flex max-w-md flex-col items-center text-center">
                <img
                    src={meta.image}
                    alt={titleText}
                    className="h-40 w-40 object-contain drop-shadow-sm sm:h-48 sm:w-48"
                />

                <h1 className="mt-4 text-4xl font-bold tracking-tight text-dark-green sm:text-5xl">
                    {status}
                </h1>

                <p className="mt-2.5 text-base font-semibold text-dark-green/90 sm:text-lg">
                    {titleText}
                </p>

                <p className="mt-2.5 text-sm leading-relaxed text-grey">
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
