import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Bold,
    Italic,
    Link2,
    List,
    ListOrdered,
    Quote,
    Redo2,
    RemoveFormatting,
    Underline,
    Undo2,
} from 'lucide-react';
import { useFeedback } from '@/components/ui/Feedback';
import { cn } from '@/lib/utils';

export interface RichTextEditorProps {
    id?: string;
    name?: string;
    value?: string | number | readonly string[];
    defaultValue?: string | number | readonly string[];
    onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    placeholder?: string;
    rows?: number;
    required?: boolean;
    disabled?: boolean;
    className?: string;
    hasError?: boolean;
}

const RICH_TAG_REGEX = /<(strong|b|em|i|u|ul|ol|li|blockquote|a|h[1-6])\b/i;

function normalizeValue(val: string | number | readonly string[] | undefined): string {
    if (val === undefined || val === null) return '';
    return String(val);
}

function stripHtmlToPlain(html: string): string {
    if (!html) return '';
    return html
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(div|p)>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function extractOutput(el: HTMLDivElement): string {
    const html = el.innerHTML;
    const text = el.innerText.trim();
    if (!text && !/<(ul|ol|blockquote)\b/i.test(html)) {
        return '';
    }
    if (RICH_TAG_REGEX.test(html)) {
        return html;
    }
    return stripHtmlToPlain(html);
}

export function RichTextEditor({
    id,
    name,
    value,
    defaultValue,
    onChange,
    placeholder,
    rows = 4,
    required,
    disabled,
    className,
    hasError,
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const { promptDialog } = useFeedback();
    const lastEmittedRef = useRef<string>(normalizeValue(value ?? defaultValue));
    const [isEmpty, setIsEmpty] = useState<boolean>(
        () => !stripHtmlToPlain(normalizeValue(value ?? defaultValue)),
    );
    const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});

    const syncEditorFromValue = useCallback((nextVal: string) => {
        const el = editorRef.current;
        if (!el) return;
        const formatted = nextVal.includes('<')
            ? nextVal
            : nextVal.replace(/\n/g, '<br>');
        if (el.innerHTML !== formatted) {
            el.innerHTML = formatted;
        }
        lastEmittedRef.current = nextVal;
        setIsEmpty(!stripHtmlToPlain(nextVal));
    }, []);

    useEffect(() => {
        const incoming = normalizeValue(value);
        if (value !== undefined && incoming !== lastEmittedRef.current) {
            syncEditorFromValue(incoming);
        }
    }, [value, syncEditorFromValue]);

    useEffect(() => {
        if (value === undefined && defaultValue !== undefined) {
            syncEditorFromValue(normalizeValue(defaultValue));
        }
    }, [defaultValue, value, syncEditorFromValue]);

    const updateActiveFormats = useCallback(() => {
        if (typeof document === 'undefined') return;
        try {
            setActiveFormats({
                bold: document.queryCommandState('bold'),
                italic: document.queryCommandState('italic'),
                underline: document.queryCommandState('underline'),
                insertUnorderedList: document.queryCommandState('insertUnorderedList'),
                insertOrderedList: document.queryCommandState('insertOrderedList'),
            });
        } catch {
            // Ignore command state errors when selection is outside editor
        }
    }, []);

    const emitChange = useCallback(() => {
        const el = editorRef.current;
        if (!el) return;
        const output = extractOutput(el);
        lastEmittedRef.current = output;
        setIsEmpty(!output);

        if (onChange) {
            const syntheticEvent = {
                target: { value: output, name: name ?? '', id: id ?? '' },
                currentTarget: { value: output, name: name ?? '', id: id ?? '' },
            } as unknown as React.ChangeEvent<HTMLTextAreaElement>;
            onChange(syntheticEvent);
        }
    }, [id, name, onChange]);

    const runCommand = (command: string, commandValue?: string) => {
        if (disabled) return;
        editorRef.current?.focus();
        document.execCommand(command, false, commandValue);
        updateActiveFormats();
        emitChange();
    };

    const handleLink = async () => {
        if (disabled) return;
        const url = await promptDialog({
            title: 'Sisipkan Tautan',
            message: 'Masukkan alamat URL tujuan (diawali https://).',
            defaultValue: 'https://',
            placeholder: 'https://contoh.com',
            confirmLabel: 'Sisipkan',
            cancelLabel: 'Batal',
        });
        if (url && url.trim() && url.trim() !== 'https://') {
            runCommand('createLink', url.trim());
        }
    };

    const minHeightPx = Math.max(96, rows * 28);
    const currentTextValue = normalizeValue(value ?? lastEmittedRef.current);

    const toolbarButtons = [
        { key: 'bold', icon: Bold, label: 'Bold', action: () => runCommand('bold') },
        { key: 'italic', icon: Italic, label: 'Italic', action: () => runCommand('italic') },
        { key: 'underline', icon: Underline, label: 'Underline', action: () => runCommand('underline') },
    ];

    const listButtons = [
        {
            key: 'insertUnorderedList',
            icon: List,
            label: 'Bullet List',
            action: () => runCommand('insertUnorderedList'),
        },
        {
            key: 'insertOrderedList',
            icon: ListOrdered,
            label: 'Numbered List',
            action: () => runCommand('insertOrderedList'),
        },
        {
            key: 'blockquote',
            icon: Quote,
            label: 'Quote',
            action: () => runCommand('formatBlock', 'blockquote'),
        },
    ];

    return (
        <div
            className={cn(
                'overflow-hidden rounded-xl border border-grey-border bg-white transition-all focus-within:border-dark-green focus-within:ring-2 focus-within:ring-dark-green/15',
                hasError && 'border-red-600 focus-within:border-red-600 focus-within:ring-red-600/15',
                disabled && 'cursor-not-allowed bg-ivory/60 opacity-75',
                className,
            )}
        >
            {/* Formatting Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-1 border-b border-grey-border bg-ivory/45 px-2.5 py-1.5">
                <div className="flex flex-wrap items-center gap-0.5">
                    {toolbarButtons.map((btn) => {
                        const Icon = btn.icon;
                        const active = !!activeFormats[btn.key];
                        return (
                            <button
                                key={btn.key}
                                type="button"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    btn.action();
                                }}
                                disabled={disabled}
                                title={btn.label}
                                aria-label={btn.label}
                                className={cn(
                                    'flex h-7 w-7 items-center justify-center rounded-md text-grey transition-colors hover:bg-dark-green/10 hover:text-dark-green',
                                    active && 'bg-dark-green/12 text-terracotta',
                                )}
                            >
                                <Icon className="h-3.5 w-3.5" />
                            </button>
                        );
                    })}

                    <span className="mx-1 h-4 w-px bg-grey-border" aria-hidden="true" />

                    {listButtons.map((btn) => {
                        const Icon = btn.icon;
                        const active = !!activeFormats[btn.key];
                        return (
                            <button
                                key={btn.key}
                                type="button"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    btn.action();
                                }}
                                disabled={disabled}
                                title={btn.label}
                                aria-label={btn.label}
                                className={cn(
                                    'flex h-7 w-7 items-center justify-center rounded-md text-grey transition-colors hover:bg-dark-green/10 hover:text-dark-green',
                                    active && 'bg-dark-green/12 text-terracotta',
                                )}
                            >
                                <Icon className="h-3.5 w-3.5" />
                            </button>
                        );
                    })}

                    <span className="mx-1 h-4 w-px bg-grey-border" aria-hidden="true" />

                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            handleLink();
                        }}
                        disabled={disabled}
                        title="Insert Link"
                        aria-label="Insert Link"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-grey transition-colors hover:bg-dark-green/10 hover:text-dark-green"
                    >
                        <Link2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('removeFormat');
                        }}
                        disabled={disabled}
                        title="Clear Formatting"
                        aria-label="Clear Formatting"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-grey transition-colors hover:bg-dark-green/10 hover:text-dark-green"
                    >
                        <RemoveFormatting className="h-3.5 w-3.5" />
                    </button>
                </div>

                <div className="flex items-center gap-0.5">
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('undo');
                        }}
                        disabled={disabled}
                        title="Undo"
                        aria-label="Undo"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-grey transition-colors hover:bg-dark-green/10 hover:text-dark-green"
                    >
                        <Undo2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('redo');
                        }}
                        disabled={disabled}
                        title="Redo"
                        aria-label="Redo"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-grey transition-colors hover:bg-dark-green/10 hover:text-dark-green"
                    >
                        <Redo2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            {/* Editable Surface */}
            <div className="relative">
                {isEmpty && placeholder && (
                    <div
                        className="pointer-events-none absolute top-2.5 right-3.5 left-3.5 text-sm font-normal text-grey/65 select-none"
                        aria-hidden="true"
                    >
                        {placeholder}
                    </div>
                )}

                <div
                    ref={editorRef}
                    id={id}
                    role="textbox"
                    aria-multiline="true"
                    aria-required={required}
                    contentEditable={!disabled}
                    suppressContentEditableWarning
                    onInput={emitChange}
                    onKeyUp={updateActiveFormats}
                    onMouseUp={updateActiveFormats}
                    onBlur={emitChange}
                    style={{ minHeight: `${minHeightPx}px` }}
                    className="missi-rich-editor px-3.5 py-2.5 text-sm leading-relaxed text-dark-green focus:outline-none"
                />

                {/* Synced hidden textarea for native HTML5 form validation */}
                <textarea
                    tabIndex={-1}
                    aria-hidden="true"
                    name={name}
                    required={required}
                    value={stripHtmlToPlain(currentTextValue)}
                    onChange={() => {}}
                    className="sr-only"
                />
            </div>
        </div>
    );
}
