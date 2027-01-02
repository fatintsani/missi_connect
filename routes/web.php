<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\BulkDataAdminController;
use App\Http\Controllers\Admin\LetterExportAdminController;
use App\Http\Controllers\Admin\CampaignAdminController;
use App\Http\Controllers\Admin\CmsController;
use App\Http\Controllers\Admin\CommunityAdminController;
use App\Http\Controllers\Admin\DonationAdminController;
use App\Http\Controllers\Admin\EventAdminController;
use App\Http\Controllers\Admin\FacilityAdminController;
use App\Http\Controllers\Admin\FinanceAdminController;
use App\Http\Controllers\Admin\FormFieldAdminController;
use App\Http\Controllers\Admin\GalleryAdminController;
use App\Http\Controllers\Admin\ProgramAdminController;
use App\Http\Controllers\Admin\RegistrationAdminController;
use App\Http\Controllers\Admin\ReportsAdminController;
use App\Http\Controllers\Admin\SettingsAdminController;
use App\Http\Controllers\Admin\TpqAdminController;
use App\Http\Controllers\Admin\TvDisplayAdminController;
use App\Http\Controllers\Admin\UserRoleAdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CommunityServiceController;
use App\Http\Controllers\DonationController;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\PasskeyController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProgramRegistrationController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\TpqPortalController;
use App\Http\Controllers\TpqRegistrationController;
use App\Http\Controllers\TvDisplayController;
use Illuminate\Support\Facades\Route;

// Locale Switcher
Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');

