import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    Search,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

export interface AdminColumn<T> {
    key: string;
    label: string;
    sortable?: boolean;
    sortValue?: (row: T) => string | number;
    align?: 'left' | 'center' | 'right';
    headerClassName?: string;
    cellClassName?: string;
    render: (row: T) => React.ReactNode;
}

export interface AdminTableFilter<T> {
    key: string;
    label: string;
    options: { value: string; label: string }[];
    value?: string;
    onChange?: (val: string) => void;
    match?: (row: T, val: string) => boolean;
}

interface ServerPaginationMeta {
    currentPage: number;
    lastPage: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface AdminDataTableProps<T> {
    data: T[];
    columns: AdminColumn<T>[];
    getRowKey: (row: T) => string | number;
    searchPlaceholder?: string;
    searchValue?: (row: T) => string;
    initialSearch?: string;
    onSearchSubmit?: (query: string) => void;
    filters?: AdminTableFilter<T>[];
    toolbarRight?: React.ReactNode;
    emptyTitle?: string;
    emptyDescription?: string;
    defaultSortKey?: string;
    defaultSortDir?: 'asc' | 'desc';
    defaultPageSize?: number;
    serverPagination?: ServerPaginationMeta;
    className?: string;
}

export function AdminDataTable<T>({
    data,
    columns,
    getRowKey,
    searchPlaceholder,
    searchValue,
    initialSearch = '',
    onSearchSubmit,
    filters = [],
    toolbarRight,
    emptyTitle,
    emptyDescription,
    defaultSortKey,
    defaultSortDir = 'asc',
    defaultPageSize = 10,
    serverPagination,
    className,
}: AdminDataTableProps<T>) {
    const { t } = useI18n();
    const resolvedSearchPlaceholder = searchPlaceholder ?? t.table.searchPlaceholder;
    const resolvedEmptyTitle = emptyTitle ?? t.table.emptyTitle;
    const resolvedEmptyDescription = emptyDescription ?? t.table.emptyDescription;
    const [search, setSearch] = useState(initialSearch);
    const [clientFilterValues, setClientFilterValues] = useState<Record<string, string>>({});
    const [sortKey, setSortKey] = useState<string | null>(defaultSortKey ?? null);
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSortDir);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(defaultPageSize);

    const toggleSort = (key: string) => {
        if (sortKey === key) {
            setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDir('asc');
        }
        setPage(1);
    };

    const filteredRows = useMemo(() => {
        let rows = data;

        if (!onSearchSubmit && search.trim() && searchValue) {
            const q = search.trim().toLowerCase();
            rows = rows.filter((row) => searchValue(row).toLowerCase().includes(q));
        }

        for (const f of filters) {
            if (f.match) {
                const val = clientFilterValues[f.key] ?? '';
                if (val) {
                    rows = rows.filter((row) => f.match!(row, val));
                }
            }
        }

        if (sortKey) {
            const col = columns.find((c) => c.key === sortKey);
            if (col?.sortValue) {
                const getVal = col.sortValue;
                rows = [...rows].sort((a, b) => {
                    const va = getVal(a);
                    const vb = getVal(b);
                    if (typeof va === 'number' && typeof vb === 'number') {
                        return sortDir === 'asc' ? va - vb : vb - va;
                    }
                    const sa = String(va).toLowerCase();
                    const sb = String(vb).toLowerCase();
                    return sortDir === 'asc' ? sa.localeCompare(sb) : sb.localeCompare(sa);
                });
            }
        }

        return rows;
    }, [data, search, searchValue, onSearchSubmit, filters, clientFilterValues, sortKey, sortDir, columns]);

    const totalRows = filteredRows.length;
    const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
    const safePage = Math.min(page, totalPages);

    const visibleRows = useMemo(() => {
        if (serverPagination) return filteredRows;
        const start = (safePage - 1) * pageSize;
        return filteredRows.slice(start, start + pageSize);
    }, [filteredRows, serverPagination, safePage, pageSize]);

    const hasActiveFilter =
        Boolean(search.trim()) ||
        Object.values(clientFilterValues).some(Boolean) ||
        filters.some((f) => Boolean(f.value));

    const handleSearchForm = (e: React.FormEvent) => {
        e.preventDefault();
        if (onSearchSubmit) {
            onSearchSubmit(search);
        }
    };

    const startItem = totalRows === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const endItem = Math.min(safePage * pageSize, totalRows);

