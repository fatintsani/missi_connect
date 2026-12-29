<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\FinancialTransaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FinanceAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'type' => $request->string('type')->toString(),
            'category' => $request->string('category')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $transactions = $this->filteredQuery($filters)
            ->with(['campaign:id,title', 'recorder:id,name'])
            ->orderByDesc('transaction_date')
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        $totalIncome = (int) FinancialTransaction::query()->where('type', 'income')->sum('amount');
        $totalExpense = (int) FinancialTransaction::query()->where('type', 'expense')->sum('amount');

        return Inertia::render('Admin/Finance/Index', [
            'transactions' => $transactions,
            'campaigns' => Campaign::query()->select('id', 'title')->orderBy('title')->get(),
            'categories' => array_values(array_unique(array_merge(
                FinancialTransaction::CATEGORIES,
                FinancialTransaction::query()->whereNotNull('category')->distinct()->pluck('category')->all(),
            ))),
            'filters' => $filters,
            'stats' => [
                'total_income' => $totalIncome,
                'total_expense' => $totalExpense,
                'balance' => $totalIncome - $totalExpense,
                'total_count' => FinancialTransaction::query()->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateTransaction($request);

        $tx = FinancialTransaction::query()->create([
            ...$validated,
            'transaction_code' => FinancialTransaction::generateCode($validated['type']),
            'recorded_by' => $request->user()->id,
        ]);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'finance.created',
            'subject_type' => FinancialTransaction::class,
            'subject_id' => $tx->id,
            'description' => "Mencatat transaksi {$tx->transaction_code}: {$tx->title} (Rp ".number_format($tx->amount, 0, ',', '.').')',
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.finance_created'));
    }

    public function update(Request $request, FinancialTransaction $financialTransaction): RedirectResponse
    {
        $validated = $this->validateTransaction($request);

        $financialTransaction->update($validated);

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'finance.updated',
            'subject_type' => FinancialTransaction::class,
            'subject_id' => $financialTransaction->id,
            'description' => "Memperbarui transaksi {$financialTransaction->transaction_code}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.finance_updated'));
    }

    public function destroy(Request $request, FinancialTransaction $financialTransaction): RedirectResponse
    {
        $code = $financialTransaction->transaction_code;
        $id = $financialTransaction->id;
        $financialTransaction->delete();

        ActivityLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'finance.deleted',
            'subject_type' => FinancialTransaction::class,
            'subject_id' => $id,
            'description' => "Menghapus transaksi {$code}",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', __('messages.finance_deleted'));
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = [
            'type' => $request->string('type')->toString(),
            'category' => $request->string('category')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $rows = $this->filteredQuery($filters)
            ->with(['campaign:id,title', 'recorder:id,name'])
            ->orderByDesc('transaction_date')
            ->get();

        $filename = 'missiconnect-finance-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Transaction Code',
                'Date',
                'Type',
                'Category',
                'Title',
                'Amount (IDR)',
                'Reference',
                'Campaign',
                'Recorded By',
                'Description',
            ]);

            foreach ($rows as $row) {
                fputcsv($handle, [
                    $row->transaction_code,
                    $row->transaction_date?->toDateString() ?? '',
                    $row->type,
                    $row->category,
                    $row->title,
                    $row->amount,
                    $row->reference_number ?? '',
                    $row->campaign?->title ?? '',
                    $row->recorder?->name ?? '',
                    $row->description ?? '',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateTransaction(Request $request): array
    {
        return $request->validate([
            'type' => ['required', Rule::in(FinancialTransaction::TYPES)],
            'category' => ['required', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:2000'],
            'amount' => ['required', 'integer', 'min:100'],
            'transaction_date' => ['required', 'date'],
            'reference_number' => ['nullable', 'string', 'max:120'],
            'campaign_id' => ['nullable', 'exists:campaigns,id'],
        ]);
    }

    /**
     * @param  array{type: string, category: string, search: string}  $filters
     */
    protected function filteredQuery(array $filters): Builder
    {
        return FinancialTransaction::query()
            ->when($filters['type'] !== '', fn (Builder $q) => $q->where('type', $filters['type']))
            ->when($filters['category'] !== '', fn (Builder $q) => $q->where('category', $filters['category']))
            ->when($filters['search'] !== '', function (Builder $q) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $q->where(function (Builder $sub) use ($term) {
                    $sub->where('transaction_code', 'like', $term)
                        ->orWhere('title', 'like', $term)
                        ->orWhere('reference_number', 'like', $term);
                });
            });
    }
}
