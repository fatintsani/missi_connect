import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import type { ComponentType } from 'react';
import { FeedbackProvider } from '@/components/ui/Feedback';
import { ImagePreviewProvider } from '@/components/ui/ImagePreview';
import { applyAccessibilitySettings, loadAccessibilitySettings } from '@/lib/accessibility';

applyAccessibilitySettings(loadAccessibilitySettings());

const appName = import.meta.env.VITE_APP_NAME || 'MissiConnect';

createInertiaApp({
    title: (title) => (title ? `${title} | ${appName}` : appName),
    resolve: (name) => {
        const pages = import.meta.glob<{ default: ComponentType<unknown> }>('./pages/**/*.tsx', {
            eager: true,
        });
        const page = pages[`./pages/${name}.tsx`];
        if (!page) {
            throw new Error(`Page not found: ./pages/${name}.tsx`);
        }
        return page;
    },
    setup({ el, App, props }) {
        if (!el) return;
        createRoot(el).render(
            <FeedbackProvider>
                <ImagePreviewProvider>
                    <App {...props} />
                </ImagePreviewProvider>
            </FeedbackProvider>,
        );
    },
    progress: {
        color: '#C96F4A',
    },
});
