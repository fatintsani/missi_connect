# MissiConnect

**Digital Ecosystem of Masjid Missi Islam Majalengka**  
*Lebih dari Sekadar Masjid, Tempat untuk Bertumbuh. / More Than a Mosque, A Place to Grow.*

**ONE ECOSYSTEM. MULTIPLE SERVICES. ONE PURPOSE.**

---

## Overview

**MissiConnect** adalah platform ekosistem digital terintegrasi untuk **Masjid Missi Islam Majalengka** (`583M+PJ9, Garawastu, Kec. Sindang, Kabupaten Majalengka, Jawa Barat 45471`). Platform ini menghubungkan pengalaman publik (informasi masjid, jadwal ibadah, program, donasi, komunitas, TPQ, dan galeri) dengan sistem manajemen terpadu bagi pengurus masjid.

Proyek ini dikembangkan secara bertahap. Saat ini **Phase 1 (Foundation, Public Website, Multi-Language & Basic CMS)** telah aktif dan terverifikasi.

---

## Technology Stack

- **Backend**: Laravel 13, PHP 8.4, Eloquent ORM, Laravel Form Requests, Policies & Middleware
- **Frontend**: React, TypeScript, Inertia.js, Tailwind CSS v4, Framer Motion, Lucide React
- **Typography**: Plus Jakarta Sans
- **Database**: PostgreSQL
- **Build & Quality**: Vite, TypeScript (`tsc`), Laravel Pint, PHPUnit

---

## Brand Identity & Design System

| Token | Hex | Usage |
|---|---|---|
| Dark Green | `#173F35` | Primary brand color, navigation, headings, footer |
| Soft Green | `#A8C5AE` | Secondary accents, subtle tints |
| Ivory | `#F5F1E8` | Main warm canvas background |
| White | `#FFFFFF` | Content surfaces & cards |
| Grey | `#737B78` | Secondary text & borders |
| Terracotta / Orange-Red | `#C96F4A` / `#FF541F` – `#E53B09` | Primary CTAs & emphasis |

---

## Implemented Features (Phase 1)

### 1. Public Website (`Missi Public`)
- **Home** (`/`): Full-bleed hero dengan `main.jpeg`, jadwal shalat & kajian, tentang masjid, 5 Pilar Ekosistem (*Missi Worship, Missi Learn, Missi Care, Missi Community, Missi Grow*), program unggulan (`ShowcaseCard`), agenda terdekat, sorotan donasi, galeri kegiatan, dan ajakan komunitas.
- **About Us** (`/about`): Profil, visi, misi, lima pilar, kepengurusan, fasilitas, dan rencana pengembangan.
- **Programs & Detail** (`/programs`, `/programs/{slug}`): Filter kategori, pencarian program, daftar acara mendatang, dan halaman detail program.
- **Contribute** (`/contribute`): Daftar kampanye infaq/wakaf dengan filter kategori, progres dana terverifikasi, dan modal instruksi transfer/QRIS.
- **Community** (`/community`): Informasi komunitas, divisi relawan, dan program pemuda/sosial.
- **TPQ Missi** (`/tpq`): Informasi pendidikan Al-Qur'an, jadwal belajar, kelas aktif, dokumentasi, dan tautan portal.
- **Gallery** (`/gallery`): Galeri foto dan video dengan filter kategori, filter media, dan lightbox modal.
- **Contact** (`/contact`): Alamat lengkap, tautan Google Maps, WhatsApp, email, dan formulir pesan ke pengurus (disimpan ke PostgreSQL dengan rate limiting).

### 2. Multi-Language (`ID` & `EN`)
- **Bahasa Default**: Bahasa Indonesia (`id`), dengan dukungan penuh Bahasa Inggris (`en`).
- **Flag Switcher**: Komponen `LanguageSwitcher` berbasis ikon bendera tanpa background di navbar, drawer mobile, halaman login, dan header admin.
- **Persistensi**: Perubahan bahasa berjalan tanpa reload halaman melalui `POST /locale` dan tersimpan pada `localStorage`, session Laravel, serta cookie `missi_locale`.
- **Terjemahan Terpusat**:
  - Frontend: `resources/js/i18n/id.ts`, `resources/js/i18n/en.ts`, `resources/js/i18n/index.ts`
  - Backend: `lang/id/messages.php`, `lang/en/messages.php`, dan `app/Http/Middleware/SetLocale.php`

