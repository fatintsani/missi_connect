import React, { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Camera, Save, Trash2, User as UserIcon } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';

interface ProfileEditProps {
    profileUser: {
        id: number;
        name: string;
        username: string | null;
        email: string;
        avatar: string | null;
        roles: string[];
        is_admin: boolean;
    };
}

export default function ProfileEdit({ profileUser }: ProfileEditProps) {
    const { t } = useI18n();
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const form = useForm<{
        name: string;
        username: string;
        avatar: File | null;
        remove_avatar: boolean;
    }>({
        name: profileUser.name,
        username: profileUser.username || '',
        avatar: null,
        remove_avatar: false,
    });

    const displayedAvatar = useMemo(() => {
        if (form.data.remove_avatar) return null;
        return previewUrl || profileUser.avatar;
    }, [form.data.remove_avatar, previewUrl, profileUser.avatar]);

    const initials = profileUser.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const handleFileChange = (file: File | null) => {
        form.setData('avatar', file);
        form.setData('remove_avatar', false);
        if (file) {
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            setPreviewUrl(null);
        }
    };

    const handleRemovePhoto = () => {
        setPreviewUrl(null);
        form.setData('avatar', null);
        form.setData('remove_avatar', true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setPreviewUrl(null);
                form.setData('avatar', null);
                form.setData('remove_avatar', false);
                router.reload({ only: ['auth'] });
            },
        });
    };

    const content = (
        <div className="space-y-6">
            {profileUser.is_admin ? (
                <AdminPageHeader
                    title={t.profile.title}
                    description={t.profile.subtitle}
                />
            ) : (
                <div className="flex flex-col gap-2 rounded-xl border border-[#A8C5AE]/65 bg-gradient-to-r from-[#EAF2EC] via-[#F2F7F3] to-[#F7F3E8] px-5 py-4">
                    <h1 className="text-xl font-bold tracking-tight text-[#173F35]">
                        {t.profile.title}
                    </h1>
                    <p className="text-xs leading-relaxed text-[#4A5D56] sm:text-[13px]">
                        {t.profile.subtitle}
                    </p>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                {/* Left Column: Avatar Preview & Upload */}
                <Card className="p-6 lg:col-span-4 space-y-5">
                    <div className="flex flex-col items-center text-center">
                        <div className="relative">
                            {displayedAvatar ? (
                                <img
                                    src={displayedAvatar}
                                    alt={profileUser.name}
                                    referrerPolicy="no-referrer"
                                    className="h-28 w-28 rounded-full border-2 border-[#A8C5AE] object-cover shadow-xs"
                                />
                            ) : (
                                <span className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#A8C5AE] bg-dark-green text-2xl font-bold text-ivory">
                                    {initials || <UserIcon className="h-10 w-10" />}
                                </span>
                            )}
                            <label
                                title={t.profile.choosePhoto}
                                aria-label={t.profile.choosePhoto}
                                className="absolute right-0 bottom-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-dark-green text-white shadow-sm transition-transform hover:scale-105"
                            >
                                <Camera className="h-4 w-4" />
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                                />
                            </label>
                        </div>

                        <h2 className="mt-4 text-base font-bold text-dark-green">
                            {profileUser.name}
                        </h2>
                        <p className="text-xs text-grey">{profileUser.email}</p>

                        {profileUser.roles.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
                                {profileUser.roles.map((r) => (
                                    <Badge key={r} variant="soft-green">
                                        {r}
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-2 border-t border-grey-border pt-4">
                        <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-grey-border bg-white px-4 py-2.5 text-xs font-semibold text-dark-green transition-colors hover:bg-ivory">
                            <Camera className="h-3.5 w-3.5" />
                            <span>{t.profile.uploadNew}</span>
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                            />
                        </label>

                        {displayedAvatar && (
                            <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                onClick={handleRemovePhoto}
                                className="w-full"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{t.profile.removePhoto}</span>
                            </Button>
                        )}

                        {form.errors.avatar && (
                            <p className="text-xs text-red-600">{form.errors.avatar}</p>
                        )}
                        <p className="text-center text-[11px] text-grey">{t.profile.photoHint}</p>
                    </div>
                </Card>

                {/* Right Column: Profile Details Form */}
                <Card className="p-6 lg:col-span-8">
                    <form onSubmit={submit} className="space-y-4">
                        <Input
                            id="profile-name"
                            label={t.profile.fullName}
                            required
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            error={form.errors.name}
                        />

                        <Input
                            id="profile-username"
                            label={t.profile.username}
                            value={form.data.username}
                            onChange={(e) => form.setData('username', e.target.value)}
                            placeholder={t.profile.usernamePlaceholder}
                            error={form.errors.username}
                        />

                        <Input
                            id="profile-email"
                            label={t.profile.email}
                            value={profileUser.email}
                            disabled
                        />

                        <div className="flex justify-end border-t border-grey-border pt-4">
                            <Button
                                type="submit"
                                variant="primary"
                                loading={form.processing}
                            >
                                <Save className="h-4 w-4" />
                                <span>{t.profile.saveChanges}</span>
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );

    if (profileUser.is_admin) {
        return (
            <AdminLayout title={t.profile.headTitle}>
                <Head title={`${t.profile.headTitle} | MissiConnect`} />
                {content}
            </AdminLayout>
        );
    }

    return (
        <PublicLayout>
            <Head title={`${t.profile.headTitle} | MissiConnect`} />
            <section className="py-6 lg:py-10">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">{content}</div>
            </section>
        </PublicLayout>
    );
}
