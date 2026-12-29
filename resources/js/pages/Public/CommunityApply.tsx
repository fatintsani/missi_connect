import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Handshake, HeartHandshake, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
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

    const modes = [
        {
            key: 'community' as const,
            icon: Users,
            label: isId ? 'Anggota Komunitas' : 'Join Community',
            desc: isId
                ? 'Terlibat dalam lingkaran belajar, kegiatan pemuda, dan agenda warga.'
                : 'Participate in youth circles, study groups, and neighborhood gatherings.',
        },
        {
            key: 'volunteer' as const,
            icon: HeartHandshake,
            label: isId ? 'Daftar Relawan' : 'Volunteer',
            desc: isId
                ? 'Bantu divisi media, acara kajian, sosial Jum\'at Berbagi, atau TPQ.'
                : 'Support media, event hospitality, social care, or TPQ classes.',
        },
        {
            key: 'collaborate' as const,
            icon: Handshake,
            label: isId ? 'Ajukan Kolaborasi' : 'Collaborate',
            desc: isId
                ? 'Sinergi program bersama komunitas, sekolah, kampus, atau lembaga.'
                : 'Co-organize community programs with organizations, schools, or partners.',
        },
    ];

    return (
        <PublicLayout>
            <Head title={isId ? 'Gabung Komunitas & Relawan' : 'Join Community & Volunteer'} />

            <section className="py-10 lg:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                        {/* Left Column: Intro & Mode Switcher */}
                        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
                            <div className="space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                                    Missi Community
                                </p>
                                <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                                    {isId
                                        ? 'Bergabung & Berkolaborasi Bersama Kami'
                                        : 'Join & Collaborate With Us'}
                                </h1>
                                <p className="text-sm leading-relaxed text-grey sm:text-base">
                                    {isId
                                        ? 'Pilih jalur keterlibatan Anda: anggota komunitas, relawan aktif divisi, atau mitra kolaborasi program.'
                                        : 'Choose how you want to participate: community member, active volunteer, or program partner.'}
                                </p>
                            </div>

                            <div className="space-y-2.5 pt-2">
                                {modes.map((item) => {
                                    const Icon = item.icon;
                                    const active = mode === item.key;
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            onClick={() => switchMode(item.key)}
                                            className={`flex w-full cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                                                active
                                                    ? 'border-dark-green bg-dark-green text-white'
                                                    : 'border-grey-border bg-white text-dark-green hover:bg-ivory'
                                            }`}
                                        >
                                            <Icon
                                                className={`mt-0.5 h-5 w-5 shrink-0 ${
                                                    active ? 'text-soft-green' : 'text-terracotta'
                                                }`}
                                            />
                                            <div>
                                                <p className="text-sm font-bold">{item.label}</p>
                                                <p
                                                    className={`mt-0.5 text-xs leading-relaxed ${
                                                        active ? 'text-white/80' : 'text-grey'
                                                    }`}
                                                >
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Right Column: Full-Width Form */}
                        <div className="lg:col-span-8">
                            {flash.success && (
                                <div className="mb-6 flex items-start gap-3 rounded-xl border border-soft-green bg-soft-green/20 p-4 text-sm text-dark-green">
                                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-dark-green" />
                                    <p className="font-medium">{flash.success}</p>
                                </div>
                            )}

                            <form
                                onSubmit={submit}
                                className="space-y-5 rounded-2xl border border-grey-border bg-white p-6 sm:p-8"
                            >
                                <div className="border-b border-grey-border pb-4">
                                    <h2 className="text-base font-bold text-dark-green">
                                        {mode === 'collaborate'
                                            ? isId
                                                ? 'Formulir Pengajuan Kolaborasi'
                                                : 'Collaboration Proposal Form'
                                            : mode === 'volunteer'
                                              ? isId
                                                  ? 'Formulir Pendaftaran Relawan'
                                                  : 'Volunteer Registration Form'
                                              : isId
                                                ? 'Formulir Anggota Komunitas'
                                                : 'Community Member Registration'}
                                    </h2>
                                </div>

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
                                                    form.setData(
                                                        'organization_name',
                                                        e.target.value,
                                                    )
                                                }
                                                error={form.errors.organization_name}
                                            />
                                            <Input
                                                label={
                                                    isId ? 'Nama Narahubung' : 'Contact Person'
                                                }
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
                                                onChange={(e) =>
                                                    form.setData('email', e.target.value)
                                                }
                                                error={form.errors.email}
                                            />
                                            <Input
                                                type="tel"
                                                label="WhatsApp"
                                                required
                                                value={form.data.phone}
                                                onChange={(e) =>
                                                    form.setData('phone', e.target.value)
                                                }
                                                error={form.errors.phone}
                                            />
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Input
                                                label={
                                                    isId
                                                        ? 'Bentuk Kolaborasi'
                                                        : 'Collaboration Type'
                                                }
                                                required
                                                value={form.data.collaboration_type}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'collaboration_type',
                                                        e.target.value,
                                                    )
                                                }
                                                error={form.errors.collaboration_type}
                                            />
                                            <Input
                                                type="date"
                                                label={
                                                    isId
                                                        ? 'Perkiraan Tanggal (Opsional)'
                                                        : 'Preferred Date'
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
                                            onChange={(e) =>
                                                form.setData('full_name', e.target.value)
                                            }
                                            error={form.errors.full_name}
                                        />
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Input
                                                type="email"
                                                label="Email"
                                                required
                                                value={form.data.email}
                                                onChange={(e) =>
                                                    form.setData('email', e.target.value)
                                                }
                                                error={form.errors.email}
                                            />
                                            <Input
                                                type="tel"
                                                label="WhatsApp"
                                                required
                                                value={form.data.phone}
                                                onChange={(e) =>
                                                    form.setData('phone', e.target.value)
                                                }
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
                                                onChange={(e) =>
                                                    form.setData('age', e.target.value)
                                                }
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
                                                label={
                                                    isId ? 'Divisi Pilihan' : 'Preferred Division'
                                                }
                                                value={form.data.preferred_division}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'preferred_division',
                                                        e.target.value,
                                                    )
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
                                            onChange={(e) =>
                                                form.setData('availability', e.target.value)
                                            }
                                        />
                                        <Textarea
                                            label={
                                                isId
                                                    ? 'Pengalaman / Keahlian (Opsional)'
                                                    : 'Experience / Skills'
                                            }
                                            rows={2}
                                            value={form.data.experience}
                                            onChange={(e) =>
                                                form.setData('experience', e.target.value)
                                            }
                                        />
                                        <Textarea
                                            label={isId ? 'Motivasi Bergabung' : 'Motivation'}
                                            rows={3}
                                            value={form.data.motivation}
                                            onChange={(e) =>
                                                form.setData('motivation', e.target.value)
                                            }
                                        />
                                    </>
                                )}

                                <div className="flex flex-col-reverse gap-4 border-t border-grey-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                                    <Link
                                        href="/community"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                                    >
                                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                        <span>
                                            {isId ? 'Kembali ke Komunitas' : 'Back to Community'}
                                        </span>
                                    </Link>

                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        loading={form.processing}
                                        className="sm:min-w-52"
                                    >
                                        <CheckCircle2 className="h-4 w-4" />
                                        <span>
                                            {isId ? 'Kirim Pendaftaran' : 'Submit Application'}
                                        </span>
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
