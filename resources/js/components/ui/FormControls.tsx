import React from 'react';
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
    'w-full rounded-lg border border-grey-border bg-white px-3.5 py-2.5 text-sm text-dark-green placeholder:text-grey/70 transition-colors focus:border-dark-green focus:outline-none focus:ring-2 focus:ring-dark-green/15 disabled:bg-ivory/60 disabled:cursor-not-allowed';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    labelClassName?: string;
    error?: string;
    hint?: string;
}

export function Input({ label, labelClassName, error, hint, id, required, className, ...props }: InputProps) {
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
                required={required}
                className={cn(baseInputClass, error && 'border-red-600 focus:border-red-600 focus:ring-red-600/15', className)}
                {...props}
            />
        </FieldWrapper>
    );
}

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

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    hint?: string;
    children: React.ReactNode;
}

export function Select({ label, error, hint, id, required, className, children, ...props }: SelectProps) {
    return (
        <FieldWrapper label={label} htmlFor={id} error={error} hint={hint} required={required}>
            <select
                id={id}
                required={required}
                className={cn(baseInputClass, error && 'border-red-600 focus:border-red-600 focus:ring-red-600/15', className)}
                {...props}
            >
                {children}
            </select>
        </FieldWrapper>
    );
}
