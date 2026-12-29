<?php

namespace Database\Seeders;

use App\Models\Campaign;
use App\Models\Event;
use App\Models\Gallery;
use App\Models\HomepageSection;
use App\Models\Page;
use App\Models\PrayerSchedule;
use App\Models\Program;
use App\Models\Role;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $superAdminRole = Role::query()->firstOrCreate(
            ['slug' => 'super-admin'],
            ['name' => 'Super Administrator', 'description' => 'Full access to MissiConnect Management System']
        );
        $cmsAdminRole = Role::query()->firstOrCreate(
            ['slug' => 'cms-admin'],
            ['name' => 'CMS Administrator', 'description' => 'Manage website content, programs, events, and galleries']
        );
        Role::query()->firstOrCreate(
            ['slug' => 'tpq-teacher'],
            ['name' => 'TPQ Teacher', 'description' => 'Manage assigned TPQ classes and learning records']
        );
        Role::query()->firstOrCreate(
            ['slug' => 'parent'],
            ['name' => 'TPQ Parent', 'description' => 'View linked student attendance and learning records']
        );

        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@missiconnect.id'],
            [
                'name' => 'Pengurus Masjid Missi Islam',
                'username' => 'admin',
                'password' => Hash::make('MissiConnect2026!'),
                'email_verified_at' => now(),
            ]
        );
        if (! $admin->username) {
            $admin->update(['username' => 'admin']);
        }
        $admin->roles()->syncWithoutDetaching([$superAdminRole->id, $cmsAdminRole->id]);

        $settings = [
            ['key' => 'mosque_name', 'value' => 'Masjid Missi Islam Majalengka', 'group' => 'brand'],
            ['key' => 'tagline', 'value' => 'More Than a Mosque, A Place to Grow.', 'group' => 'brand'],
            ['key' => 'ecosystem_philosophy', 'value' => 'ONE ECOSYSTEM. MULTIPLE SERVICES. ONE PURPOSE.', 'group' => 'brand'],
            ['key' => 'address', 'value' => '583M+PJ9, Garawastu, Kec. Sindang, Kabupaten Majalengka, Jawa Barat 45471', 'group' => 'contact'],
            ['key' => 'city', 'value' => 'Majalengka, Jawa Barat', 'group' => 'contact'],
            ['key' => 'whatsapp', 'value' => '6281234567890', 'group' => 'contact'],
            ['key' => 'email', 'value' => 'salam@missiconnect.id', 'group' => 'contact'],
            ['key' => 'instagram', 'value' => 'https://instagram.com/masjidmissiislam', 'group' => 'social'],
            ['key' => 'maps_url', 'value' => 'https://maps.app.goo.gl/SBvcVkSGyPN2ebGJA', 'group' => 'contact'],
            ['key' => 'demo_notice', 'value' => 'Data jadwal, program, dan kampanye pada lingkungan ini adalah data demonstrasi awal yang dapat dikelola melalui CMS.', 'group' => 'general'],
        ];

        foreach ($settings as $item) {
            Setting::query()->updateOrCreate(['key' => $item['key']], $item);
        }

        $sections = [
            [
                'key' => 'hero',
                'title' => 'More Than a Mosque, A Place to Grow.',
                'subtitle' => 'Ekosistem Digital Masjid Missi Islam Majalengka',
                'content' => [
                    'eyebrow' => 'Masjid Missi Islam Majalengka',
                    'description' => 'Ruang ibadah yang hangat, pusat pembelajaran Al-Qur\'an, gerakan kepedulian sosial, dan rumah bertumbuh bagi generasi muda Majalengka.',
                    'image' => '/images/main.jpeg',
                    'secondary_cta_label' => 'Explore Missi',
                    'secondary_cta_href' => '/programs',
                ],
                'is_enabled' => true,
                'sort_order' => 1,
                'cta_label' => 'Support Missi',
                'cta_href' => '/contribute',
            ],
            [
                'key' => 'prayer_info',
                'title' => 'Jadwal Ibadah & Kajian Terdekat',
                'subtitle' => 'Informasi waktu shalat berjamaah dan majelis ilmu (data demonstrasi terjadwal admin)',
                'content' => ['note' => 'Jadwal dikelola oleh pengurus masjid melalui CMS.'],
                'is_enabled' => true,
                'sort_order' => 2,
                'cta_label' => 'Lihat Semua Agenda',
                'cta_href' => '/programs',
            ],
            [
                'key' => 'about_missi',
                'title' => 'Menghadirkan Masjid sebagai Pusat Peradaban yang Ramah & Terbuka',
                'subtitle' => 'Tentang Masjid Missi Islam Majalengka',
                'content' => [
                    'description' => 'Berdiri di tengah masyarakat Majalengka dengan arsitektur terbuka dan hangat, Masjid Missi Islam memadukan kekhusyukan ibadah, pendidikan TPQ, pemberdayaan pemuda, dan aksi sosial yang terukur.',
                    'history_highlight' => 'Dibangun atas semangat gotong royong jamaah untuk menciptakan masjid yang inklusif bagi keluarga, pelajar, dan musafir.',
                    'image' => '/images/main.jpeg',
                ],
                'is_enabled' => true,
                'sort_order' => 3,
                'cta_label' => 'Tentang Kami',
                'cta_href' => '/about',
            ],
            [
                'key' => 'ecosystem',
                'title' => 'Ekosistem Missi: Lima Pilar Pelayanan',
                'subtitle' => 'ONE ECOSYSTEM. MULTIPLE SERVICES. ONE PURPOSE.',
                'content' => [
                    'pillars' => [
                        ['name' => 'Missi Worship', 'description' => 'Layanan ibadah harian, shalat Jumat, kajian tematik, dan pembinaan ruhiyah jamaah.'],
                        ['name' => 'Missi Learn', 'description' => 'TPQ Missi Islam, tahsin dewasa, kelas bahasa Arab, dan literasi keislaman.'],
                        ['name' => 'Missi Care', 'description' => 'Jum\'at Berbagi, santunan yatim-dhuafa, dan respons kemanusiaan warga Majalengka.'],
                        ['name' => 'Missi Community', 'description' => 'Wadah relawan, remaja masjid, diskusi kreatif, dan kolaborasi lintas komunitas.'],
                        ['name' => 'Missi Grow', 'description' => 'Pemberdayaan ekonomi jamaah, wakaf produktif, dan pengembangan fasilitas masjid.'],
                    ],
                ],
                'is_enabled' => true,
                'sort_order' => 4,
                'cta_label' => 'Jelajahi Pilar',
                'cta_href' => '/about',
            ],
            [
                'key' => 'featured_programs',
                'title' => 'Program Unggulan Ekosistem',
                'subtitle' => 'Dirancang untuk menghadirkan manfaat nyata bagi seluruh lapisan jamaah.',
                'content' => [],
                'is_enabled' => true,
                'sort_order' => 5,
                'cta_label' => 'Explore Programs',
                'cta_href' => '/programs',
            ],
            [
                'key' => 'upcoming_events',
                'title' => 'Agenda & Kajian Mendatang',
                'subtitle' => 'Ikuti kajian rutin, pelatihan, dan kegiatan komunitas di Masjid Missi Islam.',
                'content' => [],
                'is_enabled' => true,
                'sort_order' => 6,
                'cta_label' => 'Lihat Semua Program',
                'cta_href' => '/programs',
            ],
            [
                'key' => 'contribution',
                'title' => 'Berbagi Kebaikan Bersama Masjid Missi',
                'subtitle' => 'Setiap kontribusi terverifikasi disalurkan secara transparan untuk program umat.',
                'content' => [],
                'is_enabled' => true,
                'sort_order' => 7,
                'cta_label' => 'Contribute Now',
                'cta_href' => '/contribute',
            ],
            [
                'key' => 'latest_activities',
                'title' => 'Dokumentasi Kegiatan Terbaru',
                'subtitle' => 'Potret kebersamaan jamaah, santri TPQ, dan relawan di Masjid Missi Islam.',
                'content' => [],
                'is_enabled' => true,
                'sort_order' => 8,
                'cta_label' => 'Buka Galeri',
                'cta_href' => '/gallery',
            ],
            [
                'key' => 'join_community',
                'title' => 'Bertumbuh Bersama Komunitas Missi',
                'subtitle' => 'Ambil bagian sebagai relawan, pengajar muda, atau mitra kolaborasi kebaikan.',
                'content' => [
                    'description' => 'Masjid yang hidup digerakkan oleh jamaah yang peduli. Bergabunglah dalam tim relawan media, kepanitiaan kajian, logistik Jum\'at Berbagi, atau pendampingan TPQ.',
                ],
                'is_enabled' => true,
                'sort_order' => 9,
                'cta_label' => 'Join Community',
                'cta_href' => '/community',
            ],
        ];

        foreach ($sections as $section) {
            HomepageSection::query()->updateOrCreate(['key' => $section['key']], $section);
        }

        $prayers = [
            ['prayer_name' => 'Subuh', 'adhan_time' => '04:22', 'iqamah_time' => '04:32', 'notes' => 'Dilanjutkan kultum singkat', 'sort_order' => 1],
            ['prayer_name' => 'Dzuhur', 'adhan_time' => '11:54', 'iqamah_time' => '12:04', 'notes' => 'Shalat berjamaah ruang utama', 'sort_order' => 2],
            ['prayer_name' => 'Ashar', 'adhan_time' => '15:18', 'iqamah_time' => '15:28', 'notes' => 'Terbuka bagi musafir & pekerja', 'sort_order' => 3],
            ['prayer_name' => 'Maghrib', 'adhan_time' => '18:04', 'iqamah_time' => '18:12', 'notes' => 'Kajian ba\'da Maghrib Rabu & Ahad', 'sort_order' => 4],
            ['prayer_name' => 'Isya', 'adhan_time' => '19:17', 'iqamah_time' => '19:27', 'notes' => 'Tahsin & halaqah remaja', 'sort_order' => 5],
        ];

        foreach ($prayers as $prayer) {
            PrayerSchedule::query()->updateOrCreate(['prayer_name' => $prayer['prayer_name']], $prayer);
        }

        $programs = [
            [
                'title' => 'Kajian Rutin Majelis Ilmu Majalengka',
                'slug' => 'kajian-rutin-majelis-ilmu',
                'category' => 'Worship and Islamic Activities',
                'summary' => 'Pembinaan aqidah, fiqih ibadah sehari-hari, dan adab bermasyarakat bersama asatidz lokal.',
                'description' => 'Program kajian pekanan yang dirancang dengan bahasa hangat dan kontekstual agar mudah diikuti oleh keluarga, mahasiswa, dan profesional muda di Majalengka.',
                'objectives' => "1. Memperkuat pemahaman dasar aqidah dan ibadah.\n2. Menyediakan ruang tanya jawab keagamaan yang ramah.\n3. Menghidupkan budaya belajar di lingkungan masjid.",
                'target_participants' => 'Jamaah umum, keluarga, dan pemuda Majalengka',
                'location' => 'Ruang Utama Masjid Missi Islam',
                'schedule_text' => 'Setiap Rabu & Ahad, Ba\'da Maghrib',
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'open',
                'is_featured' => true,
                'status' => 'published',
                'published_at' => now(),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'TPQ Missi Islam Generasi Qur\'ani',
                'slug' => 'tpq-missi-islam-generasi-qurani',
                'category' => 'Education',
                'summary' => 'Pendidikan membaca Al-Qur\'an, hafalan surat pendek, dan pembiasaan akhlak mulia untuk anak.',
                'description' => 'Lembaga pendidikan Al-Qur\'an sore hari dengan metode pembelajaran aktif, rasio guru-santri yang terjaga, dan laporan perkembangan berkala untuk orang tua.',
                'objectives' => "1. Membimbing santri membaca Al-Qur'an sesuai kaidah tajwid.\n2. Menanamkan kecintaan kepada masjid sejak dini.\n3. Melibatkan orang tua dalam pemantauan belajar.",
                'target_participants' => 'Anak usia 5–12 tahun',
                'location' => 'Sayap Pendidikan TPQ Missi',
                'schedule_text' => 'Senin – Jumat, 15.30 – 17.00 WIB',
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'open',
                'is_featured' => true,
                'status' => 'published',
                'published_at' => now(),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'Jum\'at Berbagi & Dapur Peduli',
                'slug' => 'jumat-berbagi-dapur-peduli',
                'category' => 'Social and Humanity',
                'summary' => 'Distribusi paket makanan siap santap dan kebutuhan pokok bagi pekerja harian serta dhuafa.',
                'description' => 'Gerakan sosial mingguan yang melibatkan donatur dan relawan muda untuk menyalurkan makanan bergizi setiap hari Jumat selepas shalat Jumat.',
                'objectives' => "1. Meringankan beban warga sekitar masjid dan pekerja harian.\n2. Mengajak generasi muda terlibat langsung dalam kerja sosial.\n3. Menjaga transparansi penyaluran amanah jamaah.",
                'target_participants' => 'Warga prasejahtera, lansia, dan pekerja lapangan',
                'location' => 'Selasar Masjid Missi Islam',
                'schedule_text' => 'Setiap Hari Jumat, 12.30 WIB',
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'open',
                'is_featured' => true,
                'status' => 'published',
                'published_at' => now(),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'Missi Youth Circle & Volunteer Lab',
                'slug' => 'missi-youth-circle',
                'category' => 'Youth and Community',
                'summary' => 'Ruang kolaborasi pemuda Majalengka untuk berkarya melalui media dakwah, mentoring, dan aksi sosial.',
                'description' => 'Komunitas anak muda masjid yang memadukan diskusi tematik, pengembangan keterampilan digital, serta kepanitiaan program-program Masjid Missi.',
                'objectives' => "1. Menjadikan masjid sebagai ruang ketiga yang positif bagi pemuda.\n2. Melatih kepemimpinan dan kerja tim relawan.\n3. Menghasilkan konten dakwah yang relevan.",
                'target_participants' => 'Pelajar, mahasiswa, dan profesional muda (16–30 tahun)',
                'location' => 'Ruang Komunitas Lantai 2',
                'schedule_text' => 'Sabtu Pekan ke-2 & ke-4, 16.00 WIB',
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'open',
                'is_featured' => false,
                'status' => 'published',
                'published_at' => now(),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'Klinik Usaha & Pemberdayaan Jamaah',
                'slug' => 'klinik-usaha-pemberdayaan-jamaah',
                'category' => 'Empowerment',
                'summary' => 'Pendampingan manajemen keuangan mikro dan penguatan UMKM berbasis masjid.',
                'description' => 'Program pemberdayaan ekonomi jamaah melalui pelatihan pencatatan usaha sederhana, akses jejaring pasar lokal, dan penguatan etika bisnis Islam.',
                'objectives' => "1. Meningkatkan kemandirian ekonomi keluarga jamaah.\n2. Menghubungkan pelaku UMKM lokal dengan komunitas masjid.",
                'target_participants' => 'Pelaku UMKM dan keluarga jamaah',
                'location' => 'Aula Serbaguna Masjid Missi',
                'schedule_text' => 'Sebulan sekali, Ahad pagi',
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'upcoming',
                'is_featured' => false,
                'status' => 'published',
                'published_at' => now(),
                'created_by' => $admin->id,
            ],
        ];

        foreach ($programs as $programData) {
            Program::query()->updateOrCreate(['slug' => $programData['slug']], $programData);
        }

        $events = [
            [
                'title' => 'Kajian Tematik: Menata Hati di Tengah Kesibukan',
                'slug' => 'kajian-tematik-menata-hati',
                'category' => 'kajian',
                'description' => 'Kajian ba\'da Maghrib membahas manajemen hati, ketenangan ibadah, dan keseimbangan hidup muslim masa kini.',
                'speaker' => 'Ustadz Ahmad Fauzan, Lc.',
                'location' => 'Ruang Utama Masjid Missi Islam',
                'starts_at' => now()->addDays(4)->setTime(18, 30),
                'ends_at' => now()->addDays(4)->setTime(20, 0),
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'open',
                'is_featured' => true,
                'status' => 'published',
            ],
            [
                'title' => 'Ahad Subuh Berkah & Sarapan Jamaah',
                'slug' => 'ahad-subuh-berkah',
                'category' => 'worship',
                'description' => 'Shalat Subuh berjamaah dilanjutkan tausiyah ringan dan ramah tamah sarapan bersama warga sekitar.',
                'speaker' => 'Ustadz H. Deden Hidayat',
                'location' => 'Masjid Missi Islam Majalengka',
                'starts_at' => now()->addDays(6)->setTime(4, 22),
                'ends_at' => now()->addDays(6)->setTime(6, 30),
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'info_only',
                'is_featured' => true,
                'status' => 'published',
            ],
            [
                'title' => 'Open House & Silaturahmi Wali Santri TPQ Missi',
                'slug' => 'open-house-wali-santri-tpq',
                'category' => 'education',
                'description' => 'Pengenalan kurikulum semester baru TPQ Missi Islam dan sesi dialog bersama para pengajar.',
                'speaker' => 'Tim Pengajar TPQ Missi',
                'location' => 'Sayap Pendidikan TPQ Missi',
                'starts_at' => now()->addDays(10)->setTime(9, 0),
                'ends_at' => now()->addDays(10)->setTime(11, 30),
                'cover_image' => '/images/main.jpeg',
                'registration_status' => 'open',
                'is_featured' => true,
                'status' => 'published',
            ],
        ];

        foreach ($events as $eventData) {
            Event::query()->updateOrCreate(['slug' => $eventData['slug']], $eventData);
        }

        $campaigns = [
            [
                'title' => 'Wakaf Jariyah Pengembangan Ruang Belajar TPQ',
                'slug' => 'wakaf-jariyah-ruang-belajar-tpq',
                'category' => 'Wakaf Jariyah',
                'summary' => 'Perluasan ruang kelas yang nyaman dan ramah anak bagi santri TPQ Masjid Missi Islam.',
                'description' => 'Dana wakaf yang terverifikasi akan dialokasikan untuk penambahan sekat akustik, rak mushaf, serta pendingin udara di ruang belajar TPQ.',
                'target_amount' => 150000000,
                'verified_amount' => 0,
                'qris_image' => null,
                'bank_info' => [
                    'bank_name' => 'Bank Syariah Indonesia (BSI)',
                    'account_number' => '7100-2026-01',
                    'account_name' => 'Yayasan Masjid Missi Islam Majalengka',
                ],
                'status' => 'active',
                'is_featured' => true,
            ],
            [
                'title' => 'Program Rutin Jum\'at Berbagi Majalengka',
                'slug' => 'program-rutin-jumat-berbagi',
                'category' => "Jum'at Berbagi",
                'summary' => 'Penyediaan 200 porsi makanan hangat setiap Jumat untuk jamaah dan warga membutuhkan.',
                'description' => 'Kontribusi Anda membantu dapur relawan Masjid Missi menyediakan paket makan siang bergizi secara konsisten setiap pekan.',
                'target_amount' => 24000000,
                'verified_amount' => 0,
                'qris_image' => null,
                'bank_info' => [
                    'bank_name' => 'Bank Syariah Indonesia (BSI)',
                    'account_number' => '7100-2026-02',
                    'account_name' => 'Infaq Sosial Masjid Missi Islam',
                ],
                'status' => 'active',
                'is_featured' => true,
            ],
            [
                'title' => 'Operasional & Pemeliharaan Fasilitas Masjid',
                'slug' => 'operasional-pemeliharaan-masjid',
                'category' => 'Operasional Masjid',
                'summary' => 'Dukungan kebersihan, listrik, air wudhu, dan tata suara demi kenyamanan beribadah jamaah.',
                'description' => 'Menjaga masjid tetap bersih, wangi, dan nyaman digunakan dari Subuh hingga Isya setiap hari.',
                'target_amount' => 45000000,
                'verified_amount' => 0,
                'qris_image' => null,
                'bank_info' => [
                    'bank_name' => 'Bank Syariah Indonesia (BSI)',
                    'account_number' => '7100-2026-03',
                    'account_name' => 'Operasional Masjid Missi Islam',
                ],
                'status' => 'active',
                'is_featured' => true,
            ],
        ];

        foreach ($campaigns as $campaignData) {
            Campaign::query()->updateOrCreate(['slug' => $campaignData['slug']], $campaignData);
        }

        $galleries = [
            [
                'title' => 'Fasad Hangat Masjid Missi Islam di Senja Hari',
                'slug' => 'fasad-hangat-masjid-missi-islam',
                'category' => 'Development',
                'media_type' => 'photo',
                'media_url' => '/images/main.jpeg',
                'thumbnail_url' => '/images/main.jpeg',
                'caption' => 'Arsitektur batu alam terbuka Masjid Missi Islam Majalengka yang menyambut jamaah dengan hangat.',
                'taken_at' => now()->subDays(12)->toDateString(),
                'is_featured' => true,
                'status' => 'published',
            ],
            [
                'title' => 'Suasana Kajian & Silaturahmi Jamaah',
                'slug' => 'suasana-kajian-silaturahmi-jamaah',
                'category' => 'Worship',
                'media_type' => 'photo',
                'media_url' => '/images/main.jpeg',
                'thumbnail_url' => '/images/main.jpeg',
                'caption' => 'Dokumentasi kegiatan ibadah dan majelis ilmu bersama masyarakat Majalengka.',
                'taken_at' => now()->subDays(7)->toDateString(),
                'is_featured' => true,
                'status' => 'published',
            ],
            [
                'title' => 'Pembelajaran Santri TPQ Missi Islam',
                'slug' => 'pembelajaran-santri-tpq-missi',
                'category' => 'Education',
                'media_type' => 'photo',
                'media_url' => '/images/main.jpeg',
                'thumbnail_url' => '/images/main.jpeg',
                'caption' => 'Suasana belajar Al-Qur\'an sore hari yang kondusif dan menyenangkan.',
                'taken_at' => now()->subDays(3)->toDateString(),
                'is_featured' => true,
                'status' => 'published',
            ],
        ];

        foreach ($galleries as $galleryData) {
            Gallery::query()->updateOrCreate(['slug' => $galleryData['slug']], $galleryData);
        }

        Page::query()->updateOrCreate(
            ['slug' => 'profil-masjid-missi'],
            [
                'title' => 'Profil Resmi Masjid Missi Islam Majalengka',
                'summary' => 'Sejarah, visi, misi, dan arah pengembangan Masjid Missi Islam Majalengka.',
                'content' => 'Masjid Missi Islam Majalengka hadir sebagai rumah ibadah dan pusat pertumbuhan umat. Dengan filosofi One Ecosystem, Multiple Services, One Purpose, seluruh layanan ibadah, pendidikan TPQ, kepedulian sosial, dan komunitas saling terhubung.',
                'status' => 'published',
                'published_at' => now(),
                'created_by' => $admin->id,
                'updated_by' => $admin->id,
            ]
        );

        $this->call(PhaseTwoSeeder::class);
        $this->call(PhaseThreeSeeder::class);
        $this->call(PhaseFourSeeder::class);
        $this->call(PhaseFiveSeeder::class);
    }
}
