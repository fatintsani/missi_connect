import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ArrowUpRight, Mail, MapPin, Phone, Send, Share2 } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/FormControls';
import { SectionHeader } from '@/components/ui/SectionHeader';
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

    return (
        <PublicLayout>
            <Head title={t.contact.headTitle} />

            <section className="border-b border-grey-border bg-white py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeader
                        eyebrow={t.contact.eyebrow}
                        title={t.contact.title}
                        subtitle={t.contact.subtitle}
                    />
                </div>
            </section>

            <section className="bg-ivory py-14">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                    <div className="lg:col-span-5 space-y-5">
                        <Card className="p-6 space-y-4">
                            <h2 className="text-lg font-bold text-dark-green">{t.contact.infoTitle}</h2>
                            <ul className="space-y-3.5 text-sm text-grey">
                                <li className="flex items-start gap-3">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                    <span>{site.address || '583M+PJ9, Garawastu, Kec. Sindang, Kabupaten Majalengka, Jawa Barat 45471'}</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Phone className="h-4 w-4 shrink-0 text-terracotta" />
                                    <span>WhatsApp: +{site.whatsapp || '6281234567890'}</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 shrink-0 text-terracotta" />
                                    <span>{site.email || 'salam@missiconnect.id'}</span>
                                </li>
                            </ul>

                            <div className="flex flex-wrap gap-2.5 pt-2">
                                <Button
                                    href={site.maps_url || 'https://maps.app.goo.gl/SBvcVkSGyPN2ebGJA'}
                                    external
                                    variant="outline"
                                    size="sm"
                                >
                                    <span>{t.contact.openMaps}</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    href={site.instagram || 'https://instagram.com'}
                                    external
                                    variant="secondary"
                                    size="sm"
                                >
                                    <Share2 className="h-3.5 w-3.5" />
                                    <span>{t.footer.instagram}</span>
                                </Button>
                            </div>
                        </Card>

                        <div className="overflow-hidden rounded-xl border border-grey-border bg-white p-2">
                            <img
                                src="/images/main.jpeg"
                                alt={t.contact.infoTitle}
                                className="aspect-[16/10] w-full rounded-lg object-cover"
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <Card className="p-7">
                            <h2 className="text-xl font-bold text-dark-green">{t.contact.formTitle}</h2>
                            <p className="mt-1 text-sm text-grey">{t.contact.formSubtitle}</p>

                            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input
                                        id="name"
                                        label={t.contact.nameLabel}
                                        required
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        error={errors.name}
                                        placeholder={t.contact.namePlaceholder}
                                    />
                                    <Input
                                        id="email"
                                        type="email"
                                        label={t.contact.emailLabel}
                                        required
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        error={errors.email}
                                        placeholder={t.contact.emailPlaceholder}
                                    />
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input
                                        id="phone"
                                        label={t.contact.phoneLabel}
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        error={errors.phone}
                                        placeholder={t.contact.phonePlaceholder}
                                    />
                                    <Input
                                        id="subject"
                                        label={t.contact.subjectLabel}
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
                                    required
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    error={errors.message}
                                    placeholder={t.contact.messagePlaceholder}
                                />

                                <div className="pt-2">
                                    <Button type="submit" variant="terracotta" loading={processing}>
                                        <Send className="h-4 w-4" />
                                        <span>{t.contact.submitBtn}</span>
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
