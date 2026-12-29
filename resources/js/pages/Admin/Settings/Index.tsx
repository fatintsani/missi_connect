import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';

export default function SettingsAdmin({ settings }: { settings: Record<string, string> }) {
    const { t } = useI18n();
    const form = useForm({
        mosque_name: settings.mosque_name || '',
        tagline: settings.tagline || '',
        address: settings.address || '',
        city: settings.city || '',
        whatsapp: settings.whatsapp || '',
        email: settings.email || '',
        instagram: settings.instagram || '',
        maps_url: settings.maps_url || '',
        demo_notice: settings.demo_notice || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put('/admin/settings', { preserveScroll: true });
    };

    return (
        <AdminLayout title={t.admin.settingsTitle}>
            <Head title={`${t.admin.settingsTitle} | MissiConnect Admin`} />

            <Card className="max-w-3xl p-7">
                <h2 className="text-lg font-bold text-dark-green">{t.admin.settingsHeading}</h2>
                <p className="mt-1 text-sm text-grey">{t.admin.settingsDesc}</p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Nama Masjid"
                            required
                            value={form.data.mosque_name}
                            onChange={(e) => form.setData('mosque_name', e.target.value)}
                            error={form.errors.mosque_name}
                        />
                        <Input
                            label="Tagline"
                            required
                            value={form.data.tagline}
                            onChange={(e) => form.setData('tagline', e.target.value)}
                            error={form.errors.tagline}
                        />
                    </div>
                    <Textarea
                        label="Alamat Lengkap"
                        required
                        value={form.data.address}
                        onChange={(e) => form.setData('address', e.target.value)}
                        error={form.errors.address}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Kota / Kabupaten"
                            required
                            value={form.data.city}
                            onChange={(e) => form.setData('city', e.target.value)}
                        />
                        <Input
                            label="WhatsApp (format 628xxx)"
                            required
                            value={form.data.whatsapp}
                            onChange={(e) => form.setData('whatsapp', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            type="email"
                            label="Email Resmi"
                            required
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                        />
                        <Input
                            label="Instagram URL"
                            value={form.data.instagram}
                            onChange={(e) => form.setData('instagram', e.target.value)}
                        />
                    </div>
                    <Input
                        label="Google Maps URL"
                        value={form.data.maps_url}
                        onChange={(e) => form.setData('maps_url', e.target.value)}
                    />
                    <Textarea
                        label="Catatan Data Demonstrasi"
                        value={form.data.demo_notice}
                        onChange={(e) => form.setData('demo_notice', e.target.value)}
                    />

                    <div className="pt-2">
                        <Button type="submit" variant="primary" loading={form.processing}>
                            <Save className="h-4 w-4" />
                            <span>{t.admin.saveSettings}</span>
                        </Button>
                    </div>
                </form>
            </Card>
        </AdminLayout>
    );
}
