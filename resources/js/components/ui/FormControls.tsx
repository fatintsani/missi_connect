import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Calendar,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clock,
    Plus,
    Search,
    Upload,
    X,
} from 'lucide-react';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { cn } from '@/lib/utils';

interface FieldWrapperProps {
    label?: string;
    labelClassName?: string;
    htmlFor?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children: React.ReactNode;
}

export function FieldWrapper({
    label,
    labelClassName,
    htmlFor,
    error,
    hint,
    required,
    children,
}: FieldWrapperProps) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label
                    htmlFor={htmlFor}
                    className={cn('block text-sm font-medium text-dark-green', labelClassName)}
                >
                    {label}
                    {required && <span className="ml-1 text-terracotta">*</span>}
                </label>
            )}
            {children}
            {hint && !error && <p className="text-xs text-grey">{hint}</p>}
            {error && <p className="text-xs font-medium text-red-700">{error}</p>}
        </div>
    );
}

export const baseInputClass =
    'w-full rounded-xl border border-grey-border bg-white px-3.5 py-2.5 text-sm text-dark-green placeholder:text-grey/65 placeholder:font-normal transition-all focus:border-dark-green focus:outline-none focus:ring-2 focus:ring-dark-green/15 disabled:bg-ivory/60 disabled:text-grey disabled:cursor-not-allowed';

/* ──────────────────────────────────────────────────────────────────────────
 * Custom DatePicker (replaces native browser date / datetime-local inputs)
 * ────────────────────────────────────────────────────────────────────────── */

const MONTH_NAMES_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function parseIsoDate(val: string | undefined): { year: number; month: number; day: number; time: string } | null {
    if (!val) return null;
    const match = String(val).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}:\d{2}))?/);
    if (!match) return null;
    return {
        year: Number(match[1]),
        month: Number(match[2]) - 1,
        day: Number(match[3]),
        time: match[4] || '09:00',
    };
}

function formatDisplayDate(val: string | undefined, includeTime: boolean): string {
    const parsed = parseIsoDate(val);
    if (!parsed) return '';
    const d = new Date(parsed.year, parsed.month, parsed.day);
    const dateStr = d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
    return includeTime ? `${dateStr}, ${parsed.time}` : dateStr;
}

interface CustomDateInputProps {
    id?: string;
    name?: string;
    value?: string | number | readonly string[];
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    hasError?: boolean;
    includeTime?: boolean;
    className?: string;
}

