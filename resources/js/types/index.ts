export interface User {
    id: number;
    name: string;
    username: string | null;
    email: string;
    roles: string[];
    passkeys?: {
        id: number;
        name: string;
        last_used_at: string | null;
    }[];
}

export interface SiteSettings {
    mosque_name?: string;
    tagline?: string;
    address?: string;
    city?: string;
    whatsapp?: string;
    email?: string;
    instagram?: string;
    maps_url?: string;
    [key: string]: string | undefined;
}

export interface HomepageSection {
    id: number;
    key: string;
    title: string;
    subtitle: string | null;
    content: Record<string, unknown>;
    is_enabled: boolean;
    sort_order: number;
    cta_label: string | null;
    cta_href: string | null;
}

export interface Program {
    id: number;
    title: string;
    slug: string;
    category: string;
    summary: string;
    description: string;
    objectives: string | null;
    target_participants: string | null;
    location: string | null;
    schedule_text: string | null;
    cover_image: string | null;
    registration_status: 'open' | 'closed' | 'upcoming';
    is_featured: boolean;
    status: 'draft' | 'published';
    published_at: string | null;
}

export interface MosqueEvent {
    id: number;
    program_id: number | null;
    title: string;
    slug: string;
    category: string;
    description: string | null;
    speaker: string | null;
    location: string | null;
    starts_at: string;
    ends_at: string | null;
    cover_image: string | null;
    registration_status: 'open' | 'closed' | 'info_only';
    is_featured: boolean;
    status: 'draft' | 'published';
}

export interface PrayerSchedule {
    id: number;
    prayer_name: string;
    adhan_time: string;
    iqamah_time: string | null;
    notes: string | null;
    sort_order: number;
    is_active: boolean;
}

export interface Campaign {
    id: number;
    title: string;
    slug: string;
    category: string;
    summary: string;
    description: string;
    target_amount: number;
    verified_amount: number;
    qris_image: string | null;
    bank_info: {
        bank_name?: string;
        account_number?: string;
        account_name?: string;
    } | null;
    status: 'active' | 'completed' | 'draft';
    is_featured: boolean;
}

export interface GalleryItem {
    id: number;
    title: string;
    slug: string;
    category: string;
    media_type: 'photo' | 'video';
    media_url: string;
    thumbnail_url: string | null;
    caption: string | null;
    taken_at: string | null;
    is_featured: boolean;
    status: 'draft' | 'published';
}

export interface CmsPage {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    content: string;
    status: 'draft' | 'published';
    published_at: string | null;
}

export interface SharedProps {
    [key: string]: unknown;
    locale: 'en' | 'id';
    auth: {
        user: User | null;
    };
    flash: {
        success: string | null;
        error: string | null;
    };
    site: SiteSettings;
}
