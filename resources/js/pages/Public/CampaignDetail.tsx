import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    HeartHandshake,
    Info,
    Landmark,
    QrCode,
    ShieldCheck,
    Upload,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Button } from '@/components/ui/Button';
import { Checkbox, FileUpload, Input, Select, Textarea } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { Campaign, CampaignUpdate } from '@/types';

interface RecentDonor {
    id: number;
    display_name: string;
    amount: number;
    verified_at: string | null;
    notes: string | null;
}

interface CampaignDetailProps {
    campaign: Campaign & {
        updates?: CampaignUpdate[];
        verified_donations_count?: number;
    };
    recentDonors: RecentDonor[];
}

const AMOUNT_PRESETS = [50000, 100000, 250000, 500000, 1000000];

export default function CampaignDetail({ campaign, recentDonors }: CampaignDetailProps) {
    const { locale } = useI18n();
    const isId = locale === 'id';

    const pct =
        campaign.target_amount > 0
            ? Math.min(100, Math.round((campaign.verified_amount / campaign.target_amount) * 100))
            : 0;

    const form = useForm<{
        donor_name: string;
        donor_email: string;
        donor_phone: string;
        is_anonymous: boolean;
        amount: string;
        payment_method: 'qris' | 'bank_transfer' | 'cash';
        payment_reference: string;
        notes: string;
        evidence_file: File | null;
    }>({
        donor_name: '',
        donor_email: '',
        donor_phone: '',
        is_anonymous: false,
        amount: '100000',
        payment_method: 'qris',
        payment_reference: '',
        notes: '',
        evidence_file: null,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (campaign.status !== 'active') return;
        form.post(`/contribute/${campaign.slug}/donate`, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <PublicLayout>
            <Head title={`${campaign.title} | MissiConnect`} />

            <section className="py-10 lg:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                        {/* Left Column: Campaign Info, Progress, Updates, Verified Donors */}
                        <div className="space-y-8 lg:col-span-7">
                            <Reveal>
                                <div className="space-y-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant="soft-green">{campaign.category}</Badge>
                                        <Badge
                                            variant={
                                                campaign.status === 'active'
                                                    ? 'dark-green'
                                                    : 'outline'
                                            }
                                        >
                                            {campaign.status === 'active'
                                                ? isId
                                                    ? 'Kampanye Aktif'
                                                    : 'Active Campaign'
                                                : isId
                                                  ? 'Selesai'
                                                  : 'Completed'}
                                        </Badge>
                                    </div>

                                    <h1 className="text-3xl font-bold tracking-tight text-dark-green sm:text-4xl">
                                        {campaign.title}
                                    </h1>

                                    {campaign.cover_image && (
                                        <div className="overflow-hidden rounded-2xl border border-grey-border bg-ivory-dark">
                                            <img
                                                src={campaign.cover_image}
                                                alt={campaign.title}
                                                className="aspect-[16/9] w-full object-cover"
                                            />
                                        </div>
                                    )}

                                    <RichTextContent
                                        html={campaign.summary}
                                        className="text-base leading-relaxed text-dark-green/90"
                                    />
                                </div>

                                {/* Progress Card */}
                                <div className="mt-6 rounded-2xl border border-grey-border bg-white p-6 space-y-4">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <div>
                                            <p className="text-xs font-medium text-grey">
                                                {isId
                                                    ? 'Dana Terverifikasi Terkumpul'
                                                    : 'Verified Funds Collected'}
                                            </p>
                                            <p className="mt-1 text-2xl font-bold text-dark-green sm:text-3xl">
                                                {formatCurrencyIDR(campaign.verified_amount)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-grey">
                                                {isId ? 'Target' : 'Target'}{' '}
                                                <span className="font-semibold text-dark-green">
                                                    {formatCurrencyIDR(campaign.target_amount)}
                                                </span>
                                            </p>
                                            <p className="mt-0.5 text-xs font-semibold text-terracotta">
                                                {pct}% {isId ? 'tercapai' : 'funded'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-dark">
                                        <div
                                            className="h-full rounded-full bg-dark-green transition-all"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between text-xs text-grey">
                                        <span className="inline-flex items-center gap-1.5">
                                            <ShieldCheck className="h-4 w-4 text-dark-green" />
                                            <span>
                                                {isId
                                                    ? 'Hanya donasi terverifikasi yang dihitung ke total publik.'
                                                    : 'Only verified donations count toward public totals.'}
                                            </span>
                                        </span>
                                        <span className="font-semibold text-dark-green">
                                            {campaign.verified_donations_count ?? 0}{' '}
                                            {isId ? 'donatur' : 'donors'}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3">
                                    <h2 className="text-xl font-bold text-dark-green">
                                        {isId ? 'Tentang Kampanye' : 'About This Campaign'}
                                    </h2>
                                    <RichTextContent
                                        html={campaign.description}
                                        className="text-base leading-relaxed text-grey"
                                    />
                                </div>

                                {/* Campaign Updates */}
                                <div className="mt-8 space-y-4 border-t border-grey-border pt-6">
                                    <h2 className="text-lg font-bold text-dark-green">
                                        {isId ? 'Kabar Penyaluran & Progres' : 'Campaign Updates'}
                                    </h2>
                                    {(!campaign.updates || campaign.updates.length === 0) ? (
                                        <p className="text-sm text-grey">
                                            {isId
                                                ? 'Belum ada pembaruan penyaluran yang dipublikasikan.'
                                                : 'No campaign updates published yet.'}
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            {campaign.updates.map((upd) => (
                                                <div
                                                    key={upd.id}
                                                    className="rounded-xl border border-grey-border bg-white p-4 space-y-1.5"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <h3 className="text-sm font-bold text-dark-green">
                                                            {upd.title}
                                                        </h3>
                                                        {upd.published_at && (
                                                            <span className="text-xs text-grey">
                                                                {formatDate(
                                                                    upd.published_at,
                                                                    locale,
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <RichTextContent
                                                        html={upd.content}
                                                        className="text-sm leading-relaxed text-grey"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Recent Verified Donors */}
                                {recentDonors.length > 0 && (
                                    <div className="mt-8 space-y-4 border-t border-grey-border pt-6">
                                        <h2 className="text-lg font-bold text-dark-green">
                                            {isId
                                                ? 'Donatur Terverifikasi Terbaru'
                                                : 'Recent Verified Donors'}
                                        </h2>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {recentDonors.map((donor) => (
                                                <div
                                                    key={donor.id}
                                                    className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-4 transition-colors hover:bg-emerald-50"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-sm font-bold text-dark-green">
                                                            {donor.display_name}
                                                        </p>
                                                        <span className="shrink-0 rounded-full border border-emerald-300/70 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                                            {formatCurrencyIDR(donor.amount)}
                                                        </span>
                                                    </div>
                                                    {donor.notes && (
                                                        <p className="mt-1.5 text-xs text-dark-green/80 line-clamp-2">
                                                            "{donor.notes}"
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-grey-border pt-6">
                                    <Link
                                        href="/contribute"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-grey transition-colors hover:text-dark-green"
                                    >
                                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                        <span>
                                            {isId ? 'Kembali ke Daftar Kampanye' : 'Back to Campaigns'}
                                        </span>
                                    </Link>
                                    <Link
                                        href="/donations/track"
                                        className="text-sm font-semibold text-terracotta hover:underline"
                                    >
                                        {isId ? 'Lacak Status Donasi →' : 'Track Donation Status →'}
                                    </Link>
                                </div>
                            </Reveal>
                        </div>

                        {/* Right Column: Payment Instructions & Donation Confirmation Form */}
                        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
                            <Reveal delay={0.06}>
                                {/* QRIS & Bank Info */}
                                <div className="rounded-2xl border border-grey-border bg-white p-6 space-y-5">
                                    <div className="flex items-center gap-2.5">
                                        <QrCode className="h-5 w-5 text-terracotta" />
                                        <h2 className="text-base font-bold text-dark-green">
                                            {isId
                                                ? 'Instruksi Pembayaran (QRIS & Transfer)'
                                                : 'Payment Instructions'}
                                        </h2>
                                    </div>

                                    {campaign.qris_image ? (
                                        <div className="overflow-hidden rounded-xl border border-grey-border bg-ivory/40 p-3 text-center">
                                            <img
                                                src={campaign.qris_image}
                                                alt={`QRIS ${campaign.title}`}
                                                className="mx-auto max-h-56 rounded-lg object-contain"
                                            />
                                            <p className="mt-2 text-xs text-grey">
                                                {isId
                                                    ? 'Scan QRIS resmi Masjid Missi Islam Majalengka.'
                                                    : 'Scan official Masjid Missi Islam QRIS.'}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3 rounded-xl border border-grey-border bg-ivory/50 p-4">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-soft-green/35 text-dark-green">
                                                <QrCode className="h-6 w-6" />
                                            </div>
                                            <p className="text-xs leading-relaxed text-grey">
                                                {isId
                                                    ? 'QRIS Masjid Missi Islam tersedia di loket masjid dan dapat dikonfirmasi melalui formulir di bawah ini.'
                                                    : 'QRIS is available at the mosque desk and can be confirmed below.'}
                                            </p>
                                        </div>
                                    )}

                                    <div className="rounded-xl border border-grey-border bg-ivory/60 p-4 space-y-1.5">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-dark-green">
                                            <Landmark className="h-4 w-4 text-terracotta" />
                                            <span>
                                                {campaign.bank_info?.bank_name ||
                                                    'Bank Syariah Indonesia (BSI)'}
                                            </span>
                                        </div>
                                        <p className="font-mono text-lg font-bold tracking-wider text-dark-green">
                                            {campaign.bank_info?.account_number || '7100-2026-01'}
                                        </p>
                                        <p className="text-xs text-grey">
                                            a.n.{' '}
                                            {campaign.bank_info?.account_name ||
                                                'Yayasan Masjid Missi Islam Majalengka'}
                                        </p>
                                    </div>
                                </div>

                                {/* Confirmation Form */}
                                <div className="mt-6 rounded-2xl border border-grey-border bg-white p-6">
                                    <div className="space-y-1 border-b border-grey-border pb-4">
                                        <h2 className="text-lg font-bold text-dark-green">
                                            {isId
                                                ? 'Konfirmasi Donasi'
                                                : 'Confirm Your Donation'}
                                        </h2>
                                        <p className="text-xs text-grey">
                                            {isId
                                                ? 'Isi data setelah melakukan transfer/QRIS untuk verifikasi bendahara.'
                                                : 'Submit your transfer/QRIS details for treasurer verification.'}
                                        </p>
                                    </div>

                                    {campaign.status !== 'active' ? (
                                        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-ivory p-4 text-xs text-grey">
                                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                                            <span>
                                                {isId
                                                    ? 'Kampanye ini telah selesai dan tidak lagi menerima donasi baru.'
                                                    : 'This campaign has completed and is no longer accepting new donations.'}
                                            </span>
                                        </div>
                                    ) : (
                                        <form onSubmit={submit} className="mt-5 space-y-4">
                                            <div>
                                                <p className="mb-2 text-xs font-medium text-dark-green">
                                                    {isId ? 'Nominal Donasi (IDR)' : 'Amount (IDR)'}
                                                </p>
                                                <div className="mb-2 flex flex-wrap gap-1.5">
                                                    {AMOUNT_PRESETS.map((preset) => (
                                                        <button
                                                            key={preset}
                                                            type="button"
                                                            onClick={() =>
                                                                form.setData(
                                                                    'amount',
                                                                    String(preset),
                                                                )
                                                            }
                                                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                                                                form.data.amount === String(preset)
                                                                    ? 'border-dark-green bg-dark-green text-white'
                                                                    : 'border-grey-border bg-ivory/60 text-dark-green hover:bg-ivory'
                                                            }`}
                                                        >
                                                            {formatCurrencyIDR(preset)}
                                                        </button>
                                                    ))}
                                                </div>
                                                <Input
                                                    type="number"
                                                    min={1000}
                                                    required
                                                    value={form.data.amount}
                                                    onChange={(e) =>
                                                        form.setData('amount', e.target.value)
                                                    }
                                                    error={form.errors.amount}
                                                />
                                            </div>

                                            <Input
                                                label={isId ? 'Nama Donatur' : 'Donor Name'}
                                                required
                                                value={form.data.donor_name}
                                                onChange={(e) =>
                                                    form.setData('donor_name', e.target.value)
                                                }
                                                error={form.errors.donor_name}
                                            />

                                            <Checkbox
                                                label={
                                                    <span className="text-xs">
                                                        {isId
                                                            ? 'Tampilkan sebagai "Hamba Allah" di daftar publik'
                                                            : 'Display as "Hamba Allah" (Anonymous) publicly'}
                                                    </span>
                                                }
                                                checked={form.data.is_anonymous}
                                                onChange={(checked) =>
                                                    form.setData('is_anonymous', checked)
                                                }
                                            />

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <Input
                                                    type="email"
                                                    label="Email"
                                                    value={form.data.donor_email}
                                                    onChange={(e) =>
                                                        form.setData('donor_email', e.target.value)
                                                    }
                                                    error={form.errors.donor_email}
                                                />
                                                <Input
                                                    type="tel"
                                                    label="WhatsApp"
                                                    value={form.data.donor_phone}
                                                    onChange={(e) =>
                                                        form.setData('donor_phone', e.target.value)
                                                    }
                                                    error={form.errors.donor_phone}
                                                />
                                            </div>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <Select
                                                    label={
                                                        isId ? 'Metode Pembayaran' : 'Payment Method'
                                                    }
                                                    value={form.data.payment_method}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'payment_method',
                                                            e.target.value as
                                                                | 'qris'
                                                                | 'bank_transfer'
                                                                | 'cash',
                                                        )
                                                    }
                                                >
                                                    <option value="qris">QRIS</option>
                                                    <option value="bank_transfer">
                                                        Transfer Bank
                                                    </option>
                                                    <option value="cash">
                                                        {isId ? 'Tunai di Masjid' : 'Cash'}
                                                    </option>
                                                </Select>
                                                <Input
                                                    label={
                                                        isId
                                                            ? 'No. Referensi (Opsional)'
                                                            : 'Reference (Optional)'
                                                    }
                                                    placeholder="Contoh: TRF-001"
                                                    value={form.data.payment_reference}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'payment_reference',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>

                                            <FileUpload
                                                label={
                                                    isId
                                                        ? 'Bukti Transfer / QRIS (JPG, PNG, PDF, maks 4MB)'
                                                        : 'Payment Proof (JPG, PNG, PDF, max 4MB)'
                                                }
                                                accept="image/jpeg,image/png,image/webp,application/pdf"
                                                file={form.data.evidence_file}
                                                onChange={(file) =>
                                                    form.setData('evidence_file', file)
                                                }
                                                placeholder={
                                                    isId
                                                        ? 'Pilih gambar atau PDF bukti transfer'
                                                        : 'Select image or PDF proof'
                                                }
                                                error={form.errors.evidence_file}
                                            />

                                            <Textarea
                                                label={
                                                    isId
                                                        ? 'Doa atau Catatan (Opsional)'
                                                        : 'Prayer / Notes (Optional)'
                                                }
                                                rows={2}
                                                value={form.data.notes}
                                                onChange={(e) =>
                                                    form.setData('notes', e.target.value)
                                                }
                                            />

                                            <Button
                                                type="submit"
                                                variant="terracotta"
                                                className="w-full"
                                                loading={form.processing}
                                            >
                                                <HeartHandshake className="h-4 w-4" />
                                                <span>
                                                    {isId
                                                        ? 'Kirim Konfirmasi Donasi'
                                                        : 'Submit Donation Confirmation'}
                                                </span>
                                            </Button>

                                            <p className="flex items-center gap-1.5 text-[11px] text-grey">
                                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-dark-green" />
                                                <span>
                                                    {isId
                                                        ? 'Bukti transfer disimpan aman secara privat dan hanya diakses pengurus berwenang.'
                                                        : 'Payment proof is stored privately and only accessible to authorized admins.'}
                                                </span>
                                            </p>
                                        </form>
                                    )}
                                </div>
                            </Reveal>
                        </aside>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
