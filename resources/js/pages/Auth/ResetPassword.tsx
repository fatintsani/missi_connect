import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/FormControls';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useI18n } from '@/i18n';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const { t } = useI18n();
    const form = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/reset-password');
    };

    return (
        <div className="flex min-h-dvh flex-col justify-center bg-white px-6 py-12 text-dark-green">
            <Head title={t.auth.resetTitle} />

            <div className="mx-auto w-full max-w-sm space-y-6">
                <div className="flex items-center justify-end">
                    <LanguageSwitcher variant="light" />
                </div>

                <div className="space-y-1.5">
                    <h1 className="text-2xl font-bold tracking-tight text-dark-green">{t.auth.resetTitle}</h1>
                    <p className="text-sm text-grey">{t.auth.resetSubtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        id="reset-email"
                        type="email"
                        label={t.auth.emailLabel}
                        required
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        error={form.errors.email}
                    />
                    <Input
                        id="reset-password"
                        type="password"
                        label={t.auth.passwordLabel}
                        required
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        error={form.errors.password}
                        placeholder="••••••••"
                    />
                    <Input
                        id="reset-password-confirm"
                        type="password"
                        label={t.auth.confirmPasswordLabel}
                        required
                        value={form.data.password_confirmation}
                        onChange={(e) => form.setData('password_confirmation', e.target.value)}
                        placeholder="••••••••"
                    />
                    <Button type="submit" variant="terracotta" className="w-full" loading={form.processing}>
                        {t.auth.resetBtn}
                    </Button>
                </form>

                <div className="border-t border-grey-border pt-4 text-center">
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-grey hover:text-dark-green"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t.auth.backToLogin}</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
