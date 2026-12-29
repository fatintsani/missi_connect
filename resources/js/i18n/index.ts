import { useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { en } from './en';
import { id } from './id';
import type { SharedProps } from '@/types';

export type Locale = 'en' | 'id';

const dictionaries = { en, id } as const;
const STORAGE_KEY = 'missi_locale';

export function useI18n() {
    const { props } = usePage<SharedProps>();
    const serverLocale: Locale = props.locale === 'en' ? 'en' : 'id';

    const [locale, setLocalState] = useState<Locale>(() => {
        if (typeof window !== 'undefined') {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved === 'en' || saved === 'id') return saved;
        }
        return serverLocale;
    });

    useEffect(() => {
        if (props.locale === 'en' || props.locale === 'id') {
            setLocalState(props.locale);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(STORAGE_KEY, props.locale);
                document.documentElement.lang = props.locale;
            }
        }
    }, [props.locale]);

    const setLocale = (next: Locale) => {
        if (next === locale) return;
        setLocalState(next);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(STORAGE_KEY, next);
            document.documentElement.lang = next;
        }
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
