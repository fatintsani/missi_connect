import React, { useEffect, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Checkbox, Input } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';
import { authenticateWithPasskey, isPasskeySupported } from '@/lib/passkey';
import type { SharedProps } from '@/types';

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
        </svg>
    );
}

export default function Login({ initialMode = 'login' }: { initialMode?: 'login' | 'register' | 'forgot' }) {
    const { flash } = usePage<SharedProps>().props;
    const { locale, t } = useI18n();
    const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
    const [slide, setSlide] = useState(0);
    const [passkeyBusy, setPasskeyBusy] = useState(false);
    const [passkeyError, setPasskeyError] = useState<string | null>(null);

    useEffect(() => {
        setMode(initialMode);
    }, [initialMode]);

    const loginForm = useForm({
        login: '',
        password: '',
        remember: false,
    });

    const registerForm = useForm<{
        name: string;
        username: string;
        email: string;
        password: string;
        password_confirmation: string;
        avatar: File | null;
    }>({
        name: '',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        avatar: null,
    });

    const forgotForm = useForm({
        email: '',
    });

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPasskeyError(null);
        loginForm.post('/login');
    };

    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        registerForm.post('/register', { forceFormData: true });
    };

    const handleForgotSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        forgotForm.post('/forgot-password');
    };

    const handlePasskeyLogin = async () => {
        setPasskeyError(null);
        setPasskeyBusy(true);
        try {
            const redirectTo = await authenticateWithPasskey(loginForm.data.login);
            window.location.assign(redirectTo);
        } catch (err) {
            setPasskeyError(err instanceof Error ? err.message : 'Passkey login failed.');
        } finally {
            setPasskeyBusy(false);
        }
    };

    const slides = t.auth.slides;
    const currentSlide = slides[slide % slides.length];

    const activeFormErrors =
        mode === 'login'
            ? Object.values(loginForm.errors)
            : mode === 'register'
              ? Object.values(registerForm.errors)
              : Object.values(forgotForm.errors);

    const switchMode = (nextMode: 'login' | 'register' | 'forgot') => {
        setPasskeyError(null);
        loginForm.clearErrors();
        registerForm.clearErrors();
        forgotForm.clearErrors();
        setMode(nextMode);
    };

    const heading =
        mode === 'login'
            ? t.auth.title
            : mode === 'register'
              ? t.auth.registerTitle
              : t.auth.forgotTitle;

    const subheading =
        mode === 'login'
            ? t.auth.subtitle
            : mode === 'register'
              ? t.auth.registerSubtitle
              : t.auth.forgotSubtitle;

    return (
        <div className="min-h-dvh bg-white text-dark-green lg:grid lg:grid-cols-12">
            <Head title={t.auth.headTitle} />

            {/* Left Form Column */}
            <div className="flex min-h-dvh flex-col justify-center px-6 py-8 sm:px-10 lg:col-span-6 lg:px-16">
                <div className="mx-auto w-full max-w-sm py-6">
                    {/* Brand Header (links to home) */}
                    <Link href="/" className="inline-flex items-center gap-2.5">
                        <img
                            src="/images/logo/logo_main.png"
                            alt="Masjid Missi Islam"
                            className="h-8 w-8 object-contain"
                        />
                        <span className="text-base font-bold tracking-tight text-dark-green">
                            MissiConnect
                        </span>
                    </Link>

                    <div className="mt-6 space-y-1.5">
                        <h1 className="text-2xl font-bold tracking-tight text-dark-green">
                            {heading}
                        </h1>
                        <p className="text-sm text-grey">{subheading}</p>
                    </div>

                    {(flash.success || flash.error || passkeyError || activeFormErrors.length > 0) && (
                        <div className="mt-4 space-y-2">
                            {flash.success && (
                                <div className="flex items-start gap-2.5 rounded-xl border border-soft-green bg-soft-green-tint px-3.5 py-3 text-xs font-medium leading-relaxed text-dark-green">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-dark-green" />
                                    <span>{flash.success}</span>
                                </div>
                            )}
                            {(flash.error || passkeyError || activeFormErrors.length > 0) && (
                                <div className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-xs font-medium leading-relaxed text-red-800">
                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                                    <div className="space-y-1">
                                        {flash.error && <p>{flash.error}</p>}
                                        {passkeyError && <p>{passkeyError}</p>}
                                        {activeFormErrors.map((err, i) => (
                                            <p key={i}>{err}</p>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {mode === 'login' && (
                        <div className="mt-7 space-y-3">
                            <a
                                href="/auth/google"
                                className="inline-flex h-10.5 w-full items-center justify-center gap-2.5 rounded-[12px] border border-[#0F2B24] bg-gradient-to-b from-[#1E4F43] to-[#14372E] px-5 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:from-[#245D4F] hover:to-[#173F35] active:scale-[0.98]"
                            >
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
                                    <GoogleIcon />
                                </span>
                                <span>{t.auth.googleBtn}</span>
                            </a>

                            {isPasskeySupported() && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className="w-full"
                                    loading={passkeyBusy}
                                    onClick={handlePasskeyLogin}
                                >
                                    <KeyRound className="h-4 w-4 text-dark-green" aria-hidden="true" />
                                    <span>{passkeyBusy ? t.auth.passkeyLoading : t.auth.passkeyBtn}</span>
                                </Button>
                            )}

                            {passkeyError && null}

                            <div className="relative flex items-center py-1">
                                <div className="grow border-t border-grey-border" />
                                <span className="mx-3 text-xs uppercase text-grey">{t.auth.orDivider}</span>
                                <div className="grow border-t border-grey-border" />
                            </div>

                            <form onSubmit={handleLoginSubmit} className="space-y-4">
                                <Input
                                    id="login"
                                    type="text"
                                    label={t.auth.loginLabel}
                                    required
                                    value={loginForm.data.login}
                                    onChange={(e) => loginForm.setData('login', e.target.value)}
                                    error={loginForm.errors.login}
                                    placeholder={t.auth.loginPlaceholder}
                                    autoComplete="username webauthn"
                                />

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label htmlFor="password" className="block text-sm font-medium text-dark-green">
                                            {t.auth.passwordLabel}
                                            <span className="ml-1 text-terracotta">*</span>
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => switchMode('forgot')}
                                            className="text-xs font-medium text-grey hover:text-dark-green hover:underline cursor-pointer"
                                        >
                                            {t.auth.forgotPasswordLink}
                                        </button>
                                    </div>
                                    <Input
                                        id="password"
                                        type="password"
                                        required
                                        value={loginForm.data.password}
                                        onChange={(e) => loginForm.setData('password', e.target.value)}
                                        error={loginForm.errors.password}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                    />
                                </div>

                                <Checkbox
                                    label={<span className="text-xs text-grey">{t.auth.rememberMe}</span>}
                                    checked={loginForm.data.remember}
                                    onChange={(checked) => loginForm.setData('remember', checked)}
                                />

                                <Button type="submit" variant="terracotta" className="w-full" loading={loginForm.processing}>
                                    {t.auth.submitBtn}
                                </Button>
                            </form>

                            <p className="pt-2 text-center text-xs text-grey">
                                {t.auth.noAccount}{' '}
                                <button
                                    type="button"
                                    onClick={() => switchMode('register')}
                                    className="font-semibold text-dark-green underline-offset-4 hover:underline cursor-pointer"
                                >
                                    {t.auth.tabRegister}
                                </button>
                            </p>
                        </div>
                    )}

                    {mode === 'register' && (
                        <div className="mt-7 space-y-4">
                            <a
                                href="/auth/google"
                                className="inline-flex h-10.5 w-full items-center justify-center gap-2.5 rounded-[12px] border border-[#0F2B24] bg-gradient-to-b from-[#1E4F43] to-[#14372E] px-5 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:from-[#245D4F] hover:to-[#173F35] active:scale-[0.98]"
                            >
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
                                    <GoogleIcon />
                                </span>
                                <span>{t.auth.googleBtn}</span>
                            </a>

                            <div className="relative flex items-center py-0.5">
                                <div className="grow border-t border-grey-border" />
                                <span className="mx-3 text-xs uppercase text-grey">{t.auth.orDivider}</span>
                                <div className="grow border-t border-grey-border" />
                            </div>

                            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                                <Input
                                    id="reg-name"
                                    type="text"
                                    label={t.auth.nameLabel}
                                    required
                                    value={registerForm.data.name}
                                    onChange={(e) => registerForm.setData('name', e.target.value)}
                                    error={registerForm.errors.name}
                                    placeholder={t.auth.namePlaceholder}
                                    autoComplete="name"
                                />

                                <Input
                                    id="reg-username"
                                    type="text"
                                    label={t.auth.usernameLabel}
                                    required
                                    value={registerForm.data.username}
                                    onChange={(e) => registerForm.setData('username', e.target.value)}
                                    error={registerForm.errors.username}
                                    placeholder={t.auth.usernamePlaceholder}
                                    autoComplete="username"
                                />

                                <Input
                                    id="reg-email"
                                    type="email"
                                    label={t.auth.emailLabel}
                                    required
                                    value={registerForm.data.email}
                                    onChange={(e) => registerForm.setData('email', e.target.value)}
                                    error={registerForm.errors.email}
                                    placeholder={t.auth.emailPlaceholder}
                                    autoComplete="email"
                                />

                                <Input
                                    id="reg-password"
                                    type="password"
                                    label={t.auth.passwordLabel}
                                    required
                                    value={registerForm.data.password}
                                    onChange={(e) => registerForm.setData('password', e.target.value)}
                                    error={registerForm.errors.password}
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                />

                                <Input
                                    id="reg-password-confirm"
                                    type="password"
                                    label={t.auth.confirmPasswordLabel}
                                    required
                                    value={registerForm.data.password_confirmation}
                                    onChange={(e) => registerForm.setData('password_confirmation', e.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                />

                                <div>
                                    <label
                                        htmlFor="reg-avatar"
                                        className="mb-1.5 block text-xs font-semibold text-dark-green"
                                    >
                                        {locale === 'id'
                                            ? 'Foto Profil (Opsional)'
                                            : 'Profile Photo (Optional)'}
                                    </label>
                                    <input
                                        id="reg-avatar"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={(e) =>
                                            registerForm.setData('avatar', e.target.files?.[0] ?? null)
                                        }
                                        className="block w-full rounded-xl border border-grey-border bg-white px-3 py-2 text-xs text-dark-green file:mr-3 file:rounded-lg file:border-0 file:bg-ivory file:px-3 file:py-1 file:text-xs file:font-semibold file:text-dark-green"
                                    />
                                    {registerForm.errors.avatar && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {registerForm.errors.avatar}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" variant="terracotta" className="w-full" loading={registerForm.processing}>
                                    {t.auth.registerBtn}
                                </Button>
                            </form>

                            <p className="pt-2 text-center text-xs text-grey">
                                {t.auth.hasAccount}{' '}
                                <button
                                    type="button"
                                    onClick={() => switchMode('login')}
                                    className="font-semibold text-dark-green underline-offset-4 hover:underline cursor-pointer"
                                >
                                    {t.auth.tabLogin}
                                </button>
                            </p>
                        </div>
                    )}

                    {mode === 'forgot' && (
                        <div className="mt-7 space-y-4">
                            <form onSubmit={handleForgotSubmit} className="space-y-4">
                                <Input
                                    id="forgot-email"
                                    type="email"
                                    label={t.auth.emailLabel}
                                    required
                                    value={forgotForm.data.email}
                                    onChange={(e) => forgotForm.setData('email', e.target.value)}
                                    error={forgotForm.errors.email}
                                    placeholder={t.auth.emailPlaceholder}
                                    autoComplete="email"
                                />

                                <Button type="submit" variant="terracotta" className="w-full" loading={forgotForm.processing}>
                                    {t.auth.forgotBtn}
                                </Button>
                            </form>

                            <p className="pt-2 text-center text-xs text-grey">
                                <button
                                    type="button"
                                    onClick={() => switchMode('login')}
                                    className="font-semibold text-dark-green underline-offset-4 hover:underline cursor-pointer"
                                >
                                    {t.auth.backToLogin}
                                </button>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Visual Showcase Panel */}
            <div className="hidden p-4 lg:col-span-6 lg:flex">
                <div className="relative flex w-full flex-col justify-end overflow-hidden rounded-2xl bg-dark-green-900">
                    <img
                        src="/images/main.jpeg"
                        alt="Masjid Missi Islam Majalengka"
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />

                    <div className="relative z-10 flex items-end justify-between gap-4 p-8 text-white">
                        <div className="space-y-1.5">
                            <p className="text-sm font-semibold">{currentSlide.name}</p>
                            <p className="text-sm text-white/80">{currentSlide.caption}</p>
                            <div className="flex items-center gap-1.5 pt-2">
                                {slides.map((s, idx) => (
                                    <button
                                        key={s.name}
                                        type="button"
                                        onClick={() => setSlide(idx)}
                                        aria-label={s.name}
                                        className={`h-1 rounded-full transition-all cursor-pointer ${
                                            idx === slide ? 'w-8 bg-white' : 'w-4 bg-white/35'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => setSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                                aria-label="Previous"
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:bg-white/20 cursor-pointer"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setSlide((prev) => (prev + 1) % slides.length)}
                                aria-label="Next"
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:bg-white/20 cursor-pointer"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
