import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Check,
    CheckCircle2,
    Copy,
    MapPin,
    Printer,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type { FormFieldType, Registration } from '@/types';

interface RegistrationConfirmationProps {
    registration: Registration;
    formFields: { name: string; label: string; type: FormFieldType }[];
}

export default function RegistrationConfirmation({
    registration,
    formFields,
}: RegistrationConfirmationProps) {
    const { locale } = useI18n();
    const isId = locale === 'id';
    const [copied, setCopied] = useState(false);

    const fieldLabelMap = Object.fromEntries(formFields.map((f) => [f.name, f.label]));

    const statusBadge = () => {
        switch (registration.status) {
            case 'confirmed':
                return {
                    variant: 'soft-green' as const,
                    label: isId ? 'Terkonfirmasi' : 'Confirmed',
                };
            case 'waitlisted':
                return {
                    variant: 'terracotta' as const,
                    label: isId ? 'Daftar Tunggu (Waitlist)' : 'Waitlisted',
                };
            case 'cancelled':
                return {
                    variant: 'outline' as const,
                    label: isId ? 'Dibatalkan' : 'Cancelled',
                };
            default:
                return {
                    variant: 'dark-green' as const,
                    label: isId ? 'Menunggu Verifikasi' : 'Pending Review',
                };
        }
    };

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(registration.registration_code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard may be unavailable in non-HTTPS contexts
        }
    };

    const badge = statusBadge();
    const answerEntries = Object.entries(registration.answers || {});

    return (
        <PublicLayout>
            <Head
                title={`${isId ? 'Konfirmasi Pendaftaran' : 'Registration Confirmation'} - ${registration.registration_code}`}
            />

            <section className="py-10 lg:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal>
                        <div className="rounded-2xl border border-grey-border bg-white p-6 sm:p-10">
                            <div className="flex flex-col items-start justify-between gap-4 border-b border-grey-border pb-6 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3.5">
                                    <img
                                        src={
                                            registration.status === 'cancelled'
                                                ? '/images/error/gagal.png'
                                                : '/images/error/berhasil.png'
                                        }
                                        alt={badge.label}
                                        className="h-14 w-14 shrink-0 object-contain"
                                    />
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                            {isId
                                                ? 'Bukti Pendaftaran Program'
                                                : 'Program Registration Receipt'}
                                        </p>
                                        <h1 className="text-xl font-bold text-dark-green sm:text-2xl">
                                            {isId
                                                ? 'Pendaftaran Berhasil Dicatat'
                                                : 'Registration Recorded'}
                                        </h1>
                                    </div>
                                </div>
                                <Badge variant={badge.variant}>{badge.label}</Badge>
                            </div>

                            {/* Registration Code Box */}
                            <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-grey-border bg-ivory/65 p-5 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-xs font-medium text-grey">
                                        {isId ? 'Kode Registrasi' : 'Registration Code'}
                                    </p>
                                    <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-dark-green">
                                        {registration.registration_code}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 print:hidden">
                                    <Button variant="outline" size="sm" onClick={copyCode}>
                                        {copied ? (
                                            <Check className="h-3.5 w-3.5" />
                                        ) : (
                                            <Copy className="h-3.5 w-3.5" />
                                        )}
                                        <span>
                                            {copied
                                                ? isId
                                                    ? 'Tersalin'
                                                    : 'Copied'
                                                : isId
                                                  ? 'Salin Kode'
                                                  : 'Copy Code'}
                                        </span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => window.print()}
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>{isId ? 'Cetak' : 'Print'}</span>
                                    </Button>
                                </div>
                            </div>

                            {/* Program & Event Details */}
                            <div className="mt-6 grid gap-6 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                        {isId ? 'Program' : 'Program'}
                                    </p>
                                    <p className="text-base font-bold text-dark-green">
                                        {registration.program?.title || '-'}
                                    </p>
                                    {registration.program?.location && (
                                        <p className="flex items-center gap-1.5 text-xs text-grey">
                                            <MapPin className="h-3.5 w-3.5 text-terracotta" />
                                            <span>{registration.program.location}</span>
                                        </p>
                                    )}
                                </div>

                                {registration.event && (
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                            {isId ? 'Agenda Terpilih' : 'Selected Event'}
                                        </p>
                                        <p className="text-base font-bold text-dark-green">
                                            {registration.event.title}
                                        </p>
                                        {registration.event.starts_at && (
                                            <p className="flex items-center gap-1.5 text-xs text-grey">
                                                <CalendarDays className="h-3.5 w-3.5 text-terracotta" />
                                                <span>
                                                    {formatDate(
                                                        registration.event.starts_at,
                                                        locale,
                                                    )}
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Participant Summary */}
                            <div className="mt-6 space-y-3 border-t border-grey-border pt-6">
                                <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                    {isId ? 'Data Peserta' : 'Participant Details'}
                                </p>
                                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                    <div>
                                        <dt className="text-xs text-grey">
                                            {isId ? 'Nama' : 'Name'}
                                        </dt>
                                        <dd className="font-medium text-dark-green">
                                            {registration.participant_name}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-grey">Email</dt>
                                        <dd className="font-medium text-dark-green">
                                            {registration.participant_email}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-grey">
                                            {isId ? 'Telepon / WhatsApp' : 'Phone / WhatsApp'}
                                        </dt>
                                        <dd className="font-medium text-dark-green">
                                            {registration.participant_phone || '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-grey">
                                            {isId ? 'Waktu Daftar' : 'Submitted At'}
                                        </dt>
                                        <dd className="font-medium text-dark-green">
                                            {formatDate(registration.created_at, locale)}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Dynamic Answers */}
                            {answerEntries.length > 0 && (
                                <div className="mt-6 space-y-3 border-t border-grey-border pt-6">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                        {isId ? 'Jawaban Formulir' : 'Form Responses'}
                                    </p>
                                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                        {answerEntries.map(([key, value]) => (
                                            <div key={key}>
                                                <dt className="text-xs text-grey">
                                                    {fieldLabelMap[key] || key}
                                                </dt>
                                                <dd className="font-medium text-dark-green">
                                                    {typeof value === 'boolean'
                                                        ? value
                                                            ? isId
                                                                ? 'Ya'
                                                                : 'Yes'
                                                            : isId
                                                              ? 'Tidak'
                                                              : 'No'
                                                        : String(value ?? '-')}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            )}

                            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-grey-border pt-6 print:hidden">
                                <Link
                                    href={
                                        registration.program
                                            ? `/programs/${registration.program.slug}`
                                            : '/programs'
                                    }
                                    className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    <span>
                                        {isId ? 'Kembali ke Program' : 'Back to Program'}
                                    </span>
                                </Link>
                                <Button href="/programs" variant="outline" size="sm">
                                    {isId ? 'Jelajahi Program Lain' : 'Explore Other Programs'}
                                </Button>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </PublicLayout>
    );
}
