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
    quota?: number | null;
    registration_deadline?: string | null;
    active_registrations_count?: number;
    remaining_quota?: number | null;
    is_registration_open?: boolean;
    form_fields_count?: number;
    registrations_count?: number;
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
    quota?: number | null;
    registration_deadline?: string | null;
    remaining_quota?: number | null;
    is_registration_open?: boolean;
    registrations_count?: number;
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

export type FormFieldType =
    | 'text'
    | 'textarea'
    | 'number'
    | 'email'
    | 'phone'
    | 'select'
    | 'radio'
    | 'checkbox'
    | 'date';

export interface FormField {
    id: number;
    program_id: number | null;
    event_id: number | null;
    label: string;
    name: string;
    type: FormFieldType;
    placeholder: string | null;
    help_text: string | null;
    options: string[] | null;
    is_required: boolean;
    sort_order: number;
    is_active: boolean;
}

export type RegistrationStatus = 'pending' | 'confirmed' | 'waitlisted' | 'cancelled';

export interface Registration {
    id: number;
    registration_code: string;
    program_id: number | null;
    event_id: number | null;
    user_id: number | null;
    participant_name: string;
    participant_email: string;
    participant_phone: string | null;
    status: RegistrationStatus;
    answers: Record<string, string | boolean | number | null> | null;
    notes: string | null;
    admin_notes: string | null;
    confirmed_at: string | null;
    checked_in_at: string | null;
    created_at: string;
    program?: {
        id: number;
        title: string;
        slug: string;
        category?: string;
        location?: string | null;
        schedule_text?: string | null;
    } | null;
    event?: {
        id: number;
        title: string;
        starts_at?: string;
        location?: string | null;
    } | null;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

export type DonationStatus = 'pending' | 'review' | 'verified' | 'rejected';

export interface DonationVerification {
    id: number;
    donation_id: number;
    reviewer_id: number | null;
    from_status: string;
    to_status: string;
    notes: string | null;
    created_at: string;
    reviewer?: { id: number; name: string } | null;
}

export interface Donation {
    id: number;
    donation_code: string;
    campaign_id: number;
    donor_name: string;
    donor_email: string | null;
    donor_phone: string | null;
    is_anonymous: boolean;
    amount: number;
    payment_method: 'qris' | 'bank_transfer' | 'cash';
    payment_reference: string | null;
    evidence_path: string | null;
    notes: string | null;
    status: DonationStatus;
    verified_at: string | null;
    rejection_reason: string | null;
    created_at: string;
    campaign?: { id: number; title: string; slug: string } | null;
    verifier?: { id: number; name: string } | null;
    verifications?: DonationVerification[];
}

export interface CampaignUpdate {
    id: number;
    campaign_id: number;
    title: string;
    content: string;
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
