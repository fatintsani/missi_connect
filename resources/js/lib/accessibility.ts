export type ThemeMode = 'light' | 'dark';
export type FontSizeScale = 'md' | 'lg' | 'xl';

export interface AccessibilitySettings {
    theme: ThemeMode;
    fontSize: FontSizeScale;
    highContrast: boolean;
    reducedMotion: boolean;
    underlineLinks: boolean;
}

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
    theme: 'light',
    fontSize: 'md',
    highContrast: false,
    reducedMotion: false,
    underlineLinks: false,
};

const STORAGE_KEY = 'missi_accessibility';

export function loadAccessibilitySettings(): AccessibilitySettings {
    if (typeof window === 'undefined') return DEFAULT_ACCESSIBILITY;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_ACCESSIBILITY;
        return { ...DEFAULT_ACCESSIBILITY, ...JSON.parse(raw) };
    } catch {
        return DEFAULT_ACCESSIBILITY;
    }
}

export function applyAccessibilitySettings(settings: AccessibilitySettings): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.removeAttribute('data-font');

    if (settings.theme === 'dark') {
        root.setAttribute('data-theme', 'dark');
    } else {
        root.removeAttribute('data-theme');
    }

    if (settings.fontSize !== 'md') {
        root.setAttribute('data-font-size', settings.fontSize);
    } else {
        root.removeAttribute('data-font-size');
    }

    if (settings.highContrast) {
        root.setAttribute('data-contrast', 'high');
    } else {
        root.removeAttribute('data-contrast');
    }

    if (settings.reducedMotion) {
        root.setAttribute('data-motion', 'reduced');
    } else {
        root.removeAttribute('data-motion');
    }

    if (settings.underlineLinks) {
        root.setAttribute('data-links', 'underline');
    } else {
        root.removeAttribute('data-links');
    }

    if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }
}