    return (
        <div className={cn('rounded-xl border border-grey-border bg-white', className)}>
            {/* Toolbar: Search, Filters, Actions */}
            {(searchValue || onSearchSubmit || filters.length > 0 || toolbarRight) && (
                <div className="flex flex-col gap-3 rounded-t-xl border-b border-grey-border bg-ivory/35 px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-1 flex-wrap items-center gap-2.5">
                        {(searchValue || onSearchSubmit) && (
                            <form onSubmit={handleSearchForm} className="relative w-full sm:w-64">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-grey" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder={resolvedSearchPlaceholder}
                                    className="h-9 w-full rounded-lg border border-grey-border bg-white pr-3 pl-8.5 text-xs text-dark-green placeholder:text-grey focus:border-dark-green focus:outline-none"
                                />
                            </form>
                        )}

                        {filters.map((f) => {
                            const val = f.onChange ? (f.value ?? '') : (clientFilterValues[f.key] ?? '');
                            return (
                                <div key={f.key} className="min-w-[155px]">
                                    <Select
                                        aria-label={f.label}
                                        searchable={f.options.length > 6}
                                        value={val}
                                        onChange={(e) => {
                                            const next = e.target.value;
                                            if (f.onChange) {
                                                f.onChange(next);
                                            } else {
                                                setClientFilterValues((prev) => ({
                                                    ...prev,
                                                    [f.key]: next,
                                                }));
                                                setPage(1);
                                            }
                                        }}
                                        className="h-9 py-1.5 text-xs"
                                    >
                                        <option value="">{f.label}</option>
                                        {f.options.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </Select>
                                </div>
                            );
                        })}
                    </div>

                    {toolbarRight && (
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                            {toolbarRight}
                        </div>
                    )}
                </div>
            )}

            {/* Table or Empty State */}
            {visibleRows.length === 0 ? (
                <div className="p-6">
                    <EmptyState
                        variant={hasActiveFilter ? 'not-found' : 'empty'}
                        title={resolvedEmptyTitle}
                        description={resolvedEmptyDescription}
                        className="border-0 bg-transparent py-8"
                    />
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-grey-border bg-ivory/60 text-[11px] font-semibold uppercase tracking-wider text-grey">
                                {columns.map((col) => {
                                    const isSorted = sortKey === col.key;
                                    const alignClass =
                                        col.align === 'right'
                                            ? 'text-right'
                                            : col.align === 'center'
                                              ? 'text-center'
                                              : 'text-left';

                                    return (
                                        <th
                                            key={col.key}
                                            className={cn(
                                                'px-4 py-3 whitespace-nowrap select-none',
                                                alignClass,
                                                col.headerClassName,
                                            )}
                                        >
                                            {col.sortable && col.sortValue ? (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleSort(col.key)}
                                                    className={cn(
                                                        'inline-flex cursor-pointer items-center gap-1 font-semibold uppercase tracking-wider transition-colors hover:text-dark-green',
                                                        isSorted && 'text-dark-green',
                                                    )}
                                                >
                                                    <span>{col.label}</span>
                                                    {isSorted ? (
                                                        sortDir === 'asc' ? (
                                                            <ArrowUp className="h-3 w-3" />
                                                        ) : (
                                                            <ArrowDown className="h-3 w-3" />
                                                        )
                                                    ) : (
                                                        <ArrowUpDown className="h-3 w-3 opacity-50" />
                                                    )}
                                                </button>
                                            ) : (
                                                col.label
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-ivory-dark text-sm">
                            {visibleRows.map((row) => (
                                <tr
                                    key={getRowKey(row)}
                                    className="transition-colors hover:bg-ivory/40"
                                >
                                    {columns.map((col) => {
                                        const alignClass =
                                            col.align === 'right'
                                                ? 'text-right'
                                                : col.align === 'center'
                                                  ? 'text-center'
                                                  : 'text-left';
                                        return (
                                            <td
                                                key={col.key}
                                                className={cn(
                                                    'px-4 py-3 align-middle',
                                                    alignClass,
                                                    col.cellClassName,
                                                )}
                                            >
                                                {col.render(row)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination Footer */}
            {!serverPagination && totalRows > 0 && (
                <div className="flex flex-col gap-3 border-t border-grey-border bg-ivory/25 px-4 py-3 text-xs text-grey sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <span>
                            {t.table.showing}{' '}
                            <strong className="text-dark-green">
                                {startItem}–{endItem}
                            </strong>{' '}
                            {t.table.of} <strong className="text-dark-green">{totalRows}</strong>{' '}
                            {t.table.records}
                        </span>
                        <div className="min-w-[100px]">
                            <Select
                                aria-label="Rows per page"
                                searchable={false}
                                value={String(pageSize)}
                                onChange={(e) => {
                                    setPageSize(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-8 py-1 text-xs"
                            >
                                {[10, 25, 50].map((n) => (
                                    <option key={n} value={String(n)}>
                                        {n} {t.table.perPage}
                                    </option>
                                ))}
                            </Select>
                        </div>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-grey-border bg-white text-dark-green transition-colors hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={t.table.prevPage}
                            >
                                <ChevronLeft className="h-3.5 w-3.5" />
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                                .map((p, idx, arr) => {
                                    const prev = arr[idx - 1];
                                    return (
                                        <React.Fragment key={p}>
                                            {prev && p - prev > 1 && (
                                                <span className="px-1 text-grey">...</span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setPage(p)}
                                                className={cn(
                                                    'inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border px-2 text-xs font-medium transition-colors',
                                                    p === safePage
                                                        ? 'border-dark-green bg-dark-green text-white'
                                                        : 'border-grey-border bg-white text-dark-green hover:bg-ivory',
                                                )}
                                            >
                                                {p}
                                            </button>
                                        </React.Fragment>
                                    );
                                })}
                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-grey-border bg-white text-dark-green transition-colors hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={t.table.nextPage}
                            >
                                <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {serverPagination && serverPagination.lastPage > 1 && (
                <div className="flex flex-col gap-3 border-t border-grey-border bg-ivory/25 px-4 py-3 text-xs text-grey sm:flex-row sm:items-center sm:justify-between">
                    <span>
                        {t.table.pageLabel}{' '}
                        <strong className="text-dark-green">{serverPagination.currentPage}</strong>{' '}
                        {t.table.of}{' '}
                        <strong className="text-dark-green">{serverPagination.lastPage}</strong> (
                        {serverPagination.total} {t.table.records})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                        {serverPagination.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                preserveScroll
                                className={cn(
                                    'rounded-md border px-2.5 py-1 text-xs font-medium',
                                    link.active
                                        ? 'border-dark-green bg-dark-green text-white'
                                        : 'border-grey-border bg-white text-dark-green hover:bg-ivory',
                                    !link.url && 'pointer-events-none opacity-40',
                                )}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
