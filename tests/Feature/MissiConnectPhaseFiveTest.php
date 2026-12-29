<?php

namespace Tests\Feature;

use App\Models\FinancialTransaction;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MissiConnectPhaseFiveTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_admin_can_manage_finance_and_facilities(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->firstOrFail();

        $this->actingAs($admin)->get('/admin/finance')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/facilities')->assertStatus(200);

        $this->actingAs($admin)
            ->post('/admin/finance', [
                'type' => 'income',
                'category' => 'Infaq & Donasi',
                'title' => 'Infaq Kajian Ahad',
                'amount' => 1250000,
                'transaction_date' => now()->toDateString(),
            ])
            ->assertRedirect();

        $tx = FinancialTransaction::query()->where('title', 'Infaq Kajian Ahad')->firstOrFail();
        $this->assertEquals(1250000, $tx->amount);

        $export = $this->actingAs($admin)->get('/admin/finance/export');
        $export->assertStatus(200);
        $this->assertStringContainsString($tx->transaction_code, $export->streamedContent());

        $this->actingAs($admin)
            ->post('/admin/facilities', [
                'name' => 'Aula Serbaguna Missi',
                'category' => 'Aula & Pertemuan',
                'location' => 'Lantai 2',
                'capacity' => 150,
                'condition' => 'good',
                'status' => 'available',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('facilities', [
            'name' => 'Aula Serbaguna Missi',
            'capacity' => 150,
        ]);
    }

    public function test_admin_can_view_reports_audit_logs_and_manage_users_roles(): void
    {
        $admin = User::query()->where('email', 'admin@missiconnect.id')->firstOrFail();
        $cmsRole = Role::query()->where('slug', 'cms-admin')->firstOrFail();
        $teacherRole = Role::query()->where('slug', 'tpq-teacher')->firstOrFail();

        $this->actingAs($admin)->get('/admin/reports')->assertStatus(200);
        $reportExport = $this->actingAs($admin)->get('/admin/reports/export');
        $reportExport->assertStatus(200);
        $this->assertStringContainsString('Programs', $reportExport->streamedContent());

        $this->actingAs($admin)->get('/admin/users-roles')->assertStatus(200);

        $this->actingAs($admin)
            ->post('/admin/users-roles', [
                'name' => 'Staf Baru Missi',
                'username' => 'stafbaru',
                'email' => 'staf@missiconnect.id',
                'password' => 'SecretPass123!',
                'role_ids' => [$cmsRole->id],
            ])
            ->assertRedirect();

        $newUser = User::query()->where('email', 'staf@missiconnect.id')->firstOrFail();
        $this->assertTrue($newUser->hasRole('cms-admin'));

        $this->actingAs($admin)
            ->put("/admin/users-roles/{$newUser->id}/roles", [
                'role_ids' => [$teacherRole->id],
            ])
            ->assertRedirect();

        $this->assertTrue($newUser->fresh()->hasRole('tpq-teacher'));

        // Cannot delete self
        $this->actingAs($admin)
            ->delete("/admin/users-roles/{$admin->id}")
            ->assertSessionHas('error');
    }

    public function test_non_admin_cannot_access_phase_five_routes(): void
    {
        $regularUser = User::factory()->create();
        $parentRole = Role::query()->where('slug', 'parent')->firstOrFail();
        $regularUser->roles()->attach($parentRole->id);

        foreach (['/admin/finance', '/admin/facilities', '/admin/reports', '/admin/users-roles'] as $route) {
            $this->actingAs($regularUser)->get($route)->assertStatus(403);
        }
    }
}
