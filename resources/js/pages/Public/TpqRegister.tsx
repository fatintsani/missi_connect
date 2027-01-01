import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, GraduationCap, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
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

    const highlights = isId
        ? [
              {
                  icon: BookOpen,
                  title: 'Kurikulum Berjenjang',
                  desc: 'Penempatan kelas disesuaikan kemampuan awal santri mulai dari Iqro hingga Tahsin & Tahfidz.',
              },
              {
                  icon: Clock,
                  title: 'Jadwal Sore Teratur',
                  desc: 'Kegiatan belajar dilaksanakan ba\'da Ashar dengan pendampingan langsung para ustadz & ustadzah.',
              },
              {
                  icon: Users,
                  title: 'Laporan Berkala untuk Wali',
                  desc: 'Kehadiran dan perkembangan bacaan santri dapat dipantau langsung melalui Portal Wali.',
              },
          ]
        : [
              {
                  icon: BookOpen,
                  title: 'Structured Curriculum',
                  desc: 'Placement tailored to each student\'s current reading level, from Iqro to Tahsin & Tahfidz.',
              },
              {
                  icon: Clock,
                  title: 'Consistent Afternoon Schedule',
                  desc: 'Classes run every afternoon after Asr guided directly by our TPQ teachers.',
              },
              {
                  icon: Users,
                  title: 'Regular Parent Reports',
                  desc: 'Attendance and Qur\'an reading progress can be monitored through the Parent Portal.',
              },
          ];

    return (
        <PublicLayout>
            <Head title={isId ? 'Pendaftaran Santri TPQ Missi Islam' : 'TPQ Student Registration'} />

            <section className="py-10 lg:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                        {/* Left Column: Editorial Intro & Portal Link */}
                        <div className="space-y-8 lg:sticky lg:top-24 lg:col-span-4">
                            <div className="space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                                    TPQ Missi Islam Majalengka
                                </p>
                                <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                                    {isId
                                        ? 'Pendaftaran Santri Baru TPQ'
                                        : 'TPQ Student Registration'}
                                </h1>
                                <p className="text-sm leading-relaxed text-grey sm:text-base">
                                    {isId
                                        ? 'Lengkapi data calon santri dan wali santri untuk penempatan kelas yang sesuai.'
                                        : 'Provide student and parent/guardian information for class placement.'}
                                </p>
                            </div>

                            <div className="space-y-5 border-t border-grey-border pt-6">
                                {highlights.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div key={item.title} className="flex items-start gap-3.5">
                                            <Icon
                                                className="mt-0.5 h-5 w-5 shrink-0 text-terracotta"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <h2 className="text-sm font-bold text-dark-green">
                                                    {item.title}
                                                </h2>
                                                <p className="mt-0.5 text-xs leading-relaxed text-grey">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="border-t border-grey-border pt-6">
                                <p className="text-xs font-medium text-grey">
                                    {isId
                                        ? 'Sudah terdaftar sebagai wali santri atau pengajar?'
                                        : 'Already registered as a parent or teacher?'}
                                </p>
                                <Link
                                    href="/tpq/portal"
                                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-dark-green transition-colors hover:text-terracotta"
                                >
                                    <span>
                                        {isId
                                            ? 'Masuk Portal Wali & Pengajar'
                                            : 'Open Parent & Teacher Portal'}
                                    </span>
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </div>
                        </div>

                        {/* Right Column: Full-Width Registration Form */}
                        <div className="lg:col-span-8">
                            <form
                                onSubmit={submit}
                                className="space-y-8 rounded-2xl border border-grey-border bg-white p-6 sm:p-8"
                            >
                                <div className="space-y-5">
                                    <div className="border-b border-grey-border pb-3">
                                        <h2 className="text-sm font-bold text-dark-green">
                                            {isId ? 'Data Calon Santri' : 'Student Information'}
                                        </h2>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Input
                                            label={isId ? 'Nama Lengkap Santri' : 'Student Full Name'}
                                            required
                                            value={form.data.student_name}
                                            onChange={(e) =>
                                                form.setData('student_name', e.target.value)
                                            }
                                            error={form.errors.student_name}
                                        />
                                        <Input
                                            label={isId ? 'Nama Panggilan' : 'Nickname'}
                                            value={form.data.nickname}
                                            onChange={(e) =>
                                                form.setData('nickname', e.target.value)
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-3">
                                        <Select
                                            label={isId ? 'Jenis Kelamin' : 'Gender'}
                                            value={form.data.gender}
                                            onChange={(e) => form.setData('gender', e.target.value)}
                                        >
                                            <option value="L">
                                                {isId ? 'Laki-laki' : 'Male'}
                                            </option>
                                            <option value="P">
                                                {isId ? 'Perempuan' : 'Female'}
                                            </option>
                                        </Select>
                                        <Input
                                            type="date"
                                            label={isId ? 'Tanggal Lahir' : 'Birth Date'}
                                            required
                                            value={form.data.birth_date}
                                            onChange={(e) =>
                                                form.setData('birth_date', e.target.value)
                                            }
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

                                <div className="space-y-5 border-t border-grey-border pt-6">
                                    <div className="border-b border-grey-border pb-3">
                                        <h2 className="text-sm font-bold text-dark-green">
                                            {isId
                                                ? 'Data Orang Tua / Wali'
                                                : 'Parent / Guardian Information'}
                                        </h2>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Input
                                            label={
                                                isId
                                                    ? 'Nama Orang Tua / Wali'
                                                    : 'Parent / Guardian Name'
                                            }
                                            required
                                            value={form.data.parent_name}
                                            onChange={(e) =>
                                                form.setData('parent_name', e.target.value)
                                            }
                                            error={form.errors.parent_name}
                                        />
                                        <Select
                                            label={isId ? 'Hubungan' : 'Relationship'}
                                            value={form.data.relationship}
                                            onChange={(e) =>
                                                form.setData('relationship', e.target.value)
                                            }
                                        >
                                            <option value="Ayah">Ayah</option>
                                            <option value="Ibu">Ibu</option>
                                            <option value="Wali">Wali</option>
                                        </Select>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Input
                                            type="tel"
                                            label={
                                                isId ? 'Nomor WhatsApp Aktif' : 'WhatsApp Number'
                                            }
                                            required
                                            value={form.data.parent_phone}
                                            onChange={(e) =>
                                                form.setData('parent_phone', e.target.value)
                                            }
                                            error={form.errors.parent_phone}
                                        />
                                        <Input
                                            type="email"
                                            label={
                                                isId
                                                    ? 'Email Aktif (untuk pengiriman akun)'
                                                    : 'Active Email (for account credentials)'
                                            }
                                            required
                                            placeholder={
                                                isId
                                                    ? 'email@contoh.com'
                                                    : 'email@example.com'
                                            }
                                            value={form.data.parent_email}
                                            onChange={(e) =>
                                                form.setData('parent_email', e.target.value)
                                            }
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

                                <div className="flex flex-col-reverse gap-4 border-t border-grey-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                                    <Link
                                        href="/tpq"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                                    >
                                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                        <span>
                                            {isId ? 'Kembali ke TPQ Missi' : 'Back to TPQ Missi'}
                                        </span>
                                    </Link>

                                    <Button
                                        type="submit"
                                        variant="terracotta"
                                        size="lg"
                                        loading={form.processing}
                                        className="sm:min-w-56"
                                    >
                                        <GraduationCap className="h-4 w-4" />
                                        <span>
                                            {isId
                                                ? 'Kirim Pendaftaran Santri'
                                                : 'Submit TPQ Registration'}
                                        </span>
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
