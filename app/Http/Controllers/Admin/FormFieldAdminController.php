<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\FormField;
use App\Models\Program;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class FormFieldAdminController extends Controller
{
    public function store(Request $request, Program $program): RedirectResponse
    {
        $validated = $this->validateField($request);

        $baseName = Str::snake(Str::slug(($validated['name'] ?? null) ?: $validated['label'], '_'));
        $name = $baseName ?: 'field_'.Str::random(4);

        if ($program->formFields()->where('name', $name)->exists()) {
            $name .= '_'.Str::lower(Str::random(3));
        }

        $nextOrder = ((int) $program->formFields()->max('sort_order')) + 1;

        $field = $program->formFields()->create([
            'label' => $validated['label'],
            'name' => $name,
            'type' => $validated['type'],
            'placeholder' => $validated['placeholder'] ?? null,
            'help_text' => $validated['help_text'] ?? null,
            'options' => $this->parseOptions($validated['type'], $validated['options_text'] ?? null),
            'is_required' => $validated['is_required'] ?? false,
            'sort_order' => $validated['sort_order'] ?? $nextOrder,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'form_field.created',
            'subject_type' => FormField::class,
            'subject_id' => $field->id,
            'description' => "Menambahkan kolom formulir '{$field->label}' pada program {$program->title}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.form_field_created', ['label' => $field->label]));
    }

    public function update(Request $request, FormField $formField): RedirectResponse
    {
        $validated = $this->validateField($request);

        $formField->update([
            'label' => $validated['label'],
            'type' => $validated['type'],
            'placeholder' => $validated['placeholder'] ?? null,
            'help_text' => $validated['help_text'] ?? null,
            'options' => $this->parseOptions($validated['type'], $validated['options_text'] ?? null),
            'is_required' => $validated['is_required'] ?? false,
            'sort_order' => $validated['sort_order'] ?? $formField->sort_order,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'form_field.updated',
            'subject_type' => FormField::class,
            'subject_id' => $formField->id,
            'description' => "Memperbarui kolom formulir '{$formField->label}'",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.form_field_updated', ['label' => $formField->label]));
    }

    public function destroy(Request $request, FormField $formField): RedirectResponse
    {
        $label = $formField->label;
        $formFieldId = $formField->id;
        $formField->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'form_field.deleted',
            'subject_type' => FormField::class,
            'subject_id' => $formFieldId,
            'description' => "Menghapus kolom formulir '{$label}'",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.form_field_deleted', ['label' => $label]));
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateField(Request $request): array
    {
        return $request->validate([
            'label' => ['required', 'string', 'max:180'],
            'name' => ['nullable', 'string', 'max:100'],
            'type' => ['required', Rule::in(FormField::TYPES)],
            'placeholder' => ['nullable', 'string', 'max:180'],
            'help_text' => ['nullable', 'string', 'max:255'],
            'options_text' => ['nullable', 'string', 'max:1000'],
            'is_required' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['boolean'],
        ]);
    }

    /**
     * @return array<int, string>|null
     */
    protected function parseOptions(string $type, ?string $optionsText): ?array
    {
        if (! in_array($type, ['select', 'radio'], true) || ! $optionsText) {
            return null;
        }

        $items = array_values(array_filter(array_map(
            fn (string $item) => trim($item),
            preg_split('/[\r\n,]+/', $optionsText) ?: []
        )));

        return $items === [] ? null : $items;
    }
}
