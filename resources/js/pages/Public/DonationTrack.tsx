import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Search, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';

export default function DonationTrack() {
    const { locale } = useI18n();
    const isId = locale === 'id';
    const [code, setCode] = useState('');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = code.trim();
        if (!trimmed) return;
        router.visit(`/donations/track/${encodeURIComponent(trimmed)}`);
    };

    return (
        <PublicLayout>
            <Head title={isId ? 'Lacak Status Donasi' : 'Track Donation Status'} />

            <section className="py-12 lg:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                        <div className="space-y-4 lg:col-span-5">
                            <img
                                src="/images/icon/DonasidanWakaf.png"
                                alt=""
                                aria-hidden="true"
                                className="h-14 w-14 object-contain"
                            />
                            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                                {isId ? 'Transparansi Donasi' : 'Donation Transparency'}
                            </p>
                            <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                                {isId ? 'Lacak Status Donasi' : 'Track Donation Status'}
                            </h1>
                            <p className="text-sm leading-relaxed text-grey sm:text-base">
                                {isId
                                    ? 'Masukkan kode donasi Anda (contoh: DON-20261230-XXXXX) untuk melihat riwayat pemeriksaan dan status verifikasi bendahara.'
                                    : 'Enter your donation code (e.g. DON-20261230-XXXXX) to view treasurer review history and verification status.'}
                            </p>
                            <div className="flex items-start gap-3 border-t border-grey-border pt-5 text-xs leading-relaxed text-grey">
                                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-dark-green" />
                                <span>
                                    {isId
                                        ? 'Setiap donasi hanya masuk ke total publik setelah bukti transfer diperiksa dan diverifikasi.'
                                        : 'Every donation is counted toward public campaign totals only after payment proof verification.'}
                                </span>
                            </div>
                        </div>

                        <div className="lg:col-span-7">
                            <form
                                onSubmit={submit}
                                className="space-y-6 rounded-2xl border border-grey-border bg-white p-6 sm:p-8"
                            >
                                <div className="space-y-2">
                                    <label
                                        htmlFor="donation-code-input"
                                        className="block text-sm font-semibold text-dark-green"
                                    >
                                        {isId ? 'Kode Donasi' : 'Donation Code'}
                                    </label>
                                    <div className="relative">
                                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
                                        <input
                                            id="donation-code-input"
                                            type="text"
                                            required
                                            value={code}
                                            onChange={(e) => setCode(e.target.value)}
                                            placeholder="DON-YYYYMMDD-XXXXX"
                                            className="h-12 w-full rounded-xl border border-grey-border bg-white pr-4 pl-10 font-mono text-sm text-dark-green focus:border-dark-green focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col-reverse gap-4 border-t border-grey-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                                    <Link
                                        href="/contribute"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                                    >
                                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                        <span>
                                            {isId ? 'Kembali ke Donasi' : 'Back to Donations'}
                                        </span>
                                    </Link>

                                    <Button type="submit" variant="primary" size="lg" className="sm:min-w-48">
                                        {isId ? 'Cek Status Donasi' : 'Check Status'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
