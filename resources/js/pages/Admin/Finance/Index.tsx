import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Download, Edit3, Plus, Printer, Trash2, Upload } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { BulkImportModal } from '@/components/ui/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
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
    const { locale, t } = useI18n();
    const { confirmDialog } = useFeedback();
    const [search, setSearch] = useState(filters.search || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<FinancialTransactionItem | null>(null);
    const [importModalOpen, setImportModalOpen] = useState(false);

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

    const exportQuery = new URLSearchParams({
        ...(filters.type ? { type: filters.type } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.search ? { search: filters.search } : {}),
    }).toString();
    const exportHref = `/admin/finance/export?${exportQuery}`;
    const letterHref = `/admin/finance/letter?${exportQuery}`;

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
        <AdminLayout title={t.admin.pagesMeta.financeTitle}>
            <Head title={`${t.admin.pagesMeta.financeTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={t.admin.pagesMeta.financeTitle}
                    description={t.admin.pagesMeta.financeDesc}
                    actions={
                        <Button
                            variant="primary"
                            size="icon"
                            onClick={openCreate}
                            title={t.admin.actions.add}
                            aria-label={t.admin.actions.add}
                        >
                            <Plus className="h-4 w-4" />
                        </Button>
                    }
                />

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

                <AdminDataTable
                    data={transactions.data}
                    getRowKey={(tx) => tx.id}
                    searchPlaceholder={t.table.searchPlaceholder}
                    initialSearch={search}
                    onSearchSubmit={(q) => {
                        setSearch(q);
                        applyFilters({ search: q });
                    }}
                    filters={[
                        {
                            key: 'type',
                            label: locale === 'id' ? 'Semua Tipe' : 'All Types',
                            value: filters.type,
                            options: [
                                { value: 'income', label: locale === 'id' ? 'Pemasukan (Income)' : 'Income' },
                                { value: 'expense', label: locale === 'id' ? 'Pengeluaran (Expense)' : 'Expense' },
                            ],
                            onChange: (val) => applyFilters({ type: val }),
                        },
                        {
                            key: 'category',
                            label: locale === 'id' ? 'Semua Kategori' : 'All Categories',
                            value: filters.category,
                            options: categories.map((cat) => ({ value: cat, label: cat })),
                            onChange: (val) => applyFilters({ category: val }),
                        },
                    ]}
                    toolbarRight={
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon-sm"
                                onClick={() => setImportModalOpen(true)}
                                title="Import CSV"
                                aria-label="Import CSV"
                            >
                                <Upload className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                href={exportHref}
                                external
                                variant="info"
                                size="icon-sm"
                                title={t.admin.actions.exportCsv}
                                aria-label={t.admin.actions.exportCsv}
                            >
                                <Download className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                href={letterHref}
                                external
                                target="_blank"
                                variant="outline"
                                size="icon-sm"
                                title="Cetak / Simpan PDF Surat"
                                aria-label="Cetak / Simpan PDF Surat"
                            >
                                <Printer className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    }
                    emptyTitle={t.table.emptyTitle}
                    emptyDescription={t.table.emptyDescription}
                    serverPagination={{
                        currentPage: transactions.current_page,
                        lastPage: transactions.last_page,
                        total: transactions.total,
                        links: transactions.links,
                    }}
                    columns={[
                        {
                            key: 'date',
                            label: t.admin.cols.date,
                            sortable: true,
                            sortValue: (tx) => tx.transaction_date,
                            render: (tx) => (
                                <span className="text-xs text-grey whitespace-nowrap">
                                    {formatDate(tx.transaction_date, locale)}
                                </span>
                            ),
                        },
                        {
                            key: 'title',
                            label: t.admin.cols.transaction,
                            sortable: true,
                            sortValue: (tx) => tx.title,
                            render: (tx) => (
                                <div className="min-w-[190px]">
                                    <p className="font-semibold text-dark-green">{tx.title}</p>
                                    <p className="text-xs text-grey">
                                        {tx.category}
                                        {tx.campaign ? ` • ${tx.campaign.title}` : ''}
                                    </p>
                                </div>
                            ),
                        },
                        {
                            key: 'type',
                            label: t.admin.cols.type,
                            sortable: true,
                            sortValue: (tx) => tx.type,
                            render: (tx) => (
                                <Badge variant={tx.type === 'income' ? 'soft-green' : 'terracotta'}>
                                    {tx.type === 'income'
                                        ? locale === 'id'
                                            ? 'Pemasukan'
                                            : 'Income'
                                        : locale === 'id'
                                          ? 'Pengeluaran'
                                          : 'Expense'}
                                </Badge>
                            ),
                        },
                        {
                            key: 'amount',
                            label: t.admin.cols.amount,
                            align: 'right',
                            sortable: true,
                            sortValue: (tx) => tx.amount,
                            render: (tx) => (
                                <span
                                    className={`font-bold tabular-nums ${
                                        tx.type === 'income' ? 'text-dark-green' : 'text-terracotta'
                                    }`}
                                >
                                    {tx.type === 'income' ? '+' : '-'}{' '}
                                    {formatCurrencyIDR(tx.amount)}
                                </span>
                            ),
                        },
                        {
                            key: 'actions',
                            label: t.admin.cols.actions,
                            align: 'right',
                            render: (tx) => (
                                <div className="inline-flex items-center justify-end gap-1.5">
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openEdit(tx)}
                                        title={t.admin.actions.edit}
                                        aria-label={t.admin.actions.edit}
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="icon-sm"
                                        onClick={() => destroyTx(tx)}
                                        title={t.admin.actions.delete}
                                        aria-label={t.admin.actions.delete}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            ),
                        },
                    ]}
                />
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
                            creatable
                            createLabel="Tambah kategori"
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

            <BulkImportModal
                open={importModalOpen}
                onClose={() => setImportModalOpen(false)}
                title="Import Transaksi Keuangan"
                description="Unggah file CSV untuk mencatat banyak transaksi pemasukan dan pengeluaran sekaligus."
                importUrl="/admin/finance/import"
                templateUrl="/admin/finance/template"
                columnsHint={[
                    'transaction_date',
                    'type',
                    'category',
                    'title',
                    'amount',
                    'reference_number',
                    'campaign_slug',
                    'description',
                ]}
            />
        </AdminLayout>
    );
}
