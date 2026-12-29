import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, GraduationCap } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useI18n } from '@/i18n';
import type { SharedProps } from '@/types';

export default function TpqRegister({ levels }: { levels: string[] }) {
    const { locale } = useI18n();
    const { flash } = usePage<SharedProps>().props;
    const isId = locale === 'id';

    const form = useForm({
        student_name: '',
        nickname: '',
        gender: 'L',
        birth_date: '',
        level: levels[0] || 'Iqro 1-3',
        notes: '',
        parent_name: '',
        parent_phone: '',
        parent_email: '',
        relationship: 'Orang Tua',
        address: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/tpq/register', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <PublicLayout>
            <Head title={isId ? 'Pendaftaran Santri TPQ Missi Islam' : 'TPQ Student Registration'} />

            <section className="py-8 lg:py-12">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-6 flex items-center justify-between">
                        <Link
                            href="/tpq"
                            className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>{isId ? 'Kembali ke TPQ Missi' : 'Back to TPQ Missi'}</span>
                        </Link>
                        <Link
                            href="/tpq/portal"
                            className="text-xs font-semibold text-terracotta hover:underline"
                        >
                            {isId ? 'Masuk Portal Wali & Pengajar →' : 'Parent & Teacher Portal →'}
                        </Link>
                    </div>

                    <SectionHeader
                        eyebrow="TPQ Missi Islam Majalengka"
                        title={
                            isId
                                ? 'Pendaftaran Santri Baru TPQ'
                                : 'TPQ Student Registration'
                        }
                        subtitle={
                            isId
                                ? 'Lengkapi data calon santri dan wali santri untuk penempatan kelas yang sesuai.'
                                : 'Provide student and parent/guardian information for class placement.'
                        }
                    />

                    {flash.success && (
                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-soft-green bg-soft-green/20 p-4 text-sm text-dark-green">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-dark-green" />
                            <p className="font-medium">{flash.success}</p>
                        </div>
                    )}

                    <form
                        onSubmit={submit}
                        className="mt-6 rounded-2xl border border-grey-border bg-white p-6 sm:p-8 space-y-6"
                    >
                        <div className="space-y-4">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-grey">
                                {isId ? 'Data Calon Santri' : 'Student Information'}
                            </h2>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label={isId ? 'Nama Lengkap Santri' : 'Student Full Name'}
                                    required
                                    value={form.data.student_name}
                                    onChange={(e) => form.setData('student_name', e.target.value)}
                                    error={form.errors.student_name}
                                />
                                <Input
                                    label={isId ? 'Nama Panggilan' : 'Nickname'}
                                    value={form.data.nickname}
                                    onChange={(e) => form.setData('nickname', e.target.value)}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <Select
                                    label={isId ? 'Jenis Kelamin' : 'Gender'}
                                    value={form.data.gender}
                                    onChange={(e) => form.setData('gender', e.target.value)}
                                >
                                    <option value="L">{isId ? 'Laki-laki' : 'Male'}</option>
                                    <option value="P">{isId ? 'Perempuan' : 'Female'}</option>
                                </Select>
                                <Input
                                    type="date"
                                    label={isId ? 'Tanggal Lahir' : 'Birth Date'}
                                    required
                                    value={form.data.birth_date}
                                    onChange={(e) => form.setData('birth_date', e.target.value)}
                                    error={form.errors.birth_date}
                                />
                                <Select
                                    label={isId ? 'Jenjang / Kemampuan Awal' : 'Level'}
                                    value={form.data.level}
                                    onChange={(e) => form.setData('level', e.target.value)}
                                >
                                    {levels.map((lvl) => (
                                        <option key={lvl} value={lvl}>
                                            {lvl}
                                        </option>
                                    ))}
                                </Select>
                            </div>

                            <Textarea
                                label={
                                    isId
                                        ? 'Catatan Khusus / Riwayat Belajar (Opsional)'
                                        : 'Notes / Prior Learning'
                                }
                                rows={2}
                                value={form.data.notes}
                                onChange={(e) => form.setData('notes', e.target.value)}
                            />
                        </div>

                        <div className="space-y-4 border-t border-grey-border pt-6">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-grey">
                                {isId ? 'Data Orang Tua / Wali' : 'Parent / Guardian Information'}
                            </h2>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label={isId ? 'Nama Orang Tua / Wali' : 'Parent / Guardian Name'}
                                    required
                                    value={form.data.parent_name}
                                    onChange={(e) => form.setData('parent_name', e.target.value)}
                                    error={form.errors.parent_name}
                                />
                                <Select
                                    label={isId ? 'Hubungan' : 'Relationship'}
                                    value={form.data.relationship}
                                    onChange={(e) => form.setData('relationship', e.target.value)}
                                >
                                    <option value="Ayah">Ayah</option>
                                    <option value="Ibu">Ibu</option>
                                    <option value="Wali">Wali</option>
                                </Select>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    type="tel"
                                    label={isId ? 'Nomor WhatsApp Aktif' : 'WhatsApp Number'}
                                    required
                                    value={form.data.parent_phone}
                                    onChange={(e) => form.setData('parent_phone', e.target.value)}
                                    error={form.errors.parent_phone}
                                />
                                <Input
                                    type="email"
                                    label="Email (Opsional)"
                                    value={form.data.parent_email}
                                    onChange={(e) => form.setData('parent_email', e.target.value)}
                                    error={form.errors.parent_email}
                                />
                            </div>

                            <Textarea
                                label={isId ? 'Alamat Lengkap' : 'Home Address'}
                                required
                                rows={2}
                                value={form.data.address}
                                onChange={(e) => form.setData('address', e.target.value)}
                                error={form.errors.address}
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="terracotta"
                            className="w-full"
                            loading={form.processing}
                        >
                            <GraduationCap className="h-4 w-4" />
                            <span>
                                {isId ? 'Kirim Pendaftaran Santri' : 'Submit TPQ Registration'}
                            </span>
                        </Button>
                    </form>
                </div>
            </section>
        </PublicLayout>
    );
}
