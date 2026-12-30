import { useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { en } from './en';
import { id } from './id';
import type { SharedProps } from '@/types';

export type Locale = 'en' | 'id';

const dictionaries = { en, id } as const;
const STORAGE_KEY = 'missi_locale';

let currentLocale: Locale | null = null;
const listeners = new Set<(loc: Locale) => void>();

function broadcastLocale(next: Locale) {
    currentLocale = next;
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, next);
        document.documentElement.lang = next;
    }
    listeners.forEach((fn) => fn(next));
}

export function useI18n() {
    const { props } = usePage<SharedProps>();
    const serverLocale: Locale = props.locale === 'id' ? 'id' : 'en';

    const [locale, setLocalState] = useState<Locale>(() => {
        if (currentLocale) return currentLocale;
        if (typeof window !== 'undefined') {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved === 'en' || saved === 'id') return saved;
        }
        return serverLocale;
    });

    useEffect(() => {
        listeners.add(setLocalState);
        return () => {
            listeners.delete(setLocalState);
        };
    }, []);

    useEffect(() => {
        if (props.locale === 'en' || props.locale === 'id') {
            if (currentLocale !== props.locale) {
                broadcastLocale(props.locale);
            }
        }
    }, [props.locale]);

    const setLocale = (next: Locale) => {
        if (next === locale) return;
        broadcastLocale(next);
        router.post(
            '/locale',
            { locale: next },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const t = dictionaries[locale];

    return { locale, setLocale, t };
}
