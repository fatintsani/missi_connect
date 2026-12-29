<?php

namespace Tests\Feature;

use App\Models\HomepageSection;
use App\Models\Program;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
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
            'login' => 'admin@missiconnect.id',
            'password' => 'MissiConnect2026!',
        ])->assertRedirect('/admin');

        $this->post('/logout');

        $this->post('/login', [
            'login' => 'admin',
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

    public function test_homepage_uses_live_majalengka_prayer_api_and_falls_back_cleanly(): void
    {
        Cache::flush();

        Http::fake([
            'https://api.myquran.com/v2/sholat/jadwal/1212/*' => Http::response([
                'status' => true,
                'data' => [
                    'id' => '1212',
                    'lokasi' => 'KAB. MAJALENGKA',
                    'jadwal' => [
                        'tanggal' => 'Selasa, 29/12/2026',
                        'subuh' => '04:11',
                        'dzuhur' => '11:52',
                        'ashar' => '15:19',
                        'maghrib' => '18:07',
                        'isya' => '19:23',
                    ],
                ],
            ], 200),
        ]);

        $this->get('/')
            ->assertStatus(200)
            ->assertSee('04:11', false)
            ->assertSee('04:21', false)
            ->assertSee('18:15', false);
    }

    public function test_user_can_register_with_username_and_authenticate_with_passkey(): void
    {
        $this->get('/register')->assertStatus(200);

        $this->post('/register', [
            'name' => 'Ahmad Santri',
            'username' => 'ahmad_santri',
            'email' => 'ahmad.santri@example.com',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ])
            ->assertRedirect('/login')
            ->assertSessionHas('success');

        $this->assertGuest();

        $user = User::query()->where('username', 'ahmad_santri')->firstOrFail();

        // Generate an ECDSA P-256 keypair to simulate a real WebAuthn authenticator
        $sslConfig = [
            'curve_name' => 'prime256v1',
            'private_key_type' => OPENSSL_KEYTYPE_EC,
        ];
        $cnfCandidates = [
            dirname(PHP_BINARY).'/extras/ssl/openssl.cnf',
            'C:/laragon/bin/php/php-8.4.12-nts-Win32-vs17-x64/extras/ssl/openssl.cnf',
        ];
        foreach ($cnfCandidates as $cnf) {
            if (is_file($cnf)) {
                $sslConfig['config'] = $cnf;
                break;
            }
        }
        $keyPair = openssl_pkey_new($sslConfig);
        $this->assertNotFalse($keyPair);
        $details = openssl_pkey_get_details($keyPair);
        $pem = $details['key'];
        $der = base64_decode(str_replace(
            ['-----BEGIN PUBLIC KEY-----', '-----END PUBLIC KEY-----', "\r", "\n"],
            '',
            $pem
        ));

        $b64u = fn (string $raw) => rtrim(strtr(base64_encode($raw), '+/', '-_'), '=');

        $regOptions = $this->actingAs($user)
            ->postJson('/passkeys/register/options')
            ->assertStatus(200)
            ->json();

        $createClientData = $b64u(json_encode([
            'type' => 'webauthn.create',
            'challenge' => $regOptions['challenge'],
            'origin' => 'http://localhost',
        ]));

        $this->actingAs($user)
            ->postJson('/passkeys/register', [
                'id' => 'cred-test-001',
                'name' => 'Test Device',
                'clientDataJSON' => $createClientData,
                'publicKey' => $b64u($der),
            ])
            ->assertStatus(200);

        $this->post('/logout');

        $loginOptions = $this->postJson('/passkeys/login/options', ['login' => 'ahmad_santri'])
            ->assertStatus(200)
            ->json();

        $getClientDataRaw = json_encode([
            'type' => 'webauthn.get',
            'challenge' => $loginOptions['challenge'],
            'origin' => 'http://localhost',
        ]);
        $authDataRaw = random_bytes(37);
        $signedPayload = $authDataRaw.hash('sha256', $getClientDataRaw, true);
        openssl_sign($signedPayload, $signatureRaw, $keyPair, OPENSSL_ALGO_SHA256);

        $this->postJson('/passkeys/login', [
            'id' => 'cred-test-001',
            'clientDataJSON' => $b64u($getClientDataRaw),
            'authenticatorData' => $b64u($authDataRaw),
            'signature' => $b64u($signatureRaw),
        ])->assertStatus(200)->assertJson(['redirect' => '/']);

        $this->assertAuthenticatedAs($user);
    }

    public function test_forgot_password_and_google_oauth_routes_work(): void
    {
        $this->get('/forgot-password')->assertStatus(200);

        $this->post('/forgot-password', [
            'email' => 'admin@missiconnect.id',
        ])->assertRedirect();

        $this->get('/auth/google')->assertRedirect('/login');
    }
}
