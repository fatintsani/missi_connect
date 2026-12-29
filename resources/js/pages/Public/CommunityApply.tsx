import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Handshake, HeartHandshake, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { SharedProps } from '@/types';

interface CommunityApplyProps {
    mode: 'community' | 'volunteer' | 'collaborate';
    divisions: string[];
}

export default function CommunityApply({ mode: initialMode, divisions }: CommunityApplyProps) {
    const { locale } = useI18n();
    const { flash } = usePage<SharedProps>().props;
    const isId = locale === 'id';
    const [mode, setMode] = useState<'community' | 'volunteer' | 'collaborate'>(initialMode);

    const form = useForm({
        mode: initialMode,
        full_name: '',
        email: '',
        phone: '',
        age: '',
        occupation: '',
        preferred_division: divisions[0] || 'Media & Dokumentasi',
        experience: '',
        availability: '',
        motivation: '',
        organization_name: '',
        contact_name: '',
        collaboration_type: 'Bakti Sosial & Kemanusiaan',
        proposal_summary: '',
        preferred_date: '',
    });

    const switchMode = (nextMode: 'community' | 'volunteer' | 'collaborate') => {
        setMode(nextMode);
        form.setData('mode', nextMode);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/community/apply', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <PublicLayout>
            <Head title={isId ? 'Gabung Komunitas & Relawan' : 'Join Community & Volunteer'} />

            <section className="py-8 lg:py-12">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <Link
                            href="/community"
                            className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>{isId ? 'Kembali ke Komunitas' : 'Back to Community'}</span>
                        </Link>
                    </div>

                    <SectionHeader
                        eyebrow="Missi Community"
                        title={
                            isId
                                ? 'Bergabung & Berkolaborasi Bersama Kami'
                                : 'Join & Collaborate With Us'
                        }
                        subtitle={
                            isId
                                ? 'Pilih jalur keterlibatan Anda: anggota komunitas, relawan aktif divisi, atau mitra kolaborasi program.'
                                : 'Choose how you want to participate: community member, active volunteer, or program partner.'
                        }
                    />

                    {/* Mode Selector */}
                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <button
                            type="button"
                            onClick={() => switchMode('community')}
                            className={`flex items-center gap-2.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                                mode === 'community'
                                    ? 'border-dark-green bg-dark-green text-white'
                                    : 'border-grey-border bg-white text-dark-green hover:bg-ivory'
                            }`}
                        >
                            <Users className="h-4 w-4 shrink-0" />
                            <span className="text-xs font-bold">
                                {isId ? 'Anggota Komunitas' : 'Join Community'}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => switchMode('volunteer')}
                            className={`flex items-center gap-2.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                                mode === 'volunteer'
                                    ? 'border-dark-green bg-dark-green text-white'
                                    : 'border-grey-border bg-white text-dark-green hover:bg-ivory'
                            }`}
                        >
                            <HeartHandshake className="h-4 w-4 shrink-0" />
                            <span className="text-xs font-bold">
                                {isId ? 'Daftar Relawan' : 'Volunteer'}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => switchMode('collaborate')}
                            className={`flex items-center gap-2.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                                mode === 'collaborate'
                                    ? 'border-dark-green bg-dark-green text-white'
                                    : 'border-grey-border bg-white text-dark-green hover:bg-ivory'
                            }`}
                        >
                            <Handshake className="h-4 w-4 shrink-0" />
                            <span className="text-xs font-bold">
                                {isId ? 'Ajukan Kolaborasi' : 'Collaborate'}
                            </span>
                        </button>
                    </div>

                    {flash.success && (
                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-soft-green bg-soft-green/20 p-4 text-sm text-dark-green">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-dark-green" />
                            <p className="font-medium">{flash.success}</p>
                        </div>
                    )}

                    <form
                        onSubmit={submit}
                        className="mt-6 rounded-2xl border border-grey-border bg-white p-6 sm:p-8 space-y-4"
                    >
                        {mode === 'collaborate' ? (
                            <>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input
                                        label={
                                            isId
                                                ? 'Nama Komunitas / Instansi'
                                                : 'Organization / Community'
                                        }
                                        required
                                        value={form.data.organization_name}
                                        onChange={(e) =>
                                            form.setData('organization_name', e.target.value)
                                        }
                                        error={form.errors.organization_name}
                                    />
                                    <Input
                                        label={isId ? 'Nama Narahubung' : 'Contact Person'}
                                        required
                                        value={form.data.contact_name}
                                        onChange={(e) =>
                                            form.setData('contact_name', e.target.value)
                                        }
                                        error={form.errors.contact_name}
                                    />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input
                                        type="email"
                                        label="Email"
                                        required
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                        error={form.errors.email}
                                    />
                                    <Input
                                        type="tel"
                                        label="WhatsApp"
                                        required
                                        value={form.data.phone}
                                        onChange={(e) => form.setData('phone', e.target.value)}
                                        error={form.errors.phone}
                                    />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input
                                        label={
                                            isId ? 'Bentuk Kolaborasi' : 'Collaboration Type'
                                        }
                                        required
                                        value={form.data.collaboration_type}
                                        onChange={(e) =>
                                            form.setData('collaboration_type', e.target.value)
                                        }
                                        error={form.errors.collaboration_type}
                                    />
                                    <Input
                                        type="date"
                                        label={
                                            isId ? 'Perkiraan Tanggal (Opsional)' : 'Preferred Date'
                                        }
                                        value={form.data.preferred_date}
                                        onChange={(e) =>
                                            form.setData('preferred_date', e.target.value)
                                        }
                                    />
                                </div>
                                <Textarea
                                    label={
                                        isId
                                            ? 'Ringkasan Rencana Kolaborasi'
                                            : 'Proposal Summary'
                                    }
                                    required
                                    rows={4}
                                    value={form.data.proposal_summary}
                                    onChange={(e) =>
                                        form.setData('proposal_summary', e.target.value)
                                    }
                                    error={form.errors.proposal_summary}
                                />
                            </>
                        ) : (
                            <>
                                <Input
                                    label={isId ? 'Nama Lengkap' : 'Full Name'}
                                    required
                                    value={form.data.full_name}
                                    onChange={(e) => form.setData('full_name', e.target.value)}
                                    error={form.errors.full_name}
                                />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input
                                        type="email"
                                        label="Email"
                                        required
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                        error={form.errors.email}
                                    />
                                    <Input
                                        type="tel"
                                        label="WhatsApp"
                                        required
                                        value={form.data.phone}
                                        onChange={(e) => form.setData('phone', e.target.value)}
                                        error={form.errors.phone}
                                    />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <Input
                                        type="number"
                                        min={12}
                                        max={99}
                                        label={isId ? 'Usia' : 'Age'}
                                        value={form.data.age}
                                        onChange={(e) => form.setData('age', e.target.value)}
                                    />
                                    <Input
                                        label={
                                            isId
                                                ? 'Pekerjaan / Kampus'
                                                : 'Occupation / School'
                                        }
                                        value={form.data.occupation}
                                        onChange={(e) =>
                                            form.setData('occupation', e.target.value)
                                        }
                                    />
                                    <Select
                                        label={isId ? 'Divisi Pilihan' : 'Preferred Division'}
                                        value={form.data.preferred_division}
                                        onChange={(e) =>
                                            form.setData('preferred_division', e.target.value)
                                        }
                                    >
                                        {divisions.map((div) => (
                                            <option key={div} value={div}>
                                                {div}
                                            </option>
                                        ))}
                                    </Select>
                                </div>
                                <Input
                                    label={isId ? 'Ketersediaan Waktu' : 'Availability'}
                                    placeholder={
                                        isId
                                            ? 'Contoh: Akhir pekan, Jumat sore'
                                            : 'e.g. Weekends, Friday afternoons'
                                    }
                                    value={form.data.availability}
                                    onChange={(e) => form.setData('availability', e.target.value)}
                                />
                                <Textarea
                                    label={
                                        isId
                                            ? 'Pengalaman / Keahlian (Opsional)'
                                            : 'Experience / Skills'
                                    }
                                    rows={2}
                                    value={form.data.experience}
                                    onChange={(e) => form.setData('experience', e.target.value)}
                                />
                                <Textarea
                                    label={isId ? 'Motivasi Bergabung' : 'Motivation'}
                                    rows={3}
                                    value={form.data.motivation}
                                    onChange={(e) => form.setData('motivation', e.target.value)}
                                />
                            </>
                        )}

                        <div className="pt-2">
                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full"
                                loading={form.processing}
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                <span>
                                    {isId ? 'Kirim Pendaftaran' : 'Submit Application'}
                                </span>
                            </Button>
                        </div>
                    </form>
                </div>
            </section>
        </PublicLayout>
    );
}
