import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';
import type { SharedProps } from '@/types';

export default function Contact() {
    const { site } = usePage<SharedProps>().props;
    const { t } = useI18n();

    const initialSubject =
        typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('subject') || ''
            : '';

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        subject: initialSubject,
        message: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => reset('subject', 'message'),
        });
    };

    const emailAddress = site.email || 'salam@missiconnect.id';
    const whatsappNumber = site.whatsapp || '6281234567890';
    const addressText =
        site.address ||
        'Jl. Sinom Rahayu, Garawastu, Kec. Sindang, Kabupaten Majalengka, Jawa Barat 45471, Indonesia';
    const mapsUrl = site.maps_url || 'https://maps.app.goo.gl/SBvcVkSGyPN2ebGJA';

    const labelStyle = 'text-[11px] font-semibold uppercase tracking-wider text-grey';

    return (
        <PublicLayout>
            <Head title={t.contact.headTitle} />

            {/* Centered Hero Header */}
            <section className="pt-10 pb-6 lg:pt-12 lg:pb-8">
                <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
                    <Reveal>
                        <img
                            src="/images/error/KontakdanArahlokasi.svg"
                            alt=""
                            aria-hidden="true"
                            className="mx-auto mb-3 h-16 w-16 object-contain"
                        />
                        <span className="inline-flex items-center rounded-full border border-terracotta/30 bg-terracotta/10 px-3.5 py-1 text-xs font-semibold text-terracotta">
                            {t.contact.pill}
                        </span>
                        <h1 className="mt-4 text-4xl font-bold tracking-tight text-dark-green sm:text-5xl">
                            {t.contact.title}
                        </h1>
                        <p className="mt-4 text-sm leading-relaxed text-grey sm:text-base">
                            {t.contact.subtitle}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* Main Two-Column Content */}
            <section className="pb-12">
                <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8">
                    {/* Left Column: Stacked Contact & Map Cards */}
                    <div className="space-y-4 lg:col-span-5">
                        <Reveal>
                            {/* Email Card */}
                            <a
                                href={`mailto:${emailAddress}`}
                                className="group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-2xl bg-[#173F35] p-6 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <div className="relative z-10 max-w-[88%] space-y-2.5">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#A8C5AE]" />
                                        <span>Email</span>
                                    </span>
                                    <h2 className="text-xl font-bold tracking-tight text-white">
                                        {t.contact.emailTitle}
                                    </h2>
                                    <p className="text-sm text-white/80">{t.contact.emailDesc}</p>
                                </div>
                                <p className="relative z-10 mt-4 text-sm font-semibold text-white transition-colors group-hover:text-[#A8C5AE]">
                                    {emailAddress}
                                </p>
                                <Mail
                                    className="pointer-events-none absolute -right-3 -bottom-3 h-24 w-24 text-white opacity-15 transition-transform duration-300 group-hover:scale-105"
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                            </a>
                        </Reveal>

                        <Reveal delay={0.05}>
                            {/* Call / WhatsApp Card */}
                            <a
                                href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-2xl bg-[#A8C5AE] p-6 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <div className="relative z-10 max-w-[88%] space-y-2.5">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#173F35]">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#173F35]" />
                                        <span>WhatsApp</span>
                                    </span>
                                    <h2 className="text-xl font-bold tracking-tight text-[#173F35]">
                                        {t.contact.phoneTitle}
                                    </h2>
                                    <p className="text-sm text-[#173F35]/85">{t.contact.phoneDesc}</p>
                                </div>
                                <p className="relative z-10 mt-4 text-sm font-semibold text-[#173F35] transition-colors group-hover:text-[#C96F4A]">
                                    +{whatsappNumber}
                                </p>
                                <Phone
                                    className="pointer-events-none absolute -right-3 -bottom-3 h-24 w-24 text-[#173F35] opacity-15 transition-transform duration-300 group-hover:scale-105"
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                            </a>
                        </Reveal>

                        <Reveal delay={0.1}>
                            {/* Location Map Card */}
                            <div className="relative min-h-[310px] overflow-hidden rounded-2xl border border-grey-border bg-[#E4EDE7]">
                                <iframe
                                    title={t.contact.locationTitle}
                                    src="https://www.google.com/maps?ll=-6.8895,108.3345&z=13&hl=id&output=embed"
                                    className="absolute inset-0 h-full w-full border-0"
                                    allowFullScreen
                                />

                                <div className="pointer-events-none relative z-10 flex min-h-[310px] items-end px-3.5 pt-3.5 pb-8">
                                    <a
                                        href={mapsUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="pointer-events-auto group flex w-full items-start justify-between gap-3 rounded-xl border border-grey-border bg-white/95 p-4 backdrop-blur-xs transition-colors hover:border-dark-green/35"
                                    >
                                        <div className="flex items-start gap-3">
                                            <MapPin
                                                className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <h3 className="text-sm font-bold text-dark-green">
                                                    {t.contact.locationTitle}
                                                </h3>
                                                <p className="mt-1 text-xs leading-relaxed text-grey">
                                                    {addressText}
                                                </p>
                                            </div>
                                        </div>
                                        <ArrowUpRight
                                            className="mt-0.5 h-4 w-4 shrink-0 text-grey transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-terracotta"
                                            aria-hidden="true"
                                        />
                                    </a>
                                </div>
                            </div>
                        </Reveal>
                    </div>

                    {/* Right Column: Send a Message Form Card */}
                    <div className="lg:col-span-7">
                        <Reveal delay={0.08}>
                            <div className="rounded-2xl border border-grey-border bg-white p-7 sm:p-9">
                                <div className="border-b border-dashed border-grey-border pb-5">
                                    <h2 className="text-xl font-bold text-dark-green sm:text-2xl">
                                        {t.contact.formTitle}
                                    </h2>
                                    <p className="mt-1.5 text-sm text-grey">{t.contact.formSubtitle}</p>
                                </div>

                                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Input
                                            id="name"
                                            label={t.contact.nameLabel}
                                            labelClassName={labelStyle}
                                            required
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            error={errors.name}
                                            placeholder={t.contact.namePlaceholder}
                                        />
                                        <Input
                                            id="phone"
                                            label={t.contact.phoneLabel}
                                            labelClassName={labelStyle}
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            error={errors.phone}
                                            placeholder={t.contact.phonePlaceholder}
                                        />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Input
                                            id="email"
                                            type="email"
                                            label={t.contact.emailLabel}
                                            labelClassName={labelStyle}
                                            required
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            error={errors.email}
                                            placeholder={t.contact.emailPlaceholder}
                                        />
                                        <Input
                                            id="subject"
                                            label={t.contact.subjectLabel}
                                            labelClassName={labelStyle}
                                            required
                                            value={data.subject}
                                            onChange={(e) => setData('subject', e.target.value)}
                                            error={errors.subject}
                                            placeholder={t.contact.subjectPlaceholder}
                                        />
                                    </div>

                                    <Textarea
                                        id="message"
                                        label={t.contact.messageLabel}
                                        labelClassName={labelStyle}
                                        required
                                        rows={5}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        error={errors.message}
                                        placeholder={t.contact.messagePlaceholder}
                                    />

                                    <div className="pt-2">
                                        <Button type="submit" variant="primary" size="lg" loading={processing}>
                                            <span>{t.contact.submitBtn}</span>
                                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
