import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    Compass,
    FileEdit,
    HeartHandshake,
    Image as ImageIcon,
    KeyRound,
    Mail,
    Settings,
    Trash2,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useI18n } from '@/i18n';
import { isPasskeySupported, registerPasskey } from '@/lib/passkey';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { SharedProps } from '@/types';

interface OverviewProps {
    stats: {
        publishedPrograms: number;
        totalPrograms: number;
        upcomingEvents: number;
        activeCampaigns: number;
        verifiedDonationsTotal: number;
        publishedGalleries: number;
        publishedPages: number;
        enabledSections: number;
        unreadMessages: number;
    };
    recentLogs: {
        id: number;
        action: string;
        description: string;
        created_at: string;
        user?: { name: string } | null;
    }[];
    recentMessages: {
        id: number;
        name: string;
        subject: string;
        status: string;
        created_at: string;
    }[];
}

export default function Overview({ stats, recentLogs, recentMessages }: OverviewProps) {
    const { locale, t } = useI18n();
    const { auth } = usePage<SharedProps>().props;
    const [passkeyBusy, setPasskeyBusy] = useState(false);
    const [passkeyNotice, setPasskeyNotice] = useState<string | null>(null);

    const handleRegisterPasskey = async () => {
        setPasskeyNotice(null);
        setPasskeyBusy(true);
        try {
            await registerPasskey();
            setPasskeyNotice(locale === 'id' ? 'Passkey berhasil ditambahkan.' : 'Passkey added.');
            router.reload({ only: ['auth'] });
        } catch (err) {
            setPasskeyNotice(err instanceof Error ? err.message : 'Failed.');
        } finally {
            setPasskeyBusy(false);
        }
    };

    const handleDeletePasskey = async (id: number) => {
        const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
        const token = match ? decodeURIComponent(match[1]) : '';
        await fetch(`/passkeys/${id}`, {
            method: 'DELETE',
            headers: { 'X-XSRF-TOKEN': token, Accept: 'application/json' },
        });
        router.reload({ only: ['auth'] });
    };

    const cards = [
        { label: t.admin.statPublishedPrograms, value: `${stats.publishedPrograms} / ${stats.totalPrograms}`, icon: Compass, href: '/admin/programs' },
        { label: t.admin.statUpcomingEvents, value: stats.upcomingEvents, icon: CalendarDays, href: '/admin/events' },
        { label: t.admin.statVerifiedDonations, value: formatCurrencyIDR(stats.verifiedDonationsTotal), icon: HeartHandshake, href: '/admin/roadmap/donations' },
        { label: t.admin.statNewMessages, value: stats.unreadMessages, icon: Mail, href: '/admin/cms' },
        { label: t.admin.statEnabledSections, value: stats.enabledSections, icon: FileEdit, href: '/admin/cms' },
        { label: t.admin.statPublishedGalleries, value: stats.publishedGalleries, icon: ImageIcon, href: '/admin/galleries' },
    ];

    return (
        <AdminLayout title={t.admin.overviewTitle}>
            <Head title={`${t.admin.overviewTitle} | MissiConnect Admin`} />

            <div className="space-y-8">
                <div className="flex flex-col gap-3 rounded-xl border border-grey-border bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Badge variant="soft-green">{t.admin.phase1Badge}</Badge>
                        <h2 className="mt-2 text-xl font-bold text-dark-green">
                            {t.admin.welcomeTitle}
                        </h2>
                        <p className="mt-1 text-sm text-grey">
                            {t.admin.welcomeDesc}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button href="/admin/cms" variant="primary" size="sm">
                            <FileEdit className="h-4 w-4" />
                            <span>{t.admin.manageWebsite}</span>
                        </Button>
                        <Button href="/admin/settings" variant="outline" size="sm">
                            <Settings className="h-4 w-4" />
                            <span>{t.admin.settings}</span>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {cards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <Link key={card.label} href={card.href} className="block">
                                <Card className="p-5 hover:border-dark-green">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-grey">
                                            {card.label}
                                        </span>
                                        <Icon className="h-4 w-4 text-terracotta" />
                                    </div>
                                    <p className="mt-3 text-2xl font-bold text-dark-green">{card.value}</p>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card className="p-6">
                        <h3 className="text-base font-bold text-dark-green">{t.admin.recentActivity}</h3>
                        <div className="mt-4 divide-y divide-grey-border">
                            {recentLogs.length === 0 ? (
                                <p className="py-4 text-sm text-grey">{t.admin.noActivity}</p>
                            ) : (
                                recentLogs.map((log) => (
                                    <div key={log.id} className="py-3 text-sm">
                                        <p className="font-medium text-dark-green">{log.description}</p>
                                        <p className="mt-0.5 text-xs text-grey">
                                            {log.user?.name || t.common.system} · {formatDate(log.created_at, locale)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>

                    <Card className="p-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-dark-green">{t.admin.recentMessages}</h3>
                            <Link href="/admin/cms" className="text-xs font-semibold text-terracotta hover:underline">
                                {t.admin.manageAll}
                            </Link>
                        </div>
                        <div className="mt-4 divide-y divide-grey-border">
                            {recentMessages.length === 0 ? (
                                <p className="py-4 text-sm text-grey">{t.admin.noMessages}</p>
                            ) : (
                                recentMessages.map((msg) => (
                                    <div key={msg.id} className="flex items-center justify-between py-3 text-sm">
                                        <div>
                                            <p className="font-medium text-dark-green">{msg.subject}</p>
                                            <p className="text-xs text-grey">{msg.name}</p>
                                        </div>
                                        <Badge variant={msg.status === 'new' ? 'terracotta' : 'soft-green'}>
                                            {msg.status}
                                        </Badge>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

                {isPasskeySupported() && (
                    <Card className="p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-dark-green">
                                    {locale === 'id' ? 'Keamanan Passkey' : 'Passkey Security'}
                                </h3>
                                <p className="text-xs text-grey">
                                    {locale === 'id'
                                        ? 'Daftarkan perangkat ini untuk masuk tanpa kata sandi.'
                                        : 'Register this device to sign in without a password.'}
                                </p>
                            </div>
                            <Button variant="outline" size="sm" loading={passkeyBusy} onClick={handleRegisterPasskey}>
                                <KeyRound className="h-4 w-4 text-terracotta" />
                                <span>{locale === 'id' ? 'Daftarkan Passkey' : 'Register Passkey'}</span>
                            </Button>
                        </div>

                        {passkeyNotice && <p className="text-xs font-medium text-dark-green">{passkeyNotice}</p>}

                        {(auth.user?.passkeys?.length ?? 0) > 0 && (
                            <div className="divide-y divide-grey-border rounded-lg border border-grey-border">
                                {auth.user?.passkeys?.map((pk) => (
                                    <div key={pk.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                                        <span className="font-medium text-dark-green">{pk.name}</span>
                                        <button
                                            type="button"
                                            onClick={() => handleDeletePasskey(pk.id)}
                                            className="text-grey hover:text-red-700 cursor-pointer"
                                            aria-label="Remove passkey"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                )}
            </div>
        </AdminLayout>
    );
}
