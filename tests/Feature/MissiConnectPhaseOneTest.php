<?php

namespace Tests\Feature;

use App\Models\HomepageSection;
use App\Models\Program;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MissiConnectPhaseOneTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_all_public_pages_return_ok(): void
    {
        $routes = [
            '/',
            '/about',
            '/programs',
            '/programs/kajian-rutin-majelis-ilmu',
            '/contribute',
            '/community',
            '/tpq',
            '/gallery',
            '/contact',
            '/login',
        ];

        foreach ($routes as $route) {
            $response = $this->get($route);
            $response->assertStatus(200);
        }
    }

    public function test_contact_form_validates_and_persists_message(): void
    {
        $invalid = $this->post('/contact', [
            'name' => '',
            'email' => 'not-an-email',
            'subject' => '',
            'message' => 'short',
        ]);
        $invalid->assertSessionHasErrors(['name', 'email', 'subject', 'message']);

        $valid = $this->post('/contact', [
            'name' => 'Ahmad Jamaah',
            'email' => 'ahmad@example.com',
            'phone' => '08123456789',
            'subject' => 'Tanya Pendaftaran TPQ',
            'message' => 'Assalamualaikum, saya ingin mendaftarkan anak saya ke TPQ Missi Islam.',
        ]);
        $valid->assertRedirect();
        $this->assertDatabaseHas('contact_messages', [
            'email' => 'ahmad@example.com',
            'subject' => 'Tanya Pendaftaran TPQ',
            'status' => 'new',
        ]);
    }

    public function test_admin_routes_require_authentication_and_admin_role(): void
    {
        $this->get('/admin')->assertRedirect('/login');

        $regularUser = User::factory()->create();
        $parentRole = Role::query()->where('slug', 'parent')->firstOrFail();
        $regularUser->roles()->attach($parentRole->id);

        $this->actingAs($regularUser)
            ->get('/admin')
            ->assertStatus(403);
    }

    public function test_admin_can_login_and_publish_program_and_update_cms_section(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->firstOrFail();

        $this->post('/login', [
            'email' => 'admin@missiconnect.id',
            'password' => 'MissiConnect2026!',
        ])->assertRedirect('/admin');

        $this->actingAs($admin)->get('/admin')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/cms')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/programs')->assertStatus(200);

        $section = HomepageSection::query()->where('key', 'hero')->firstOrFail();
        $this->actingAs($admin)
            ->put("/admin/cms/sections/{$section->id}", [
                'title' => 'More Than a Mosque, A Place to Grow.',
                'subtitle' => 'Updated Subtitle',
                'is_enabled' => true,
                'sort_order' => 1,
                'cta_label' => 'Support Missi',
                'cta_href' => '/contribute',
                'description' => 'Updated hero description.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('homepage_sections', [
            'id' => $section->id,
            'subtitle' => 'Updated Subtitle',
        ]);

        $this->actingAs($admin)
            ->post('/admin/programs', [
                'title' => 'Kelas Tahsin Dewasa Malam',
                'category' => 'Education',
                'summary' => 'Perbaikan bacaan Al-Qur\'an untuk jamaah pekerja.',
                'description' => 'Program belajar membaca Al-Qur\'an dengan bimbingan ustadz.',
                'registration_status' => 'open',
                'is_featured' => true,
                'status' => 'published',
            ])
            ->assertRedirect();

        $program = Program::query()->where('title', 'Kelas Tahsin Dewasa Malam')->firstOrFail();
        $this->get("/programs/{$program->slug}")->assertStatus(200);
    }

    public function test_locale_defaults_to_indonesian_and_persists_when_switched_to_english(): void
    {
        $this->get('/contact')
            ->assertStatus(200)
            ->assertSee('"locale":"id"', false);

        $this->post('/locale', ['locale' => 'en'])
            ->assertRedirect()
            ->assertCookie('missi_locale', 'en');

        $this->get('/contact')
            ->assertStatus(200)
            ->assertSee('"locale":"en"', false);

        $this->post('/contact', [
            'name' => '',
            'email' => 'bad',
            'subject' => '',
            'message' => 'abc',
        ])->assertSessionHasErrors([
            'name' => 'Please enter your full name.',
        ]);

        $this->post('/locale', ['locale' => 'id'])
            ->assertRedirect()
            ->assertCookie('missi_locale', 'id');

        $this->post('/contact', [
            'name' => '',
            'email' => 'bad',
            'subject' => '',
            'message' => 'abc',
        ])->assertSessionHasErrors([
            'name' => 'Nama lengkap belum diisi.',
        ]);
    }
}
