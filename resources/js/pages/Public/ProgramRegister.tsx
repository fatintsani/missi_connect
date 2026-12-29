import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock,
    MapPin,
    Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type { FormField, MosqueEvent, Program } from '@/types';

interface ProgramRegisterProps {
    program: Program;
    events: MosqueEvent[];
    selectedEventId: number | null;
    formFields: FormField[];
}

export default function ProgramRegister({
    program,
    events,
    selectedEventId,
    formFields,
}: ProgramRegisterProps) {
    const { locale } = useI18n();
    const isId = locale === 'id';

    const initialAnswers: Record<string, string | boolean> = {};
    formFields.forEach((field) => {
        initialAnswers[field.name] = field.type === 'checkbox' ? false : '';
    });

    const form = useForm<{
        participant_name: string;
        participant_email: string;
        participant_phone: string;
        event_id: string;
        notes: string;
        answers: Record<string, string | boolean>;
    }>({
        participant_name: '',
        participant_email: '',
        participant_phone: '',
        event_id: selectedEventId ? String(selectedEventId) : '',
        notes: '',
        answers: initialAnswers,
    });

    const isOpen = program.is_registration_open ?? program.registration_status === 'open';
    const isWaitlist =
        program.quota !== null &&
        program.quota !== undefined &&
        (program.remaining_quota ?? 0) <= 0;

    const setAnswer = (name: string, value: string | boolean) => {
        form.setData('answers', {
            ...form.data.answers,
            [name]: value,
        });
    };

    const getAnswerError = (name: string): string | undefined => {
        return (form.errors as Record<string, string | undefined>)[`answers.${name}`];
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isOpen) return;
        form.post(`/programs/${program.slug}/register`, {
            preserveScroll: true,
        });
    };

    return (
        <PublicLayout>
            <Head
                title={`${isId ? 'Pendaftaran' : 'Registration'}: ${program.title}`}
            />

            <section className="py-8 lg:py-12">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <Link
                            href={`/programs/${program.slug}`}
                            className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>
                                {isId ? 'Kembali ke Detail Program' : 'Back to Program Details'}
                            </span>
                        </Link>
                    </div>

                    <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                        {/* Left Column: Registration Form */}
                        <div className="lg:col-span-8">
                            <Reveal>
                                <div className="rounded-2xl border border-grey-border bg-white p-6 sm:p-8">
                                    <div className="space-y-2 border-b border-grey-border pb-6">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="soft-green">{program.category}</Badge>
                                            <Badge
                                                variant={
                                                    !isOpen
                                                        ? 'outline'
                                                        : isWaitlist
                                                          ? 'terracotta'
                                                          : 'dark-green'
                                                }
                                            >
                                                {!isOpen
                                                    ? isId
                                                        ? 'Pendaftaran Ditutup'
                                                        : 'Registration Closed'
                                                    : isWaitlist
                                                      ? isId
                                                          ? 'Daftar Tunggu (Waitlist)'
                                                          : 'Waitlist Open'
                                                      : isId
                                                        ? 'Pendaftaran Dibuka'
                                                        : 'Open for Registration'}
                                            </Badge>
                                        </div>
                                        <h1 className="text-2xl font-bold tracking-tight text-dark-green sm:text-3xl">
                                            {isId ? 'Formulir Pendaftaran' : 'Program Registration'}
                                        </h1>
                                        <p className="text-sm text-grey">{program.title}</p>
                                    </div>

                                    {!isOpen && (
                                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-grey-border bg-ivory/70 p-4 text-sm text-dark-green">
                                            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                                            <div>
                                                <p className="font-semibold">
                                                    {isId
                                                        ? 'Pendaftaran sedang tidak tersedia'
                                                        : 'Registration is currently unavailable'}
                                                </p>
                                                <p className="mt-1 text-xs text-grey">
                                                    {isId
                                                        ? 'Program ini sedang ditutup atau batas waktu pendaftaran telah berakhir.'
                                                        : 'This program is closed or the registration deadline has passed.'}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {isOpen && isWaitlist && (
                                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-terracotta/30 bg-terracotta/8 p-4 text-sm text-dark-green">
                                            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                                            <div>
                                                <p className="font-semibold">
                                                    {isId
                                                        ? 'Kuota utama telah terpenuhi'
                                                        : 'Primary quota is full'}
                                                </p>
                                                <p className="mt-1 text-xs text-grey">
                                                    {isId
                                                        ? 'Anda tetap dapat mendaftar dan akan masuk ke daftar tunggu (waitlist). Pengurus akan menghubungi jika ada kursi tersedia.'
                                                        : 'You may still submit your registration to join the waitlist. Our team will contact you if a spot opens.'}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    <form onSubmit={submit} className="mt-6 space-y-6">
                                        <div className="space-y-4">
                                            <h2 className="text-sm font-semibold uppercase tracking-wider text-grey">
                                                {isId ? 'Data Peserta' : 'Participant Information'}
                                            </h2>

                                            <Input
                                                label={isId ? 'Nama Lengkap' : 'Full Name'}
                                                required
                                                disabled={!isOpen}
                                                placeholder={
                                                    isId
                                                        ? 'Masukkan nama lengkap sesuai identitas'
                                                        : 'Enter your full name'
                                                }
                                                value={form.data.participant_name}
                                                onChange={(e) =>
                                                    form.setData('participant_name', e.target.value)
                                                }
                                                error={form.errors.participant_name}
                                            />

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <Input
                                                    label={isId ? 'Alamat Email' : 'Email Address'}
                                                    type="email"
                                                    required
                                                    disabled={!isOpen}
                                                    placeholder="nama@email.com"
                                                    value={form.data.participant_email}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'participant_email',
                                                            e.target.value,
                                                        )
                                                    }
                                                    error={form.errors.participant_email}
                                                />
                                                <Input
                                                    label={
                                                        isId
                                                            ? 'Nomor WhatsApp / Telepon'
                                                            : 'WhatsApp / Phone Number'
                                                    }
                                                    type="tel"
                                                    required
                                                    disabled={!isOpen}
                                                    placeholder="0812xxxxxxxx"
                                                    value={form.data.participant_phone}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'participant_phone',
                                                            e.target.value,
                                                        )
                                                    }
                                                    error={form.errors.participant_phone}
                                                />
                                            </div>

                                            {events.length > 0 && (
                                                <Select
                                                    label={
                                                        isId
                                                            ? 'Pilih Agenda Terkait (Opsional)'
                                                            : 'Select Related Event (Optional)'
                                                    }
                                                    disabled={!isOpen}
                                                    value={form.data.event_id}
                                                    onChange={(e) =>
                                                        form.setData('event_id', e.target.value)
                                                    }
                                                    error={form.errors.event_id}
                                                >
                                                    <option value="">
                                                        {isId
                                                            ? 'Pendaftaran Umum Program'
                                                            : 'General Program Registration'}
                                                    </option>
                                                    {events.map((ev) => (
                                                        <option
                                                            key={ev.id}
                                                            value={ev.id}
                                                            disabled={
                                                                ev.registration_status === 'closed'
                                                            }
                                                        >
                                                            {ev.title} (
                                                            {formatDate(ev.starts_at, locale)})
                                                        </option>
                                                    ))}
                                                </Select>
                                            )}
                                        </div>

                                        {formFields.length > 0 && (
                                            <div className="space-y-4 border-t border-grey-border pt-6">
                                                <h2 className="text-sm font-semibold uppercase tracking-wider text-grey">
                                                    {isId
                                                        ? 'Informasi Tambahan'
                                                        : 'Additional Information'}
                                                </h2>

                                                {formFields.map((field) => {
                                                    const val = form.data.answers[field.name];
                                                    const err = getAnswerError(field.name);

                                                    if (field.type === 'textarea') {
                                                        return (
                                                            <Textarea
                                                                key={field.id}
                                                                label={field.label}
                                                                required={field.is_required}
                                                                disabled={!isOpen}
                                                                placeholder={
                                                                    field.placeholder || undefined
                                                                }
                                                                hint={field.help_text || undefined}
                                                                value={String(val ?? '')}
                                                                onChange={(e) =>
                                                                    setAnswer(
                                                                        field.name,
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                error={err}
                                                            />
                                                        );
                                                    }

                                                    if (field.type === 'select') {
                                                        return (
                                                            <Select
                                                                key={field.id}
                                                                label={field.label}
                                                                required={field.is_required}
                                                                disabled={!isOpen}
                                                                hint={field.help_text || undefined}
                                                                value={String(val ?? '')}
                                                                onChange={(e) =>
                                                                    setAnswer(
                                                                        field.name,
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                error={err}
                                                            >
                                                                <option value="">
                                                                    {isId
                                                                        ? '-- Pilih salah satu --'
                                                                        : '-- Select an option --'}
                                                                </option>
                                                                {(field.options || []).map(
                                                                    (opt) => (
                                                                        <option
                                                                            key={opt}
                                                                            value={opt}
                                                                        >
                                                                            {opt}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </Select>
                                                        );
                                                    }

                                                    if (field.type === 'radio') {
                                                        return (
                                                            <div
                                                                key={field.id}
                                                                className="space-y-2"
                                                            >
                                                                <p className="block text-sm font-medium text-dark-green">
                                                                    {field.label}
                                                                    {field.is_required && (
                                                                        <span className="ml-1 text-terracotta">
                                                                            *
                                                                        </span>
                                                                    )}
                                                                </p>
                                                                <div className="flex flex-wrap gap-3">
                                                                    {(field.options || []).map(
                                                                        (opt) => (
                                                                            <label
                                                                                key={opt}
                                                                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-grey-border bg-ivory/40 px-3.5 py-2 text-sm text-dark-green transition-colors hover:bg-ivory"
                                                                            >
                                                                                <input
                                                                                    type="radio"
                                                                                    name={`field_${field.name}`}
                                                                                    value={opt}
                                                                                    disabled={
                                                                                        !isOpen
                                                                                    }
                                                                                    checked={
                                                                                        val === opt
                                                                                    }
                                                                                    onChange={() =>
                                                                                        setAnswer(
                                                                                            field.name,
                                                                                            opt,
                                                                                        )
                                                                                    }
                                                                                    className="accent-dark-green"
                                                                                />
                                                                                <span>{opt}</span>
                                                                            </label>
                                                                        ),
                                                                    )}
                                                                </div>
                                                                {field.help_text && (
                                                                    <p className="text-xs text-grey">
                                                                        {field.help_text}
                                                                    </p>
                                                                )}
                                                                {err && (
                                                                    <p className="text-xs font-medium text-red-700">
                                                                        {err}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        );
                                                    }

                                                    if (field.type === 'checkbox') {
                                                        return (
                                                            <div
                                                                key={field.id}
                                                                className="space-y-1.5"
                                                            >
                                                                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-dark-green">
                                                                    <input
                                                                        type="checkbox"
                                                                        disabled={!isOpen}
                                                                        checked={Boolean(val)}
                                                                        onChange={(e) =>
                                                                            setAnswer(
                                                                                field.name,
                                                                                e.target.checked,
                                                                            )
                                                                        }
                                                                        className="h-4 w-4 rounded accent-dark-green"
                                                                    />
                                                                    <span>
                                                                        {field.label}
                                                                        {field.is_required && (
                                                                            <span className="ml-1 text-terracotta">
                                                                                *
                                                                            </span>
                                                                        )}
                                                                    </span>
                                                                </label>
                                                                {field.help_text && (
                                                                    <p className="text-xs text-grey">
                                                                        {field.help_text}
                                                                    </p>
                                                                )}
                                                                {err && (
                                                                    <p className="text-xs font-medium text-red-700">
                                                                        {err}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        );
                                                    }

                                                    const inputType =
                                                        field.type === 'phone'
                                                            ? 'tel'
                                                            : field.type;

                                                    return (
                                                        <Input
                                                            key={field.id}
                                                            type={inputType}
                                                            label={field.label}
                                                            required={field.is_required}
                                                            disabled={!isOpen}
                                                            placeholder={
                                                                field.placeholder || undefined
                                                            }
                                                            hint={field.help_text || undefined}
                                                            value={String(val ?? '')}
                                                            onChange={(e) =>
                                                                setAnswer(
                                                                    field.name,
                                                                    e.target.value,
                                                                )
                                                            }
                                                            error={err}
                                                        />
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="border-t border-grey-border pt-6">
                                            <Textarea
                                                label={
                                                    isId
                                                        ? 'Catatan Tambahan (Opsional)'
                                                        : 'Additional Notes (Optional)'
                                                }
                                                disabled={!isOpen}
                                                rows={3}
                                                placeholder={
                                                    isId
                                                        ? 'Tuliskan pertanyaan atau kebutuhan khusus Anda'
                                                        : 'Any questions or special notes'
                                                }
                                                value={form.data.notes}
                                                onChange={(e) =>
                                                    form.setData('notes', e.target.value)
                                                }
                                                error={form.errors.notes}
                                            />
                                        </div>

                                        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                                            <p className="text-xs text-grey">
                                                {isId
                                                    ? 'Setelah mengirim, Anda akan mendapatkan kode registrasi unik.'
                                                    : 'Upon submission, you will receive a unique registration code.'}
                                            </p>
                                            <Button
                                                type="submit"
                                                variant="primary"
                                                disabled={!isOpen || form.processing}
                                                className="sm:min-w-48"
                                            >
                                                <CheckCircle2 className="h-4 w-4" />
                                                <span>
                                                    {form.processing
                                                        ? isId
                                                            ? 'Mengirim...'
                                                            : 'Submitting...'
                                                        : isWaitlist
                                                          ? isId
                                                              ? 'Daftar ke Waitlist'
                                                              : 'Join Waitlist'
                                                          : isId
                                                            ? 'Kirim Pendaftaran'
                                                            : 'Submit Registration'}
                                                </span>
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </Reveal>
                        </div>

                        {/* Right Column: Program & Quota Summary */}
                        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
                            <Reveal delay={0.06}>
                                <div className="rounded-2xl border border-grey-border bg-white/80 p-6 space-y-5">
                                    {program.cover_image && (
                                        <div className="overflow-hidden rounded-xl border border-grey-border">
                                            <img
                                                src={program.cover_image}
                                                alt={program.title}
                                                className="aspect-[16/10] w-full object-cover"
                                            />
                                        </div>
                                    )}

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                            {isId ? 'Ringkasan Program' : 'Program Summary'}
                                        </p>
                                        <h2 className="mt-1 text-lg font-bold text-dark-green">
                                            {program.title}
                                        </h2>
                                    </div>

                                    <ul className="space-y-3 text-sm text-grey">
                                        {program.schedule_text && (
                                            <li className="flex items-start gap-2.5">
                                                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                                <span>{program.schedule_text}</span>
                                            </li>
                                        )}
                                        {program.location && (
                                            <li className="flex items-start gap-2.5">
                                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                                <span>{program.location}</span>
                                            </li>
                                        )}
                                        {program.target_participants && (
                                            <li className="flex items-start gap-2.5">
                                                <Users className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                                <span>{program.target_participants}</span>
                                            </li>
                                        )}
                                        {program.registration_deadline && (
                                            <li className="flex items-start gap-2.5">
                                                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                                <span>
                                                    {isId ? 'Batas daftar: ' : 'Deadline: '}
                                                    {formatDate(
                                                        program.registration_deadline,
                                                        locale,
                                                    )}
                                                </span>
                                            </li>
                                        )}
                                    </ul>

                                    {program.quota !== null && program.quota !== undefined && (
                                        <div className="space-y-2 border-t border-grey-border pt-4">
                                            <div className="flex items-center justify-between text-xs font-medium">
                                                <span className="text-grey">
                                                    {isId ? 'Kuota Peserta' : 'Participant Quota'}
                                                </span>
                                                <span className="font-semibold text-dark-green">
                                                    {program.active_registrations_count ?? 0} /{' '}
                                                    {program.quota}
                                                </span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-ivory">
                                                <div
                                                    className="h-full rounded-full bg-dark-green transition-all"
                                                    style={{
                                                        width: `${Math.min(
                                                            100,
                                                            Math.round(
                                                                ((program.active_registrations_count ??
                                                                    0) /
                                                                    Math.max(1, program.quota)) *
                                                                    100,
                                                            ),
                                                        )}%`,
                                                    }}
                                                />
                                            </div>
                                            <p className="text-xs text-grey">
                                                {isWaitlist
                                                    ? isId
                                                        ? 'Kuota utama penuh — pendaftaran masuk waitlist.'
                                                        : 'Primary quota full — joining waitlist.'
                                                    : isId
                                                      ? `Tersisa ${program.remaining_quota} slot peserta.`
                                                      : `${program.remaining_quota} spots remaining.`}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </Reveal>
                        </aside>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
