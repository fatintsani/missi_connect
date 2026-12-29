<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Facility;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FacilityAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $condition = $request->string('condition')->toString();
        $search = $request->string('search')->toString();

        $facilities = Facility::query()
            ->when($condition !== '', fn ($q) => $q->where('condition', $condition))
            ->when($search !== '', function ($q) use ($search) {
                $term = '%'.$search.'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('code', 'like', $term)
                        ->orWhere('name', 'like', $term)
                        ->orWhere('location', 'like', $term);
                });
            })
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Facilities/Index', [
            'facilities' => $facilities,
            'categories' => array_values(array_unique(array_merge(
                Facility::CATEGORIES,
                Facility::query()->whereNotNull('category')->distinct()->pluck('category')->all(),
            ))),
            'filters' => ['condition' => $condition, 'search' => $search],
            'stats' => [
                'total' => Facility::query()->count(),
                'good' => Facility::query()->where('condition', 'good')->count(),
                'needs_maintenance' => Facility::query()->whereIn('condition', ['needs_maintenance', 'under_repair'])->count(),
                'available' => Facility::query()->where('status', 'available')->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateFacility($request);

        $facility = Facility::query()->create([
            ...$validated,
            'code' => Facility::generateCode(),
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'facility.created',
            'subject_type' => Facility::class,
            'subject_id' => $facility->id,
            'description' => "Menambahkan fasilitas {$facility->code}: {$facility->name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.facility_created'));
    }

    public function update(Request $request, Facility $facility): RedirectResponse
    {
        $validated = $this->validateFacility($request);

        $facility->update($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'facility.updated',
            'subject_type' => Facility::class,
            'subject_id' => $facility->id,
            'description' => "Memperbarui fasilitas {$facility->code}: {$facility->name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.facility_updated'));
    }

    public function destroy(Request $request, Facility $facility): RedirectResponse
    {
        $name = $facility->name;
        $id = $facility->id;
        $facility->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'facility.deleted',
            'subject_type' => Facility::class,
            'subject_id' => $id,
            'description' => "Menghapus fasilitas: {$name}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.facility_deleted'));
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateFacility(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'location' => ['nullable', 'string', 'max:180'],
            'capacity' => ['nullable', 'integer', 'min:1', 'max:10000'],
            'condition' => ['required', Rule::in(Facility::CONDITIONS)],
            'status' => ['required', Rule::in(Facility::STATUSES)],
            'last_checked_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);
    }
}
