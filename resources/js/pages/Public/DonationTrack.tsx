import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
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

            <section className="py-12 lg:py-20">
                <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={isId ? 'Transparansi Donasi' : 'Donation Transparency'}
                        title={isId ? 'Lacak Status Donasi' : 'Track Donation Status'}
                        subtitle={
                            isId
                                ? 'Masukkan kode donasi Anda (contoh: DON-20261230-XXXXX) untuk melihat status verifikasi.'
                                : 'Enter your donation code (e.g. DON-20261230-XXXXX) to check verification status.'
                        }
                    />

                    <form
                        onSubmit={submit}
                        className="mt-8 rounded-2xl border border-grey-border bg-white p-6 space-y-4"
                    >
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
                            <input
                                type="text"
                                required
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="DON-YYYYMMDD-XXXXX"
                                className="h-12 w-full rounded-xl border border-grey-border bg-white pl-10 pr-4 font-mono text-sm text-dark-green focus:border-dark-green focus:outline-none"
                            />
                        </div>
                        <Button type="submit" variant="primary" className="w-full">
                            {isId ? 'Cek Status Donasi' : 'Check Status'}
                        </Button>
                    </form>
                </div>
            </section>
        </PublicLayout>
    );
}