function CustomDateInput({
    id,
    name,
    value,
    onChange,
    placeholder,
    required,
    disabled,
    hasError,
    includeTime = false,
    className,
}: CustomDateInputProps) {
    const strVal = value !== undefined && value !== null ? String(value) : '';
    const parsed = parseIsoDate(strVal);
    const today = new Date();

    const [open, setOpen] = useState(false);
    const [viewYear, setViewYear] = useState(parsed?.year ?? today.getFullYear());
    const [viewMonth, setViewMonth] = useState(parsed?.month ?? today.getMonth());
    const [timeVal, setTimeVal] = useState(parsed?.time ?? '09:00');
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (parsed) {
            setViewYear(parsed.year);
            setViewMonth(parsed.month);
            setTimeVal(parsed.time);
        }
    }, [strVal]);

    useEffect(() => {
        if (!open) return;
        const handleOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [open]);

    const emitValue = (next: string) => {
        if (!onChange) return;
        const synthetic = {
            target: { value: next, name: name ?? '', id: id ?? '' },
            currentTarget: { value: next, name: name ?? '', id: id ?? '' },
        } as unknown as React.ChangeEvent<HTMLInputElement>;
        onChange(synthetic);
    };

    const selectDay = (day: number) => {
        const mm = String(viewMonth + 1).padStart(2, '0');
        const dd = String(day).padStart(2, '0');
        const next = includeTime ? `${viewYear}-${mm}-${dd}T${timeVal}` : `${viewYear}-${mm}-${dd}`;
        emitValue(next);
        if (!includeTime) setOpen(false);
    };

    const handleTimeChange = (nextTime: string) => {
        setTimeVal(nextTime);
        if (parsed) {
            const mm = String(parsed.month + 1).padStart(2, '0');
            const dd = String(parsed.day).padStart(2, '0');
            emitValue(`${parsed.year}-${mm}-${dd}T${nextTime}`);
        }
    };

    const prevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const nextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const displayText = formatDisplayDate(strVal, includeTime);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                id={id}
                disabled={disabled}
                onClick={() => !disabled && setOpen((prev) => !prev)}
                className={cn(
                    baseInputClass,
                    'flex cursor-pointer items-center justify-between gap-2 text-left',
                    !displayText && 'text-grey/65',
                    hasError && 'border-red-600 focus:border-red-600 focus:ring-red-600/15',
                    className,
                )}
            >
                <span className="truncate">
                    {displayText || placeholder || (includeTime ? 'Pilih tanggal & waktu' : 'Pilih tanggal')}
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                    {displayText && !required && !disabled && (
                        <span
                            role="button"
                            tabIndex={-1}
                            onClick={(e) => {
                                e.stopPropagation();
                                emitValue('');
                            }}
                            className="rounded-full p-0.5 text-grey hover:bg-ivory hover:text-dark-green"
                            aria-label="Hapus tanggal"
                        >
                            <X className="h-3.5 w-3.5" />
                        </span>
                    )}
                    <Calendar className="h-4 w-4 text-terracotta" aria-hidden="true" />
                </span>
            </button>

            {/* Hidden input for native form validation */}
            <input
                type="text"
                tabIndex={-1}
                aria-hidden="true"
                name={name}
                required={required}
                value={strVal}
                onChange={() => {}}
                className="sr-only"
            />

            {open && (
                <div className="absolute left-0 z-50 mt-1.5 w-[290px] rounded-2xl border border-grey-border bg-white p-3.5">
                    {/* Month & Year Navigation */}
                    <div className="mb-3 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={prevMonth}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-grey-border text-dark-green transition-colors hover:bg-ivory"
                            aria-label="Bulan sebelumnya"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-dark-green">
                                {MONTH_NAMES_ID[viewMonth]}
                            </span>
                            <select
                                aria-label="Tahun"
                                value={viewYear}
                                onChange={(e) => setViewYear(Number(e.target.value))}
                                className="cursor-pointer rounded-md border border-grey-border bg-ivory/60 px-1.5 py-0.5 text-xs font-bold text-dark-green focus:outline-none"
                            >
                                {Array.from({ length: 100 }, (_, i) => today.getFullYear() + 10 - i).map((yr) => (
                                    <option key={yr} value={yr}>
                                        {yr}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="button"
                            onClick={nextMonth}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-grey-border text-dark-green transition-colors hover:bg-ivory"
                            aria-label="Bulan berikutnya"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Weekday Headers */}
                    <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold text-grey">
                        {DAY_NAMES_ID.map((d) => (
                            <span key={d} className="py-1">
                                {d}
                            </span>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: firstWeekday }).map((_, i) => (
                            <span key={`empty-${i}`} />
                        ))}
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                            const isSelected =
                                parsed?.year === viewYear &&
                                parsed?.month === viewMonth &&
                                parsed?.day === day;
                            const isToday =
                                today.getFullYear() === viewYear &&
                                today.getMonth() === viewMonth &&
                                today.getDate() === day;

                            return (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => selectDay(day)}
                                    className={cn(
                                        'flex h-8 w-full cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition-colors',
                                        isSelected
                                            ? 'bg-dark-green font-bold text-white'
                                            : isToday
                                              ? 'border border-terracotta/50 bg-terracotta/10 font-semibold text-terracotta'
                                              : 'text-dark-green hover:bg-ivory',
                                    )}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>

                    {/* Optional Time Picker */}
                    {includeTime && (
                        <div className="mt-3 flex items-center justify-between border-t border-grey-border pt-3">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-grey">
                                <Clock className="h-3.5 w-3.5 text-terracotta" />
                                <span>Waktu</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <input
                                    type="time"
                                    value={timeVal}
                                    onChange={(e) => handleTimeChange(e.target.value)}
                                    className="rounded-lg border border-grey-border bg-ivory/50 px-2 py-1 text-xs font-semibold text-dark-green focus:border-dark-green focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="cursor-pointer rounded-lg bg-dark-green px-2.5 py-1 text-xs font-semibold text-white hover:bg-dark-green/90"
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Input (delegates date & datetime-local to CustomDateInput)
 * ────────────────────────────────────────────────────────────────────────── */

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    labelClassName?: string;
    error?: string;
    hint?: string;
}

export function Input({
    label,
    labelClassName,
    error,
    hint,
    id,
    type,
    required,
    className,
    ...props
}: InputProps) {
    if (type === 'date' || type === 'datetime-local') {
        return (
            <FieldWrapper
                label={label}
                labelClassName={labelClassName}
                htmlFor={id}
                error={error}
                hint={hint}
                required={required}
            >
                <CustomDateInput
                    id={id}
                    name={props.name}
                    value={props.value}
                    onChange={props.onChange}
                    placeholder={props.placeholder}
                    required={required}
                    disabled={props.disabled}
                    hasError={!!error}
                    includeTime={type === 'datetime-local'}
                    className={className}
                />
            </FieldWrapper>
        );
    }

    return (
        <FieldWrapper
            label={label}
            labelClassName={labelClassName}
            htmlFor={id}
            error={error}
            hint={hint}
            required={required}
        >
            <input
                id={id}
                type={type}
                required={required}
                className={cn(
                    baseInputClass,
                    error && 'border-red-600 focus:border-red-600 focus:ring-red-600/15',
                    className,
                )}
                {...props}
            />
        </FieldWrapper>
    );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Textarea (wraps RichTextEditor)
 * ────────────────────────────────────────────────────────────────────────── */

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    labelClassName?: string;
    error?: string;
    hint?: string;
}

export function Textarea({
    label,
    labelClassName,
    error,
    hint,
    id,
    name,
    required,
    className,
    value,
    defaultValue,
    onChange,
    placeholder,
    rows,
    disabled,
}: TextareaProps) {
    return (
        <FieldWrapper
            label={label}
            labelClassName={labelClassName}
            htmlFor={id}
            error={error}
            hint={hint}
            required={required}
        >
            <RichTextEditor
                id={id}
                name={name}
                value={value}
                defaultValue={defaultValue}
                onChange={onChange}
                placeholder={placeholder}
                rows={rows}
                required={required}
                disabled={disabled}
                hasError={!!error}
                className={className}
            />
        </FieldWrapper>
    );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Custom Select Dropdown (replaces native browser <select> popup)
 * ────────────────────────────────────────────────────────────────────────── */

interface ParsedOption {
    value: string;
    label: string;
    disabled?: boolean;
}

function extractOptionsFromChildren(children: React.ReactNode): ParsedOption[] {
    const items: ParsedOption[] = [];
    React.Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;
        if (child.type === React.Fragment) {
            const fragProps = child.props as { children?: React.ReactNode };
            items.push(...extractOptionsFromChildren(fragProps.children));
            return;
        }
        if (child.type === 'option') {
            const optProps = child.props as {
                value?: string | number;
                disabled?: boolean;
                children?: React.ReactNode;
            };
            const text = React.Children.toArray(optProps.children)
                .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
                .join('');
            const val = optProps.value !== undefined ? String(optProps.value) : text;
            items.push({
                value: val,
                label: text || val,
                disabled: optProps.disabled,
            });
        }
    });
    return items;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    hint?: string;
    placeholder?: string;
    searchable?: boolean;
    creatable?: boolean;
    searchPlaceholder?: string;
    createLabel?: string;
    children: React.ReactNode;
}

export function Select({
    label,
    error,
    hint,
    id,
    name,
    required,
    disabled,
    value,
    defaultValue,
    onChange,
    placeholder,
    searchable = true,
    creatable = false,
    searchPlaceholder,
    createLabel,
    className,
    children,
}: SelectProps) {
    const baseOptions = useMemo(() => extractOptionsFromChildren(children), [children]);
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [createdOptions, setCreatedOptions] = useState<ParsedOption[]>([]);
    const [internalVal, setInternalVal] = useState<string>(() =>
        defaultValue !== undefined ? String(defaultValue) : baseOptions[0]?.value ?? '',
    );
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const currentVal = value !== undefined ? String(value) : internalVal;

    const options = useMemo(() => {
        const merged = [...baseOptions];
        const seen = new Set(merged.map((o) => o.value));
        for (const extra of createdOptions) {
            if (!seen.has(extra.value)) {
                seen.add(extra.value);
                merged.push(extra);
            }
        }
        if (currentVal && !seen.has(currentVal)) {
            merged.push({ value: currentVal, label: currentVal });
        }
        return merged;
    }, [baseOptions, createdOptions, currentVal]);

    const selectedOption = options.find((opt) => opt.value === currentVal) ?? options[0];

    const trimmedQuery = searchQuery.trim();
    const filteredOptions = useMemo(() => {
        if (!searchable || !trimmedQuery) return options;
        const q = trimmedQuery.toLowerCase();
        return options.filter(
            (opt) =>
                opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q),
        );
    }, [options, searchable, trimmedQuery]);

    const hasExactMatch = useMemo(() => {
        if (!trimmedQuery) return true;
        const q = trimmedQuery.toLowerCase();
        return options.some(
            (opt) => opt.label.toLowerCase() === q || opt.value.toLowerCase() === q,
        );
    }, [options, trimmedQuery]);

    const canCreate = creatable && trimmedQuery.length > 0 && !hasExactMatch;

    useEffect(() => {
        if (!open) {
            setSearchQuery('');
            return;
        }
        if (searchable) {
            const timer = window.setTimeout(() => searchInputRef.current?.focus(), 20);
            return () => window.clearTimeout(timer);
        }
    }, [open, searchable]);

    useEffect(() => {
        if (!open) return;
        const handleOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [open]);

    const handleSelect = (nextValue: string) => {
        if (value === undefined) setInternalVal(nextValue);
        setOpen(false);
        setSearchQuery('');
        if (onChange) {
            const synthetic = {
                target: { value: nextValue, name: name ?? '', id: id ?? '' },
                currentTarget: { value: nextValue, name: name ?? '', id: id ?? '' },
            } as unknown as React.ChangeEvent<HTMLSelectElement>;
            onChange(synthetic);
        }
    };

    const handleCreate = () => {
        if (!canCreate) return;
        const nextVal = trimmedQuery;
        setCreatedOptions((prev) =>
            prev.some((o) => o.value === nextVal) ? prev : [...prev, { value: nextVal, label: nextVal }],
        );
        handleSelect(nextVal);
    };

    return (
        <FieldWrapper label={label} htmlFor={id} error={error} hint={hint} required={required}>
            <div ref={containerRef} className="relative">
                <button
                    type="button"
                    id={id}
                    disabled={disabled}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    onClick={() => !disabled && setOpen((prev) => !prev)}
                    className={cn(
                        baseInputClass,
                        'flex cursor-pointer items-center justify-between gap-2 text-left',
                        !selectedOption?.value && placeholder && 'text-grey/65',
                        open && 'border-dark-green ring-2 ring-dark-green/15',
                        error && 'border-red-600 focus:border-red-600 focus:ring-red-600/15',
                        className,
                    )}
                >
                    <span className="truncate">
                        {selectedOption?.label || placeholder || '-- Pilih --'}
                    </span>
                    <ChevronDown
                        className={cn(
                            'h-4 w-4 shrink-0 text-grey transition-transform duration-150',
                            open && 'rotate-180 text-dark-green',
                        )}
                        aria-hidden="true"
                    />
                </button>

                {/* Hidden select for native HTML5 form validation if needed */}
                <select
                    tabIndex={-1}
                    aria-hidden="true"
                    name={name}
                    required={required}
                    value={currentVal}
                    onChange={() => {}}
                    className="sr-only"
                >
                    {options.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>

                {open && (
                    <div
                        role="listbox"
                        className="absolute right-0 left-0 z-50 mt-1.5 rounded-xl border border-grey-border bg-white p-1.5"
                    >
                        {searchable && (
                            <div className="mb-1.5 border-b border-ivory-dark pb-1.5">
                                <div className="relative flex items-center">
                                    <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-grey" />
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && canCreate) {
                                                e.preventDefault();
                                                handleCreate();
                                            }
                                        }}
                                        placeholder={
                                            searchPlaceholder ??
                                            (creatable ? 'Cari atau ketik untuk tambah...' : 'Cari...')
                                        }
                                        className="w-full rounded-lg border border-grey-border bg-ivory/40 py-1.5 pr-2.5 pl-8 text-xs text-dark-green placeholder:text-grey/70 focus:border-dark-green focus:bg-white focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="max-h-52 overflow-y-auto">
                            {filteredOptions.length === 0 && !canCreate ? (
                                <p className="px-3 py-2 text-center text-xs text-grey">
                                    Tidak ada hasil ditemukan
                                </p>
                            ) : (
                                filteredOptions.map((opt) => {
                                    const selected = opt.value === currentVal;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            role="option"
                                            aria-selected={selected}
                                            disabled={opt.disabled}
                                            onClick={() => !opt.disabled && handleSelect(opt.value)}
                                            className={cn(
                                                'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                                                selected
                                                    ? 'bg-dark-green font-semibold text-white'
                                                    : 'text-dark-green hover:bg-ivory',
                                                opt.disabled &&
                                                    'cursor-not-allowed opacity-45 hover:bg-transparent',
                                            )}
                                        >
                                            <span className="truncate">{opt.label}</span>
                                            {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                                        </button>
                                    );
                                })
                            )}

                            {canCreate && (
                                <button
                                    type="button"
                                    onClick={handleCreate}
                                    className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-terracotta/50 bg-terracotta-tint/60 px-3 py-2 text-left text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta-tint"
                                >
                                    <Plus className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">
                                        {createLabel
                                            ? `${createLabel} "${trimmedQuery}"`
                                            : `Tambah "${trimmedQuery}"`}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </FieldWrapper>
    );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Custom Checkbox & Radio & Slider & FileUpload
 * ────────────────────────────────────────────────────────────────────────── */

interface CheckboxProps {
    label: React.ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    hint?: string;
    error?: string;
    className?: string;
}

export function Checkbox({
    label,
    checked,
    onChange,
    disabled,
    hint,
    error,
    className,
}: CheckboxProps) {
    return (
        <div className={cn('space-y-1', className)}>
            <label
                className={cn(
                    'inline-flex cursor-pointer items-center gap-2.5 select-none',
                    disabled && 'cursor-not-allowed opacity-60',
                )}
            >
                <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    disabled={disabled}
                    onClick={() => !disabled && onChange(!checked)}
                    className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all',
                        checked
                            ? 'border-dark-green bg-dark-green text-white'
                            : 'border-grey-border bg-white hover:border-dark-green/60',
                    )}
                >
                    {checked && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                </button>
                <span className="text-sm font-medium text-dark-green">{label}</span>
            </label>
            {hint && !error && <p className="pl-7 text-xs text-grey">{hint}</p>}
            {error && <p className="pl-7 text-xs font-medium text-red-700">{error}</p>}
        </div>
    );
}

interface RadioGroupProps {
    label?: string;
    required?: boolean;
    options: string[];
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    hint?: string;
    error?: string;
}

export function RadioGroup({
    label,
    required,
    options,
    value,
    onChange,
    disabled,
    hint,
    error,
}: RadioGroupProps) {
    return (
        <FieldWrapper label={label} required={required} hint={hint} error={error}>
            <div className="flex flex-wrap gap-2.5">
                {options.map((opt) => {
                    const selected = value === opt;
                    return (
                        <button
                            key={opt}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={disabled}
                            onClick={() => !disabled && onChange(opt)}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all',
                                selected
                                    ? 'border-dark-green bg-dark-green text-white'
                                    : 'border-grey-border bg-ivory/50 text-dark-green hover:bg-ivory',
                                disabled && 'cursor-not-allowed opacity-60',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex h-4 w-4 items-center justify-center rounded-full border',
                                    selected ? 'border-white bg-white' : 'border-grey-border bg-white',
                                )}
                            >
                                {selected && <span className="h-2 w-2 rounded-full bg-terracotta" />}
                            </span>
                            <span>{opt}</span>
                        </button>
                    );
                })}
            </div>
        </FieldWrapper>
    );
}

interface SliderProps {
    label?: string;
    value: number;
    min?: number;
    max?: number;
    step?: number;
    onChange: (val: number) => void;
    valueFormatter?: (val: number) => string;
    disabled?: boolean;
}

export function Slider({
    label,
    value,
    min = 0,
    max = 100,
    step = 1,
    onChange,
    valueFormatter,
    disabled,
}: SliderProps) {
    const pct = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

    return (
        <div className="space-y-2">
            {(label || valueFormatter) && (
                <div className="flex items-center justify-between text-sm">
                    {label && <span className="font-medium text-dark-green">{label}</span>}
                    <span className="font-semibold text-terracotta tabular-nums">
                        {valueFormatter ? valueFormatter(value) : value}
                    </span>
                </div>
            )}
            <div className="relative flex h-6 items-center">
                <div className="h-2 w-full overflow-hidden rounded-full bg-ivory-dark">
                    <div
                        className="h-full rounded-full bg-dark-green transition-all"
                        style={{ width: `${pct}%` }}
                    />
                </div>
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    disabled={disabled}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="missi-slider absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <div
                    className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-terracotta transition-all"
                    style={{ left: `${pct}%` }}
                />
            </div>
        </div>
    );
}

interface FileUploadProps {
    label?: string;
    accept?: string;
    file: File | null;
    onChange: (file: File | null) => void;
    placeholder?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
}

export function FileUpload({
    label,
    accept,
    file,
    onChange,
    placeholder = 'Pilih berkas untuk diunggah',
    hint,
    error,
    disabled,
}: FileUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <FieldWrapper label={label} hint={hint} error={error}>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-grey-border bg-ivory/40 px-4 py-3 transition-colors hover:border-dark-green/60">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => inputRef.current?.click()}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-dark-green/10 text-dark-green">
                        <Upload className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-dark-green">
                            {file ? file.name : placeholder}
                        </p>
                        {file && (
                            <p className="text-[11px] text-grey">
                                {(file.size / 1024).toFixed(0)} KB
                            </p>
                        )}
                    </div>
                </button>
                {file && (
                    <button
                        type="button"
                        onClick={() => {
                            if (inputRef.current) inputRef.current.value = '';
                            onChange(null);
                        }}
                        className="cursor-pointer rounded-md p-1 text-grey hover:bg-white hover:text-red-600"
                        aria-label="Hapus berkas"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.files?.[0] || null)}
                    className="sr-only"
                />
            </div>
        </FieldWrapper>
    );
}
