import React from 'react';
import { cn } from '@/lib/utils';

const HAS_HTML_TAG = /<\/?[a-z][\s\S]*>/i;

export function sanitizeRichHtml(input?: string | null): string {
    if (!input) return '';
    let html = String(input).trim();
    if (!html) return '';

    if (!HAS_HTML_TAG.test(html)) {
        return html
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br />');
    }

    // Remove dangerous tags and their contents
    html = html.replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*>[\s\S]*?<\/\1>/gi, '');
    html = html.replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*\/?>/gi, '');

    // Remove inline event handlers (onclick, onerror, etc.) and javascript: URLs
    html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    html = html.replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2');

    return html;
}

export function stripHtmlToText(input?: string | null): string {
    if (!input) return '';
    const str = String(input);
    if (!HAS_HTML_TAG.test(str) && !str.includes('&')) {
        return str.trim();
    }

    return str
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/(div|p|li|h[1-6]|blockquote)>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#039;|&#39;/gi, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

export function RichTextContent({
    html,
    className,
}: {
    html?: string | null;
    className?: string;
}) {
    const cleanHtml = sanitizeRichHtml(html);
    if (!cleanHtml) return null;

    return (
        <div
            className={cn(
                'rich-text-content break-words [&_a]:text-terracotta [&_a]:underline [&_b]:font-semibold [&_strong]:font-semibold [&_em]:italic [&_i]:italic [&_u]:underline [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-terracotta/60 [&_blockquote]:pl-3 [&_blockquote]:italic [&_p]:mb-2 [&_p:last-child]:mb-0',
                className,
            )}
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
    );
}
