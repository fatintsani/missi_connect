@extends('letters.layouts.main')

@section('title', $docTitle . ' — MissiConnect')
@section('doc_title', $docTitle)
@section('doc_code', $docCode ?? 'LAPORAN RESMI')

@if (! empty($headerLine1))
    @section('header_line_1', $headerLine1)
@endif
@if (! empty($headerLine2))
    @section('header_line_2', $headerLine2)
@endif
@if (! empty($headerLine3))
    @section('header_line_3', $headerLine3)
@endif
@if (! empty($headerSubtitle))
    @section('header_subtitle', $headerSubtitle)
@endif

@section('content')
    <div class="doc-heading">
        <div>
            <h2 class="doc-heading-title">{{ $docTitle }}</h2>
            @if (! empty($docSubtitle))
                <p class="doc-heading-subtitle">{{ $docSubtitle }}</p>
            @endif
        </div>
        <div style="text-align:right;font-size:10px;color:#6B7280;">
            <div>Majalengka, {{ now()->translatedFormat('d F Y') }}</div>
            @if (! empty($totalCount))
                <div style="font-weight:700;color:#2B4218;">Total Data: {{ $totalCount }}</div>
            @endif
        </div>
    </div>

    @if (! empty($metaRows))
        <div class="doc-meta-grid">
            @foreach ($metaRows as $label => $value)
                <div class="doc-meta-row">
                    <span class="doc-meta-label">{{ $label }}</span>
                    <span class="doc-meta-val">: {{ $value }}</span>
                </div>
            @endforeach
        </div>
    @endif

    @if (! empty($kpis))
        <div class="kpi-row" style="grid-template-columns: repeat({{ min(4, max(1, count($kpis))) }}, minmax(0, 1fr));">
            @foreach ($kpis as $kpi)
                <div class="kpi-card">
                    <div class="kpi-label">{{ $kpi['label'] }}</div>
                    <div class="kpi-value">{{ $kpi['value'] }}</div>
                </div>
            @endforeach
        </div>
    @endif

    @if (empty($rows))
        <div style="border:1px dashed #D1D5DB;border-radius:10px;padding:24px;text-align:center;color:#6B7280;">
            {{ $emptyText ?? 'Tidak ada data yang tersedia untuk ditampilkan pada laporan ini.' }}
        </div>
    @else
        <table class="data-table">
            <thead>
                <tr>
                    <th style="width:30px;">No</th>
                    @foreach ($columns as $col)
                        <th style="{{ ! empty($col['align']) ? 'text-align:' . $col['align'] . ';' : '' }}">
                            {{ $col['label'] }}
                        </th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach ($rows as $idx => $row)
                    <tr>
                        <td style="color:#6B7280;">{{ $idx + 1 }}</td>
                        @foreach ($columns as $colIndex => $col)
                            @php
                                $cell = $row[$colIndex] ?? '-';
                            @endphp
                            <td style="{{ ! empty($col['align']) ? 'text-align:' . $col['align'] . ';' : '' }}">
                                @if (is_array($cell) && isset($cell['badge']))
                                    <span class="badge {{ $cell['tone'] ?? '' }}">{{ $cell['badge'] }}</span>
                                @else
                                    {{ $cell }}
                                @endif
                            </td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <div class="signature-wrap">
        <div class="signature-box">
            <div>Majalengka, {{ now()->translatedFormat('d F Y') }}</div>
            <div style="font-weight:600;color:#4B5563;">{{ $signatureTitle ?? 'Mengetahui, Pengurus Masjid Missi Islam' }}</div>
            <div class="signature-space"></div>
            <div class="signature-name">{{ $signatureName ?? ($printedBy ?? 'Administrator MissiConnect') }}</div>
        </div>
    </div>
@endsection
