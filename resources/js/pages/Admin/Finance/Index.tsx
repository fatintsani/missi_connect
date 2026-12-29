import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Download, Edit3, Plus, Search, Trash2, Wallet } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import { formatCurrencyIDR, formatDate } from '@/lib/utils';
import type { FinancialTransactionItem, Paginated } from '@/types';

interface FinanceAdminProps {
    transactions: Paginated<FinancialTransactionItem>;
    campaigns: { id: number; title: string }[];
    categories: string[];
    filters: { type: string; category: string; search: string };
    stats: {
        total_income: number;
        total_expense: number;
        balance: number;
        total_count: number;
    };
}

export default function FinanceAdmin({
    transactions,
    campaigns,
    categories,
    filters,
    stats,
}: FinanceAdminProps) {
    const { locale } = useI18n();
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<FinancialTransactionItem | null>(null);

    const form = useForm({
        type: 'income' as 'income' | 'expense',
        category: categories[0] || 'Infaq & Donasi',
        title: '',
        description: '',
        amount: '',
        transaction_date: new Date().toISOString().slice(0, 10),
        reference_number: '',
        campaign_id: '',
    });

    const applyFilters = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get(
            '/admin/finance',
            {
                ...(merged.type ? { type: merged.type } : {}),
                ...(merged.category ? { category: merged.category } : {}),
                ...(merged.search ? { search: merged.search } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const exportHref = `/admin/finance/export?${new URLSearchParams({
        ...(filters.type ? { type: filters.type } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.search ? { search: filters.search } : {}),
    }).toString()}`;

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (tx: FinancialTransactionItem) => {
        setEditing(tx);
        form.setData({
            type: tx.type,
            category: tx.category,
            title: tx.title,
            description: tx.description || '',
            amount: String(tx.amount),
            transaction_date: tx.transaction_date.slice(0, 10),
            reference_number: tx.reference_number || '',
            campaign_id: tx.campaign_id ? String(tx.campaign_id) : '',
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/finance/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/admin/finance', {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const destroyTx = async (tx: FinancialTransactionItem) => {
        const confirmed = await confirmDialog({
            title: 'Hapus Transaksi?',
            message: `Transaksi "${tx.title}" (${tx.transaction_code}) akan dihapus.`,
            confirmLabel: 'Hapus',
            cancelLabel: 'Batal',
            destructive: true,
        });
        if (!confirmed) return;
        router.delete(`/admin/finance/${tx.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Finance Management">
            <Head title="Finance Management | MissiConnect Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-grey">
                        Pencatatan kas masuk/keluar masjid dan laporan keuangan transparan.
                    </p>
                    <Button variant="primary" size="sm" onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        <span>Catat Transaksi</span>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Total Pemasukan</p>
                        <p className="mt-1 text-xl font-bold text-dark-green">
                            {formatCurrencyIDR(stats.total_income)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Total Pengeluaran</p>
                        <p className="mt-1 text-xl font-bold text-terracotta">
                            {formatCurrencyIDR(stats.total_expense)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Saldo Bersih</p>
                        <p className="mt-1 text-xl font-bold text-dark-green">
                            {formatCurrencyIDR(stats.balance)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Jumlah Transaksi</p>
                        <p className="mt-1 text-xl font-bold text-dark-green">{stats.total_count}</p>
                    </Card>
                </div>

                <Card className="p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilters({ search });
                                }}
                                className="relative flex-1"
                            >
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-grey" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari kode, judul, atau referensi..."
                                    className="h-10 w-full rounded-xl border border-grey-border bg-white pl-9 pr-3 text-sm text-dark-green"
                                />
                            </form>

                            <select
                                value={filters.type}
                                onChange={(e) => applyFilters({ type: e.target.value })}
                                className="h-10 rounded-xl border border-grey-border bg-white px-3 text-sm text-dark-green"
                            >
                                <option value="">Semua Tipe</option>
                                <option value="income">Pemasukan (Income)</option>
                                <option value="expense">Pengeluaran (Expense)</option>
                            </select>

                            <select
                                value={filters.category}
                                onChange={(e) => applyFilters({ category: e.target.value })}
                                className="h-10 rounded-xl border border-grey-border bg-white px-3 text-sm text-dark-green"
                            >
                                <option value="">Semua Kategori</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <a
                            href={exportHref}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-dark-green bg-dark-green px-3.5 text-xs font-semibold text-white hover:bg-dark-green/90"
                        >
                            <Download className="h-3.5 w-3.5" />
                            <span>Export CSV</span>
                        </a>
                    </div>
                </Card>

                {transactions.data.length === 0 ? (
                    <EmptyState
                        icon={Wallet}
                        title="Belum ada transaksi keuangan"
                        description="Catat pemasukan atau pengeluaran masjid untuk memulai buku kas."
                    />
                ) : (
                    <div className="space-y-3">
                        {transactions.data.map((tx) => (
                            <Card
                                key={tx.id}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-dark-green">
                                            {tx.transaction_code}
                                        </span>
                                        <Badge
                                            variant={
                                                tx.type === 'income' ? 'soft-green' : 'terracotta'
                                            }
                                        >
                                            {tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                                        </Badge>
                                        <Badge variant="outline">{tx.category}</Badge>
                                    </div>
                                    <h3 className="text-base font-bold text-dark-green">
                                        {tx.title}
                                    </h3>
                                    <p className="text-xs text-grey">
                                        {formatDate(tx.transaction_date, locale)}
                                        {tx.reference_number ? ` • Ref: ${tx.reference_number}` : ''}
                                        {tx.campaign ? ` • Kampanye: ${tx.campaign.title}` : ''}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    <span
                                        className={`text-base font-bold ${
                                            tx.type === 'income'
                                                ? 'text-dark-green'
                                                : 'text-terracotta'
                                        }`}
                                    >
                                        {tx.type === 'income' ? '+' : '-'}{' '}
                                        {formatCurrencyIDR(tx.amount)}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => openEdit(tx)}
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => destroyTx(tx)}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Edit Transaksi Keuangan' : 'Catat Transaksi Baru'}
                maxWidth="2xl"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Tipe Transaksi"
                            value={form.data.type}
                            onChange={(e) =>
                                form.setData('type', e.target.value as 'income' | 'expense')
                            }
                        >
                            <option value="income">Pemasukan (Income)</option>
                            <option value="expense">Pengeluaran (Expense)</option>
                        </Select>
                        <Select
                            label="Kategori"
                            value={form.data.category}
                            onChange={(e) => form.setData('category', e.target.value)}
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </Select>
                    </div>
                    <Input
                        label="Judul / Uraian Transaksi"
                        required
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        error={form.errors.title}
                    />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Input
                            type="number"
                            min={100}
                            label="Nominal (IDR)"
                            required
                            value={form.data.amount}
                            onChange={(e) => form.setData('amount', e.target.value)}
                            error={form.errors.amount}
                        />
                        <Input
                            type="date"
                            label="Tanggal Transaksi"
                            required
                            value={form.data.transaction_date}
                            onChange={(e) => form.setData('transaction_date', e.target.value)}
                        />
                        <Input
                            label="No. Referensi (Opsional)"
                            value={form.data.reference_number}
                            onChange={(e) => form.setData('reference_number', e.target.value)}
                        />
                    </div>
                    <Select
                        label="Terkait Kampanye (Opsional)"
                        value={form.data.campaign_id}
                        onChange={(e) => form.setData('campaign_id', e.target.value)}
                    >
                        <option value="">-- Tidak ada --</option>
                        {campaigns.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.title}
                            </option>
                        ))}
                    </Select>
                    <Textarea
                        label="Keterangan Tambahan"
                        rows={2}
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={form.processing}>
                            Simpan Transaksi
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