### 3. Authentication & Basic CMS (`Missi Management System`)
- **Login Pengurus** (`/login`): Autentikasi berbasis session + proteksi role admin (`EnsureAdmin` middleware).
- **Dashboard Overview** (`/admin`): Statistik real-time dari database PostgreSQL, log aktivitas pengurus, dan pesan kontak terbaru.
- **Website Management / CMS** (`/admin/cms`): Mengatur bagian beranda (judul, subjudul, deskripsi, CTA, urutan, aktif/nonaktif), jadwal shalat, halaman CMS, dan status pesan masuk.
- **Programs** (`/admin/programs`), **Events** (`/admin/events`), **Gallery & Media** (`/admin/galleries`), dan **Settings** (`/admin/settings`).

---

## Project Structure

```text
app/
├── Http/
│   ├── Controllers/
│   │   ├── Admin/          # CMS, Programs, Events, Galleries, Settings, Overview
│   │   ├── AuthController.php
│   │   ├── LocaleController.php
│   │   └── PublicController.php
│   ├── Middleware/
│   │   ├── EnsureAdmin.php
│   │   ├── HandleInertiaRequests.php
│   │   └── SetLocale.php
│   └── Requests/
│       └── StoreContactMessageRequest.php
└── Models/                 # User, Role, Setting, HomepageSection, Page, Program, Event, PrayerSchedule, Campaign, Gallery, ContactMessage, ActivityLog
database/
├── migrations/             # PostgreSQL schema
└── seeders/                # DatabaseSeeder (demonstration data)
lang/
├── en/messages.php
└── id/messages.php
public/images/
├── main.jpeg
└── logo/
    ├── logo_main.png       # Normal color emblem
    ├── logo_main_white.png # White transparent emblem for dark surfaces
    └── logo_name.png
resources/js/
├── components/ui/          # Button, Badge, Card, ShowcaseCard, NavigationMenu, LanguageSwitcher, Modal, FormControls, etc.
├── i18n/                   # en.ts, id.ts, index.ts
├── layouts/                # PublicLayout.tsx, AdminLayout.tsx
└── pages/                  # Public/*, Auth/*, Admin/*
```

---

## Local Setup

### Prerequisites
- PHP 8.2+ (tested on PHP 8.4) with `pdo_pgsql` and `gd` extensions
- Composer
- Node.js 20+ & npm
- PostgreSQL

### Installation

1. **Install dependencies**:
   ```bash
   composer install
   npm install
   ```

2. **Configure environment** (`.env`):
   ```env
   APP_NAME="MissiConnect"
   APP_LOCALE=id

   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=missiconnect
   DB_USERNAME=postgres
   DB_PASSWORD=
   ```

3. **Create PostgreSQL databases**:
   ```sql
   CREATE DATABASE missiconnect;
   CREATE DATABASE missiconnect_test;
   ```

4. **Run migrations, seeders, and storage link**:
   ```bash
   php artisan key:generate
   php artisan storage:link
   php artisan migrate:fresh --seed
   ```

5. **Build frontend assets & start server**:
   ```bash
   npm run build
   php artisan serve
   ```
   For development with hot reload, run `npm run dev` alongside `php artisan serve`.

---

## Demo Admin Credentials

- **URL**: `/login`
- **Email**: `admin@missiconnect.id`
- **Password**: `MissiConnect2026!`

> **Note**: Jadwal shalat, program, dan data kampanye awal adalah data demonstrasi yang dapat diubah langsung melalui `/admin/cms` dan `/admin/settings`.

---

## Testing & Verification

```bash
# TypeScript typecheck
npx tsc --noEmit

# Production Vite build
npm run build

# Feature tests (PostgreSQL)
php artisan test --filter=MissiConnectPhaseOneTest
```

---

## Development Roadmap

- **Phase 1 (Completed)**: Foundation, Public Website, Multi-Language (`ID`/`EN`), Basic CMS & Settings.
- **Phase 2**: Program Management, Event Management, Dynamic Registration Forms, Participant Export.
- **Phase 3**: Donation Center, QRIS Display, Payment Confirmation, Admin Verification & Reports.
- **Phase 4**: Community & Volunteer Registration, TPQ Portal (Admin, Teacher, Parent), Attendance & Learning Records.
- **Phase 5**: Finance Management, Facility Management, Advanced Reports, Audit Logs, Granular RBAC.