// Public Website (Missi Public)
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/about', [PublicController::class, 'about'])->name('about');
Route::get('/programs', [PublicController::class, 'programs'])->name('programs.index');
Route::get('/programs/{slug}', [PublicController::class, 'programDetail'])->name('programs.show');
Route::get('/programs/{slug}/register', [ProgramRegistrationController::class, 'show'])->name('programs.register');
Route::post('/programs/{slug}/register', [ProgramRegistrationController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('programs.register.store');
Route::get('/registrations/{code}', [ProgramRegistrationController::class, 'confirmation'])->name('registrations.show');
Route::get('/contribute', [PublicController::class, 'contribute'])->name('contribute');
Route::get('/contribute/{slug}', [DonationController::class, 'show'])->name('contribute.show');
Route::post('/contribute/{slug}/donate', [DonationController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('contribute.donate');
Route::get('/donations/track', [DonationController::class, 'track'])->name('donations.track');
Route::get('/donations/track/{code}', [DonationController::class, 'confirmation'])->name('donations.show');
Route::get('/community', [PublicController::class, 'community'])->name('community');
Route::get('/community/apply', [CommunityServiceController::class, 'show'])->name('community.apply');
Route::post('/community/apply', [CommunityServiceController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('community.apply.store');
Route::get('/tpq', [PublicController::class, 'tpq'])->name('tpq');
Route::get('/tpq/register', [TpqRegistrationController::class, 'show'])->name('tpq.register');
Route::post('/tpq/register', [TpqRegistrationController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('tpq.register.store');
Route::get('/gallery', [PublicController::class, 'gallery'])->name('gallery');
Route::get('/contact', [PublicController::class, 'contact'])->name('contact');
Route::post('/contact', [PublicController::class, 'storeContact'])
    ->middleware('throttle:5,1')
    ->name('contact.store');

// Mosque TV Information Display (Public Kiosk)
Route::get('/tv', [TvDisplayController::class, 'show'])->name('tv.display');
Route::get('/tv/data', [TvDisplayController::class, 'data'])->name('tv.data');

// Authentication & Passkeys
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::get('/forgot-password', [AuthController::class, 'showForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [AuthController::class, 'sendResetLink'])->middleware('throttle:5,1')->name('password.email');
    Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1')->name('password.update');
    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
    Route::post('/passkeys/login/options', [PasskeyController::class, 'loginOptions'])->middleware('throttle:15,1');
    Route::post('/passkeys/login', [PasskeyController::class, 'login'])->middleware('throttle:15,1');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::post('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/passkeys/register/options', [PasskeyController::class, 'registerOptions']);
    Route::post('/passkeys/register', [PasskeyController::class, 'register']);
    Route::delete('/passkeys/{passkey}', [PasskeyController::class, 'destroy']);

    // TPQ Portal (Role-protected for Parents, Teachers & Admins)
    Route::get('/tpq/portal', [TpqPortalController::class, 'index'])->name('tpq.portal');
    Route::post('/tpq/portal/classes/{tpqClass}/attendance', [TpqPortalController::class, 'storeAttendance'])->name('tpq.portal.attendance');
    Route::post('/tpq/portal/classes/{tpqClass}/learning-records', [TpqPortalController::class, 'storeLearningRecord'])->name('tpq.portal.learning');
});

// Missi Management System (Admin Layer)
Route::prefix('admin')
    ->middleware(['auth', 'admin'])
    ->name('admin.')
    ->group(function () {
        Route::get('/', [AdminDashboardController::class, 'index'])->name('overview');
        Route::get('/roadmap/{module}', [AdminDashboardController::class, 'roadmap'])->name('roadmap');
        Route::post('/notifications/read', [AdminDashboardController::class, 'markNotificationRead'])->name('notifications.read');
        Route::post('/notifications/read-all', [AdminDashboardController::class, 'markAllNotificationsRead'])->name('notifications.read-all');

        // CMS & Website Management
        Route::get('/cms', [CmsController::class, 'index'])->name('cms.index');
        Route::put('/cms/sections/{section}', [CmsController::class, 'updateSection'])->name('cms.sections.update');
        Route::put('/cms/prayers/{prayer}', [CmsController::class, 'updatePrayer'])->name('cms.prayers.update');
        Route::post('/cms/pages', [CmsController::class, 'storePage'])->name('cms.pages.store');
        Route::put('/cms/pages/{page}', [CmsController::class, 'updatePage'])->name('cms.pages.update');
        Route::put('/cms/messages/{message}', [CmsController::class, 'updateMessageStatus'])->name('cms.messages.update');

        // Programs & Dynamic Form Fields
        Route::get('/programs', [ProgramAdminController::class, 'index'])->name('programs.index');
        Route::post('/programs', [ProgramAdminController::class, 'store'])->name('programs.store');
        Route::put('/programs/{program}', [ProgramAdminController::class, 'update'])->name('programs.update');
        Route::delete('/programs/{program}', [ProgramAdminController::class, 'destroy'])->name('programs.destroy');
        Route::post('/programs/{program}/fields', [FormFieldAdminController::class, 'store'])->name('programs.fields.store');
        Route::put('/form-fields/{formField}', [FormFieldAdminController::class, 'update'])->name('form-fields.update');
        Route::delete('/form-fields/{formField}', [FormFieldAdminController::class, 'destroy'])->name('form-fields.destroy');

        // Registrations Management
        Route::get('/registrations', [RegistrationAdminController::class, 'index'])->name('registrations.index');
        Route::get('/registrations/export', [RegistrationAdminController::class, 'export'])->name('registrations.export');
        Route::get('/registrations/letter', [LetterExportAdminController::class, 'registrations'])->name('registrations.letter');
        Route::get('/registrations/template', [BulkDataAdminController::class, 'templateRegistrations'])->name('registrations.template');
        Route::post('/registrations/import', [BulkDataAdminController::class, 'importRegistrations'])->name('registrations.import');
        Route::put('/registrations/{registration}', [RegistrationAdminController::class, 'update'])->name('registrations.update');
        Route::delete('/registrations/{registration}', [RegistrationAdminController::class, 'destroy'])->name('registrations.destroy');

        // Campaigns & Donations Management
        Route::get('/campaigns', [CampaignAdminController::class, 'index'])->name('campaigns.index');
        Route::post('/campaigns', [CampaignAdminController::class, 'store'])->name('campaigns.store');
        Route::put('/campaigns/{campaign}', [CampaignAdminController::class, 'update'])->name('campaigns.update');
        Route::delete('/campaigns/{campaign}', [CampaignAdminController::class, 'destroy'])->name('campaigns.destroy');
        Route::post('/campaigns/{campaign}/updates', [CampaignAdminController::class, 'storeUpdate'])->name('campaigns.updates.store');
        Route::delete('/campaign-updates/{campaignUpdate}', [CampaignAdminController::class, 'destroyUpdate'])->name('campaign-updates.destroy');

        Route::get('/donations', [DonationAdminController::class, 'index'])->name('donations.index');
        Route::get('/donations/export', [DonationAdminController::class, 'export'])->name('donations.export');
        Route::get('/donations/letter', [LetterExportAdminController::class, 'donations'])->name('donations.letter');
        Route::get('/donations/template', [BulkDataAdminController::class, 'templateDonations'])->name('donations.template');
        Route::post('/donations/import', [BulkDataAdminController::class, 'importDonations'])->name('donations.import');
        Route::put('/donations/{donation}/verify', [DonationAdminController::class, 'verify'])->name('donations.verify');
        Route::get('/donations/{donation}/evidence', [DonationAdminController::class, 'evidence'])->name('donations.evidence');

        // Community & Volunteers Management
        Route::get('/community', [CommunityAdminController::class, 'index'])->name('community.index');
        Route::get('/community/volunteers/export', [BulkDataAdminController::class, 'exportVolunteers'])->name('community.volunteers.export');
        Route::get('/community/volunteers/letter', [LetterExportAdminController::class, 'volunteers'])->name('community.volunteers.letter');
        Route::get('/community/volunteers/template', [BulkDataAdminController::class, 'templateVolunteers'])->name('community.volunteers.template');
        Route::post('/community/volunteers/import', [BulkDataAdminController::class, 'importVolunteers'])->name('community.volunteers.import');
        Route::get('/community/collaborations/export', [BulkDataAdminController::class, 'exportCollaborations'])->name('community.collaborations.export');
        Route::get('/community/collaborations/letter', [LetterExportAdminController::class, 'collaborations'])->name('community.collaborations.letter');
        Route::get('/community/collaborations/template', [BulkDataAdminController::class, 'templateCollaborations'])->name('community.collaborations.template');
        Route::post('/community/collaborations/import', [BulkDataAdminController::class, 'importCollaborations'])->name('community.collaborations.import');
        Route::put('/community/volunteers/{volunteer}', [CommunityAdminController::class, 'updateVolunteer'])->name('community.volunteers.update');
        Route::delete('/community/volunteers/{volunteer}', [CommunityAdminController::class, 'destroyVolunteer'])->name('community.volunteers.destroy');
        Route::put('/community/collaborations/{collaboration}', [CommunityAdminController::class, 'updateCollaboration'])->name('community.collaborations.update');

        // TPQ Management
        Route::get('/tpq', [TpqAdminController::class, 'index'])->name('tpq.index');
        Route::get('/tpq/students/export', [BulkDataAdminController::class, 'exportStudents'])->name('tpq.students.export');
        Route::get('/tpq/students/letter', [LetterExportAdminController::class, 'students'])->name('tpq.students.letter');
        Route::get('/tpq/students/template', [BulkDataAdminController::class, 'templateStudents'])->name('tpq.students.template');
        Route::post('/tpq/students/import', [BulkDataAdminController::class, 'importStudents'])->name('tpq.students.import');
        Route::post('/tpq/students', [TpqAdminController::class, 'storeStudent'])->name('tpq.students.store');
        Route::put('/tpq/students/{student}', [TpqAdminController::class, 'updateStudent'])->name('tpq.students.update');
        Route::delete('/tpq/students/{student}', [TpqAdminController::class, 'destroyStudent'])->name('tpq.students.destroy');
        Route::get('/tpq/classes/export', [BulkDataAdminController::class, 'exportClasses'])->name('tpq.classes.export');
        Route::get('/tpq/classes/letter', [LetterExportAdminController::class, 'classes'])->name('tpq.classes.letter');
        Route::get('/tpq/classes/template', [BulkDataAdminController::class, 'templateClasses'])->name('tpq.classes.template');
        Route::post('/tpq/classes/import', [BulkDataAdminController::class, 'importClasses'])->name('tpq.classes.import');
        Route::post('/tpq/classes', [TpqAdminController::class, 'storeClass'])->name('tpq.classes.store');
        Route::put('/tpq/classes/{tpqClass}', [TpqAdminController::class, 'updateClass'])->name('tpq.classes.update');
        Route::delete('/tpq/classes/{tpqClass}', [TpqAdminController::class, 'destroyClass'])->name('tpq.classes.destroy');
        Route::get('/tpq/teachers/export', [BulkDataAdminController::class, 'exportTeachers'])->name('tpq.teachers.export');
        Route::get('/tpq/teachers/letter', [LetterExportAdminController::class, 'teachers'])->name('tpq.teachers.letter');
        Route::get('/tpq/teachers/template', [BulkDataAdminController::class, 'templateTeachers'])->name('tpq.teachers.template');
        Route::post('/tpq/teachers/import', [BulkDataAdminController::class, 'importTeachers'])->name('tpq.teachers.import');
        Route::post('/tpq/teachers', [TpqAdminController::class, 'storeTeacher'])->name('tpq.teachers.store');
        Route::put('/tpq/teachers/{teacher}', [TpqAdminController::class, 'updateTeacher'])->name('tpq.teachers.update');
        Route::delete('/tpq/teachers/{teacher}', [TpqAdminController::class, 'destroyTeacher'])->name('tpq.teachers.destroy');
        Route::post('/tpq/announcements', [TpqAdminController::class, 'storeAnnouncement'])->name('tpq.announcements.store');
        Route::put('/tpq/announcements/{tpqAnnouncement}', [TpqAdminController::class, 'updateAnnouncement'])->name('tpq.announcements.update');
        Route::delete('/tpq/announcements/{tpqAnnouncement}', [TpqAdminController::class, 'destroyAnnouncement'])->name('tpq.announcements.destroy');

        // Finance Management
        Route::get('/finance', [FinanceAdminController::class, 'index'])->name('finance.index');
        Route::get('/finance/export', [FinanceAdminController::class, 'export'])->name('finance.export');
        Route::get('/finance/letter', [LetterExportAdminController::class, 'finance'])->name('finance.letter');
        Route::get('/finance/template', [BulkDataAdminController::class, 'templateFinance'])->name('finance.template');
        Route::post('/finance/import', [BulkDataAdminController::class, 'importFinance'])->name('finance.import');
        Route::post('/finance', [FinanceAdminController::class, 'store'])->name('finance.store');
        Route::put('/finance/{financialTransaction}', [FinanceAdminController::class, 'update'])->name('finance.update');
        Route::delete('/finance/{financialTransaction}', [FinanceAdminController::class, 'destroy'])->name('finance.destroy');

        // Facility Management
        Route::get('/facilities', [FacilityAdminController::class, 'index'])->name('facilities.index');
        Route::get('/facilities/export', [BulkDataAdminController::class, 'exportFacilities'])->name('facilities.export');
        Route::get('/facilities/letter', [LetterExportAdminController::class, 'facilities'])->name('facilities.letter');
        Route::get('/facilities/template', [BulkDataAdminController::class, 'templateFacilities'])->name('facilities.template');
        Route::post('/facilities/import', [BulkDataAdminController::class, 'importFacilities'])->name('facilities.import');
        Route::post('/facilities', [FacilityAdminController::class, 'store'])->name('facilities.store');
        Route::put('/facilities/{facility}', [FacilityAdminController::class, 'update'])->name('facilities.update');
        Route::delete('/facilities/{facility}', [FacilityAdminController::class, 'destroy'])->name('facilities.destroy');

        // Reports & Audit Logs
        Route::get('/reports', [ReportsAdminController::class, 'index'])->name('reports.index');
        Route::get('/reports/export', [ReportsAdminController::class, 'export'])->name('reports.export');
        Route::get('/reports/letter', [LetterExportAdminController::class, 'summaryReport'])->name('reports.letter');

        // Users & Roles Management
        Route::get('/users-roles', [UserRoleAdminController::class, 'index'])->name('users-roles.index');
        Route::get('/users-roles/export', [BulkDataAdminController::class, 'exportUsers'])->name('users-roles.export');
        Route::get('/users-roles/letter', [LetterExportAdminController::class, 'users'])->name('users-roles.letter');
        Route::get('/users-roles/template', [BulkDataAdminController::class, 'templateUsers'])->name('users-roles.template');
        Route::post('/users-roles/import', [BulkDataAdminController::class, 'importUsers'])->name('users-roles.import');
        Route::post('/users-roles', [UserRoleAdminController::class, 'store'])->name('users-roles.store');
        Route::post('/users-roles/{user}/avatar', [UserRoleAdminController::class, 'updateAvatar'])->name('users-roles.update-avatar');
        Route::put('/users-roles/{user}/roles', [UserRoleAdminController::class, 'updateRoles'])->name('users-roles.update-roles');
        Route::delete('/users-roles/{user}', [UserRoleAdminController::class, 'destroy'])->name('users-roles.destroy');

        // Events
        Route::get('/events', [EventAdminController::class, 'index'])->name('events.index');
        Route::post('/events', [EventAdminController::class, 'store'])->name('events.store');
        Route::put('/events/{event}', [EventAdminController::class, 'update'])->name('events.update');
        Route::delete('/events/{event}', [EventAdminController::class, 'destroy'])->name('events.destroy');

        // Galleries
        Route::get('/galleries', [GalleryAdminController::class, 'index'])->name('galleries.index');
        Route::post('/galleries', [GalleryAdminController::class, 'store'])->name('galleries.store');
        Route::delete('/galleries/{gallery}', [GalleryAdminController::class, 'destroy'])->name('galleries.destroy');

        // TV Display Studio
        Route::get('/tv-display', [TvDisplayAdminController::class, 'index'])->name('tv-display.index');
        Route::post('/tv-display/config', [TvDisplayAdminController::class, 'updateConfig'])->name('tv-display.config.update');
        Route::post('/tv-display/audio', [TvDisplayAdminController::class, 'updateAudio'])->name('tv-display.audio.update');
        Route::post('/tv-display/slides', [TvDisplayAdminController::class, 'storeSlide'])->name('tv-display.slides.store');
        Route::post('/tv-display/slides/{slide}', [TvDisplayAdminController::class, 'updateSlide'])->name('tv-display.slides.update');
        Route::delete('/tv-display/slides/{slide}', [TvDisplayAdminController::class, 'destroySlide'])->name('tv-display.slides.destroy');
        Route::post('/tv-display/infaq', [TvDisplayAdminController::class, 'storeInfaqCard'])->name('tv-display.infaq.store');
        Route::post('/tv-display/infaq/{infaqCard}', [TvDisplayAdminController::class, 'updateInfaqCard'])->name('tv-display.infaq.update');
        Route::delete('/tv-display/infaq/{infaqCard}', [TvDisplayAdminController::class, 'destroyInfaqCard'])->name('tv-display.infaq.destroy');
        Route::post('/tv-display/tickers', [TvDisplayAdminController::class, 'storeTicker'])->name('tv-display.tickers.store');
        Route::put('/tv-display/tickers/{ticker}', [TvDisplayAdminController::class, 'updateTicker'])->name('tv-display.tickers.update');
        Route::delete('/tv-display/tickers/{ticker}', [TvDisplayAdminController::class, 'destroyTicker'])->name('tv-display.tickers.destroy');

        // Settings
        Route::get('/settings', [SettingsAdminController::class, 'index'])->name('settings.index');
        Route::put('/settings', [SettingsAdminController::class, 'update'])->name('settings.update');
    });
