import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/FormControls';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useI18n } from '@/i18n';

export default function Login() {
    const { t } = useI18n();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="flex min-h-screen flex-col justify-center bg-ivory px-4 py-12 text-dark-green">
            <Head title={t.auth.headTitle} />

            <div className="mx-auto w-full max-w-md space-y-6">
                <div className="flex items-center justify-between">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-grey hover:text-dark-green"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t.auth.backToPublic}</span>
                    </Link>
                    <LanguageSwitcher variant="light" />
                </div>

                <Card className="p-8">
                    <div className="flex items-center gap-3">
                        <img
                            src="/images/logo/logo_main.png"
                            alt="Logo Masjid Missi Islam"
                            className="h-11 w-11 rounded-lg border border-grey-border bg-ivory p-1.5 object-contain"
                        />
                        <div>
                            <h1 className="text-xl font-bold text-dark-green">{t.auth.title}</h1>
                            <p className="text-xs text-grey">{t.auth.subtitle}</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <Input
                            id="email"
                            type="email"
                            label={t.auth.emailLabel}
                            required
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            error={errors.email}
                            placeholder="admin@missiconnect.id"
                        />

                        <Input
                            id="password"
                            type="password"
                            label={t.auth.passwordLabel}
                            required
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            error={errors.password}
                            placeholder="••••••••"
                        />

                        <label className="flex items-center gap-2 text-xs text-grey cursor-pointer">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="rounded border-grey-border text-dark-green focus:ring-dark-green"
                            />
                            <span>{t.auth.rememberMe}</span>
                        </label>

                        <Button type="submit" variant="primary" className="w-full" loading={processing}>
                            {t.auth.submitBtn}
                        </Button>
                    </form>
                </Card>
            </div>
        </div>
    );
}
