<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CsvSpreadsheetService
{
    /**
     * Stream a UTF-8 BOM CSV file download compatible with Excel and Google Sheets.
     *
     * @param  array<int, string>  $headers
     * @param  iterable<int, array<int, string|int|float|null>>  $rows
     */
    public function streamCsv(string $filename, array $headers, iterable $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($headers, $rows) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM so Microsoft Excel opens Indonesian characters cleanly
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, $headers);

            foreach ($rows as $row) {
                fputcsv($handle, $row);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Parse an uploaded CSV file into normalized associative rows.
     *
     * @param  array<int, string>  $requiredHeaders
     * @return array<int, array<string, string>>
     */
    public function parseUploadedCsv(UploadedFile $file, array $requiredHeaders = []): array
    {
        $path = $file->getRealPath();
        if (! $path || ! is_readable($path)) {
            throw ValidationException::withMessages([
                'file' => 'File CSV tidak dapat dibaca.',
            ]);
        }

        $handle = fopen($path, 'r');
        if ($handle === false) {
            throw ValidationException::withMessages([
                'file' => 'Gagal membuka file CSV.',
            ]);
        }

        try {
            $firstLine = fgets($handle);
            if ($firstLine === false) {
                throw ValidationException::withMessages([
                    'file' => 'File CSV kosong.',
                ]);
            }

            // Strip UTF-8 BOM if present
            $firstLine = preg_replace('/^\xEF\xBB\xBF/', '', $firstLine) ?? $firstLine;
            $delimiter = $this->detectDelimiter($firstLine);

            $rawHeaders = str_getcsv($firstLine, $delimiter);
            $headers = array_map(fn ($h) => $this->normalizeHeader((string) $h), $rawHeaders);

            foreach ($requiredHeaders as $required) {
                $normalizedRequired = $this->normalizeHeader($required);
                if (! in_array($normalizedRequired, $headers, true)) {
                    throw ValidationException::withMessages([
                        'file' => "Kolom wajib '{$required}' tidak ditemukan di header CSV. Gunakan template yang disediakan.",
                    ]);
                }
            }

            $rows = [];
            $lineNumber = 1;

            while (($values = fgetcsv($handle, 0, $delimiter)) !== false) {
                $lineNumber++;

                // Skip completely empty lines
                $hasContent = false;
                foreach ($values as $val) {
                    if (trim((string) $val) !== '') {
                        $hasContent = true;
                        break;
                    }
                }
                if (! $hasContent) {
                    continue;
                }

                $assoc = ['_row' => (string) $lineNumber];
                foreach ($headers as $idx => $header) {
                    if ($header === '') {
                        continue;
                    }
                    $assoc[$header] = trim((string) ($values[$idx] ?? ''));
                }

                $rows[] = $assoc;
            }

            if ($rows === []) {
                throw ValidationException::withMessages([
                    'file' => 'Tidak ada baris data yang ditemukan di dalam file CSV.',
                ]);
            }

            return $rows;
        } finally {
            fclose($handle);
        }
    }

    protected function detectDelimiter(string $headerLine): string
    {
        $candidates = [',', ';', "\t"];
        $bestDelimiter = ',';
        $bestCount = 0;

        foreach ($candidates as $candidate) {
            $count = substr_count($headerLine, $candidate);
            if ($count > $bestCount) {
                $bestCount = $count;
                $bestDelimiter = $candidate;
            }
        }

        return $bestDelimiter;
    }

    protected function normalizeHeader(string $header): string
    {
        $header = strtolower(trim($header));
        $header = preg_replace('/[^a-z0-9]+/', '_', $header) ?? $header;

        return trim($header, '_');
    }
}
