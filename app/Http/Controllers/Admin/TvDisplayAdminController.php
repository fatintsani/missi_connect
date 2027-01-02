<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\PrayerSchedule;
use App\Models\Setting;
use App\Models\TvInfaqCard;
use App\Models\TvSlide;
use App\Models\TvTicker;
use App\Services\MurottalService;
use App\Services\TvDisplayService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TvDisplayAdminController extends Controller
{
    public function index(TvDisplayService $tvService, MurottalService $murottalService): Response
    {
        return Inertia::render('Admin/TvDisplay/Index', [
            'config' => $tvService->getConfig(),
            'slides' => TvSlide::query()
                ->with('campaign:id,title,slug')
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(),
            'infaqCards' => TvInfaqCard::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(),
            'tickers' => TvTicker::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(),
            'campaigns' => Campaign::query()
                ->active()
                ->orderBy('title')
                ->get(['id', 'title', 'slug']),
            'prayers' => PrayerSchedule::query()->orderBy('sort_order')->get(),
            'murottalQaris' => MurottalService::QARI_OPTIONS,
            'murottalSurahs' => array_map(fn (array $s) => [
                'nomor' => $s['nomor'],
                'namaLatin' => $s['namaLatin'],
                'arti' => $s['arti'],
                'jumlahAyat' => $s['jumlahAyat'],
            ], $murottalService->getSurahList()),
            'previewUrl' => url('/tv'),
        ]);
    }

    public function updateConfig(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
            'theme' => ['required', 'in:missi-emerald,missi-ivory,midnight-gold'],
            'mosque_name' => ['required', 'string', 'max:180'],
            'tagline' => ['nullable', 'string', 'max:180'],
            'logo_url' => ['nullable', 'string', 'max:500'],
            'logo_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp,svg', 'max:2048'],
            'timezone' => ['required', 'in:Asia/Jakarta,Asia/Makassar,Asia/Jayapura'],
            'hijri_offset' => ['required', 'integer', 'min:-2', 'max:2'],
            'show_seconds' => ['required', 'boolean'],
            'show_hijri' => ['required', 'boolean'],
            'show_terbit' => ['required', 'boolean'],
            'show_qris' => ['required', 'boolean'],
            'show_ticker' => ['required', 'boolean'],
            'friday_jumat_mode' => ['required', 'boolean'],
            'slide_duration' => ['required', 'integer', 'min:3', 'max:120'],
            'slide_transition' => ['required', 'in:fade,slide,zoom'],
            'video_muted' => ['required', 'boolean'],
            'qris_rotate_seconds' => ['required', 'integer', 'min:5', 'max:120'],
            'ticker_badge' => ['required', 'string', 'max:30'],
            'ticker_speed' => ['required', 'in:slow,normal,fast'],
            'refresh_interval' => ['required', 'integer', 'min:15', 'max:600'],
            'iqamah_countdown_enabled' => ['required', 'boolean'],
            'iqamah_subuh' => ['required', 'integer', 'min:1', 'max:45'],
            'iqamah_dzuhur' => ['required', 'integer', 'min:1', 'max:45'],
            'iqamah_ashar' => ['required', 'integer', 'min:1', 'max:45'],
            'iqamah_maghrib' => ['required', 'integer', 'min:1', 'max:45'],
            'iqamah_isya' => ['required', 'integer', 'min:1', 'max:45'],
            'quiet_mode_enabled' => ['required', 'boolean'],
            'quiet_mode_minutes' => ['required', 'integer', 'min:1', 'max:60'],
            'quiet_mode_message' => ['required', 'string', 'max:300'],
            'terbit_fallback' => ['required', 'string', 'max:10'],
        ]);

        $logoUrl = $validated['logo_url'] ?? '';
        if ($request->hasFile('logo_file')) {
            $path = $request->file('logo_file')->store('tv-display/logos', 'public');
            $logoUrl = Storage::url($path);
        }

        $map = [
            'tv_enabled' => $validated['enabled'] ? '1' : '0',
            'tv_theme' => $validated['theme'],
            'tv_mosque_name' => $validated['mosque_name'],
            'tv_tagline' => $validated['tagline'] ?? '',
            'tv_logo_url' => $logoUrl,
            'tv_timezone' => $validated['timezone'],
            'tv_hijri_offset' => (string) $validated['hijri_offset'],
            'tv_show_seconds' => $validated['show_seconds'] ? '1' : '0',
            'tv_show_hijri' => $validated['show_hijri'] ? '1' : '0',
            'tv_show_terbit' => $validated['show_terbit'] ? '1' : '0',
            'tv_show_qris' => $validated['show_qris'] ? '1' : '0',
            'tv_show_ticker' => $validated['show_ticker'] ? '1' : '0',
            'tv_friday_jumat_mode' => $validated['friday_jumat_mode'] ? '1' : '0',
            'tv_slide_duration' => (string) $validated['slide_duration'],
            'tv_slide_transition' => $validated['slide_transition'],
            'tv_video_muted' => $validated['video_muted'] ? '1' : '0',
            'tv_qris_rotate_seconds' => (string) $validated['qris_rotate_seconds'],
            'tv_ticker_badge' => $validated['ticker_badge'],
            'tv_ticker_speed' => $validated['ticker_speed'],
            'tv_refresh_interval' => (string) $validated['refresh_interval'],
            'tv_iqamah_countdown_enabled' => $validated['iqamah_countdown_enabled'] ? '1' : '0',
            'tv_iqamah_subuh' => (string) $validated['iqamah_subuh'],
            'tv_iqamah_dzuhur' => (string) $validated['iqamah_dzuhur'],
            'tv_iqamah_ashar' => (string) $validated['iqamah_ashar'],
            'tv_iqamah_maghrib' => (string) $validated['iqamah_maghrib'],
            'tv_iqamah_isya' => (string) $validated['iqamah_isya'],
            'tv_quiet_mode_enabled' => $validated['quiet_mode_enabled'] ? '1' : '0',
            'tv_quiet_mode_minutes' => (string) $validated['quiet_mode_minutes'],
            'tv_quiet_mode_message' => $validated['quiet_mode_message'],
            'tv_terbit_fallback' => $validated['terbit_fallback'],
        ];

        foreach ($map as $key => $value) {
            Setting::setValue($key, $value, 'tv_display');
        }

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.config.updated',
            'description' => 'Memperbarui konfigurasi TV Display Masjid',
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Pengaturan TV Display berhasil disimpan.');
    }

    public function updateAudio(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'video_muted' => ['required', 'boolean'],
            'audio_adhan_enabled' => ['required', 'boolean'],
            'audio_adhan_preset' => ['required', 'in:soft-chime,iqamah-beep,custom'],
            'audio_adhan_url' => ['nullable', 'string', 'max:500'],
            'audio_adhan_file' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a', 'max:10240'],
            'audio_iqamah_enabled' => ['required', 'boolean'],
            'audio_iqamah_preset' => ['required', 'in:soft-chime,iqamah-beep,custom'],
            'audio_iqamah_url' => ['nullable', 'string', 'max:500'],
            'audio_iqamah_file' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a', 'max:10240'],
            'audio_volume' => ['required', 'integer', 'min:0', 'max:100'],
            'audio_bg_enabled' => ['required', 'boolean'],
            'audio_bg_source' => ['required', 'in:api,custom'],
            'audio_bg_qari' => ['required', 'in:01,02,03,04,05,06'],
            'audio_bg_surahs' => ['nullable', 'array'],
            'audio_bg_surahs.*' => ['integer', 'min:1', 'max:114'],
            'audio_bg_play_mode' => ['required', 'in:sequential,shuffle'],
            'audio_bg_url' => ['nullable', 'string', 'max:500'],
            'audio_bg_file' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a', 'max:30720'],
            'audio_bg_volume' => ['required', 'integer', 'min:0', 'max:100'],
            'audio_bg_pause_quiet' => ['required', 'boolean'],
        ]);

        $adhanUrl = $validated['audio_adhan_url'] ?? '';
        if ($request->hasFile('audio_adhan_file')) {
            $adhanUrl = Storage::url($request->file('audio_adhan_file')->store('tv-display/audio', 'public'));
        }

        $iqamahUrl = $validated['audio_iqamah_url'] ?? '';
        if ($request->hasFile('audio_iqamah_file')) {
            $iqamahUrl = Storage::url($request->file('audio_iqamah_file')->store('tv-display/audio', 'public'));
        }

        $bgUrl = $validated['audio_bg_url'] ?? '';
        if ($request->hasFile('audio_bg_file')) {
            $bgUrl = Storage::url($request->file('audio_bg_file')->store('tv-display/audio', 'public'));
        }

        $map = [
            'tv_video_muted' => $validated['video_muted'] ? '1' : '0',
            'tv_audio_adhan_enabled' => $validated['audio_adhan_enabled'] ? '1' : '0',
            'tv_audio_adhan_preset' => $validated['audio_adhan_preset'],
            'tv_audio_adhan_url' => $adhanUrl,
            'tv_audio_iqamah_enabled' => $validated['audio_iqamah_enabled'] ? '1' : '0',
            'tv_audio_iqamah_preset' => $validated['audio_iqamah_preset'],
            'tv_audio_iqamah_url' => $iqamahUrl,
            'tv_audio_volume' => (string) $validated['audio_volume'],
            'tv_audio_bg_enabled' => $validated['audio_bg_enabled'] ? '1' : '0',
            'tv_audio_bg_source' => $validated['audio_bg_source'],
            'tv_audio_bg_qari' => $validated['audio_bg_qari'],
            'tv_audio_bg_surahs' => json_encode(array_values(array_map('intval', $validated['audio_bg_surahs'] ?? []))),
            'tv_audio_bg_play_mode' => $validated['audio_bg_play_mode'],
            'tv_audio_bg_url' => $bgUrl,
            'tv_audio_bg_volume' => (string) $validated['audio_bg_volume'],
            'tv_audio_bg_pause_quiet' => $validated['audio_bg_pause_quiet'] ? '1' : '0',
        ];

        foreach ($map as $key => $value) {
            Setting::setValue($key, $value, 'tv_display');
        }

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.audio.updated',
            'description' => 'Memperbarui pengaturan audio & notifikasi TV Display',
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Pengaturan audio & notifikasi TV berhasil disimpan.');
    }

    public function storeSlide(Request $request): RedirectResponse
    {
        $validated = $this->validateSlide($request);
        $mediaUrl = $this->resolveSlideMediaUrl($request, $validated['media_url'] ?? null);

        $slide = TvSlide::query()->create([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'show_caption' => (bool) ($validated['show_caption'] ?? false),
            'media_type' => $validated['media_type'],
            'media_url' => $mediaUrl,
            'quote_text' => $validated['quote_text'] ?? null,
            'quote_source' => $validated['quote_source'] ?? null,
            'campaign_id' => $validated['media_type'] === 'campaign' ? ($validated['campaign_id'] ?? null) : null,
            'duration_seconds' => $validated['duration_seconds'],
            'sort_order' => $validated['sort_order'],
            'starts_at' => $validated['starts_at'] ?? null,
            'ends_at' => $validated['ends_at'] ?? null,
            'is_active' => $validated['is_active'],
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.slide.created',
            'subject_type' => TvSlide::class,
            'subject_id' => $slide->id,
            'description' => "Menambahkan slide TV: {$slide->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', "Slide \"{$slide->title}\" berhasil ditambahkan.");
    }

    public function updateSlide(Request $request, TvSlide $slide): RedirectResponse
    {
        $validated = $this->validateSlide($request);
        $mediaUrl = $this->resolveSlideMediaUrl($request, $validated['media_url'] ?? $slide->media_url);

        $slide->update([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'show_caption' => (bool) ($validated['show_caption'] ?? false),
            'media_type' => $validated['media_type'],
            'media_url' => $mediaUrl,
            'quote_text' => $validated['quote_text'] ?? null,
            'quote_source' => $validated['quote_source'] ?? null,
            'campaign_id' => $validated['media_type'] === 'campaign' ? ($validated['campaign_id'] ?? null) : null,
            'duration_seconds' => $validated['duration_seconds'],
            'sort_order' => $validated['sort_order'],
            'starts_at' => $validated['starts_at'] ?? null,
            'ends_at' => $validated['ends_at'] ?? null,
            'is_active' => $validated['is_active'],
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.slide.updated',
            'subject_type' => TvSlide::class,
            'subject_id' => $slide->id,
            'description' => "Memperbarui slide TV: {$slide->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', "Slide \"{$slide->title}\" berhasil diperbarui.");
    }

    public function destroySlide(Request $request, TvSlide $slide): RedirectResponse
    {
        $title = $slide->title;
        $slide->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.slide.deleted',
            'subject_type' => TvSlide::class,
            'subject_id' => $slide->id,
            'description' => "Menghapus slide TV: {$title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', "Slide \"{$title}\" berhasil dihapus.");
    }

    public function storeInfaqCard(Request $request): RedirectResponse
    {
        $validated = $this->validateInfaqCard($request);
        $qrisUrl = $this->resolveQrisUrl($request, $validated['qris_image_url'] ?? null);

        $card = TvInfaqCard::query()->create([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'bank_name' => $validated['bank_name'] ?? null,
            'account_number' => $validated['account_number'] ?? null,
            'account_name' => $validated['account_name'] ?? null,
            'qris_image_url' => $qrisUrl,
            'accent_label' => $validated['accent_label'] ?? null,
            'sort_order' => $validated['sort_order'],
            'is_active' => $validated['is_active'],
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.infaq.created',
            'subject_type' => TvInfaqCard::class,
            'subject_id' => $card->id,
            'description' => "Menambahkan kartu infaq TV: {$card->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', "Kartu Infaq \"{$card->title}\" berhasil ditambahkan.");
    }

    public function updateInfaqCard(Request $request, TvInfaqCard $infaqCard): RedirectResponse
    {
        $validated = $this->validateInfaqCard($request);
        $qrisUrl = $this->resolveQrisUrl($request, $validated['qris_image_url'] ?? $infaqCard->qris_image_url);

        $infaqCard->update([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'bank_name' => $validated['bank_name'] ?? null,
            'account_number' => $validated['account_number'] ?? null,
            'account_name' => $validated['account_name'] ?? null,
            'qris_image_url' => $qrisUrl,
            'accent_label' => $validated['accent_label'] ?? null,
            'sort_order' => $validated['sort_order'],
            'is_active' => $validated['is_active'],
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.infaq.updated',
            'subject_type' => TvInfaqCard::class,
            'subject_id' => $infaqCard->id,
            'description' => "Memperbarui kartu infaq TV: {$infaqCard->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', "Kartu Infaq \"{$infaqCard->title}\" berhasil diperbarui.");
    }

    public function destroyInfaqCard(Request $request, TvInfaqCard $infaqCard): RedirectResponse
    {
        $title = $infaqCard->title;
        $infaqCard->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.infaq.deleted',
            'subject_type' => TvInfaqCard::class,
            'subject_id' => $infaqCard->id,
            'description' => "Menghapus kartu infaq TV: {$title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', "Kartu Infaq \"{$title}\" berhasil dihapus.");
    }

    public function storeTicker(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'content' => ['required', 'string', 'max:500'],
            'badge' => ['nullable', 'string', 'max:40'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
            'is_active' => ['required', 'boolean'],
        ]);

        $ticker = TvTicker::query()->create($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.ticker.created',
            'subject_type' => TvTicker::class,
            'subject_id' => $ticker->id,
            'description' => 'Menambahkan running text TV',
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Running text berhasil ditambahkan.');
    }

    public function updateTicker(Request $request, TvTicker $ticker): RedirectResponse
    {
        $validated = $request->validate([
            'content' => ['required', 'string', 'max:500'],
            'badge' => ['nullable', 'string', 'max:40'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
            'is_active' => ['required', 'boolean'],
        ]);

        $ticker->update($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.ticker.updated',
            'subject_type' => TvTicker::class,
            'subject_id' => $ticker->id,
            'description' => 'Memperbarui running text TV',
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Running text berhasil diperbarui.');
    }

    public function destroyTicker(Request $request, TvTicker $ticker): RedirectResponse
    {
        $ticker->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'tv_display.ticker.deleted',
            'subject_type' => TvTicker::class,
            'subject_id' => $ticker->id,
            'description' => 'Menghapus running text TV',
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Running text berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateSlide(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'show_caption' => ['nullable', 'boolean'],
            'media_type' => ['required', 'in:image,video,quote,campaign'],
            'media_url' => ['nullable', 'string', 'max:500'],
            'media_file' => ['nullable', 'file', 'mimes:jpeg,jpg,png,webp,mp4,webm', 'max:51200'],
            'quote_text' => ['nullable', 'string', 'max:1000'],
            'quote_source' => ['nullable', 'string', 'max:180'],
            'campaign_id' => ['nullable', 'exists:campaigns,id'],
            'duration_seconds' => ['required', 'integer', 'min:3', 'max:300'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'is_active' => ['required', 'boolean'],
        ]);
    }

    protected function resolveSlideMediaUrl(Request $request, ?string $fallback): ?string
    {
        if ($request->hasFile('media_file')) {
            $path = $request->file('media_file')->store('tv-display/slides', 'public');

            return Storage::url($path);
        }

        return $fallback ?: null;
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateInfaqCard(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'bank_name' => ['nullable', 'string', 'max:120'],
            'account_number' => ['nullable', 'string', 'max:80'],
            'account_name' => ['nullable', 'string', 'max:180'],
            'qris_image_url' => ['nullable', 'string', 'max:500'],
            'qris_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:3072'],
            'accent_label' => ['nullable', 'string', 'max:80'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
            'is_active' => ['required', 'boolean'],
        ]);
    }

    protected function resolveQrisUrl(Request $request, ?string $fallback): ?string
    {
        if ($request->hasFile('qris_file')) {
            $path = $request->file('qris_file')->store('tv-display/qris', 'public');

            return Storage::url($path);
        }

        return $fallback ?: null;
    }
}
