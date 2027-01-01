<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Surat Resmi — TPQ Masjid Missi Islam')</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        @page {
            size: A4 portrait;
            margin: 0mm;
        }

        * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }

        html, body {
            margin: 0;
            padding: 0;
            background-color: #E5E7EB;
            font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif;
            color: #1F2937;
            font-size: 11.5px;
            line-height: 1.5;
        }

        /* Floating Print Action Toolbar (hidden when printing) */
        .print-toolbar {
            position: sticky;
            top: 0;
            z-index: 50;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            background-color: #1F2937;
            color: #FFFFFF;
            padding: 10px 24px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
        }

        .print-toolbar-info {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 12.5px;
        }

        .print-toolbar-actions {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .btn-toolbar {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            border: 0;
            border-radius: 8px;
            padding: 7px 14px;
            font-family: inherit;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
        }

        .btn-print {
            background-color: #B8532A;
            color: #FFFFFF;
        }

        .btn-print:hover {
            background-color: #A24520;
        }

        .btn-close {
            background-color: rgba(255, 255, 255, 0.14);
            color: #FFFFFF;
        }

        .btn-close:hover {
            background-color: rgba(255, 255, 255, 0.22);
        }

        /* A4 Sheet */
        .sheet {
            width: 210mm;
            min-height: 297mm;
            margin: 24px auto;
            background-color: #FFFFFF;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
            display: flex;
            flex-direction: column;
            position: relative;
            overflow: hidden;
        }

        /* Top-Left Rounded Olive Header (exact match to reference) */
        .letter-header-wrap {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            width: 100%;
        }

        .letter-header-block {
            background-color: #2B4218;
            color: #FFFFFF;
            border-bottom-right-radius: 38px;
            padding: 20px 36px 22px 26px;
            min-width: 45%;
            max-width: 62%;
            display: inline-flex;
            align-items: center;
            gap: 16px;
        }

        .letter-emblem {
            width: 64px;
            height: 64px;
            flex-shrink: 0;
        }

        .letter-brand-text {
            display: flex;
            flex-direction: column;
        }

        .letter-brand-title {
            margin: 0;
            font-size: 16.5px;
            font-weight: 800;
            line-height: 1.08;
            letter-spacing: 0.3px;
            text-transform: uppercase;
            color: #FFFFFF;
        }

        .letter-brand-subtitle {
            margin: 5px 0 0;
            font-size: 10.5px;
            font-weight: 500;
            letter-spacing: 0.8px;
            text-transform: uppercase;
            color: #E7EEDB;
        }

        .letter-doc-meta-top {
            padding: 22px 32px 0 16px;
            text-align: right;
            font-size: 10px;
            color: #6B7280;
        }

        .letter-doc-meta-top strong {
            display: block;
            font-size: 11px;
            color: #2B4218;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        /* Main Content */
        .letter-body {
            flex: 1 0 auto;
            padding: 22px 28px 80px 28px;
        }

        /* Formal Letterhead Metadata */
        .doc-heading {
            border-bottom: 1.5px solid #2B4218;
            padding-bottom: 10px;
            margin-bottom: 16px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 16px;
        }

        .doc-heading-title {
            margin: 0;
            font-size: 16px;
            font-weight: 800;
            color: #2B4218;
            letter-spacing: -0.2px;
        }

        .doc-heading-subtitle {
            margin: 2px 0 0;
            font-size: 11px;
            color: #4B5563;
        }

        .doc-meta-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 6px 24px;
            margin-bottom: 16px;
            font-size: 10.5px;
            background-color: #FAF8F1;
            border: 1px solid #E8E1C8;
            border-radius: 10px;
            padding: 10px 14px;
        }

        .doc-meta-row {
            display: flex;
            gap: 8px;
        }

        .doc-meta-label {
            width: 96px;
            flex-shrink: 0;
            color: #6B7280;
            font-weight: 600;
        }

        .doc-meta-val {
            color: #1F2937;
            font-weight: 600;
        }

        /* Summary Cards */
        .kpi-row {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 10px;
            margin-bottom: 16px;
        }

        .kpi-card {
            border: 1px solid #E5E7EB;
            border-radius: 10px;
            padding: 9px 12px;
            background-color: #FFFFFF;
        }

        .kpi-label {
            font-size: 9.5px;
            color: #6B7280;
            text-transform: uppercase;
            letter-spacing: 0.4px;
            font-weight: 600;
        }

        .kpi-value {
            margin-top: 2px;
            font-size: 14px;
            font-weight: 800;
            color: #2B4218;
        }

        /* Data Table */
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            font-size: 10px;
        }

        table.data-table thead th {
            background-color: #2B4218;
            color: #FFFFFF;
            text-align: left;
            padding: 7px 9px;
            font-weight: 700;
            font-size: 9.5px;
            letter-spacing: 0.3px;
            text-transform: uppercase;
        }

        table.data-table tbody td {
            padding: 6.5px 9px;
            border-bottom: 1px solid #E5E7EB;
            vertical-align: top;
            color: #1F2937;
        }

        table.data-table tbody tr:nth-child(even) td {
            background-color: #FAFAF7;
        }

        table.data-table tbody tr {
            page-break-inside: avoid;
        }

        .badge {
            display: inline-block;
            padding: 2px 7px;
            border-radius: 999px;
            font-size: 9px;
            font-weight: 700;
            text-transform: uppercase;
            background-color: #EEF4E8;
            color: #2B4218;
        }

        .badge-warn {
            background-color: #FEF3C7;
            color: #92400E;
        }

        .badge-danger {
            background-color: #FEE2E2;
            color: #991B1B;
        }

        /* Signature Block */
        .signature-wrap {
            margin-top: 22px;
            display: flex;
            justify-content: flex-end;
            page-break-inside: avoid;
        }

        .signature-box {
            width: 220px;
            text-align: center;
            font-size: 10.5px;
        }

        .signature-space {
            height: 54px;
        }

        .signature-name {
            font-weight: 700;
            color: #2B4218;
            border-top: 1px solid #9CA3AF;
            padding-top: 4px;
        }

        /* Bottom Split Footer (exact match to reference) */
        .letter-footer {
            margin-top: auto;
            width: 100%;
            display: flex;
            align-items: stretch;
            background-color: #EFE7C9;
        }

        .footer-address-box {
            flex: 1 1 64%;
            background-color: #EFE7C9;
            color: #2B4218;
            padding: 12px 16px 12px 24px;
            display: flex;
            align-items: flex-start;
            gap: 6px;
            font-size: 9px;
            line-height: 1.45;
        }

        .footer-address-label {
            font-weight: 800;
            white-space: nowrap;
        }

        .footer-social-box {
            flex: 0 0 36%;
            background-color: #B8532A;
            color: #FFFFFF;
            border-top-left-radius: 26px;
            padding: 12px 20px 12px 22px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 4px;
            font-size: 9px;
        }

        .footer-social-top {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 5px;
        }

        .footer-social-label {
            font-weight: 800;
        }

        .footer-admin-pill {
            display: inline-block;
            background-color: #FFFFFF;
            color: #B8532A;
            font-size: 7.5px;
            font-weight: 800;
            padding: 1.5px 6px;
            border-radius: 999px;
            line-height: 1.3;
        }

        .footer-social-bottom {
            display: flex;
            align-items: center;
            gap: 6px;
            padding-left: 66px;
            font-weight: 500;
        }

        .footer-social-icons {
            display: inline-flex;
            align-items: center;
            gap: 4px;
        }

        @media print {
            html, body {
                width: 100% !important;
                height: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background-color: #FFFFFF !important;
            }
            .print-toolbar {
                display: none !important;
            }
            .sheet {
                margin: 0 !important;
                padding: 0 !important;
                box-shadow: none !important;
                width: 100% !important;
                max-width: 100% !important;
                min-height: 100vh !important;
            }
            .letter-body {
                padding: 20px 24px 86px 24px !important;
            }
            .letter-footer {
                position: fixed !important;
                bottom: 0 !important;
                left: 0 !important;
                right: 0 !important;
                width: 100% !important;
            }
        }
    </style>
</head>
<body>
    <div class="print-toolbar">
        <div class="print-toolbar-info">
            <strong>@yield('doc_title', 'Pratinjau Surat / Laporan Resmi')</strong>
            <span>&middot;</span>
            <span>Format A4 Siap Cetak / Simpan PDF</span>
        </div>
        <div class="print-toolbar-actions">
            <button type="button" class="btn-toolbar btn-print" onclick="window.print()">
                Cetak / Simpan PDF
            </button>
            <button type="button" class="btn-toolbar btn-close" onclick="window.close()">
                Tutup
            </button>
        </div>
    </div>

    <div class="sheet">
        <!-- Header -->
        <header class="letter-header-wrap">
            <div class="letter-header-block">
                <!-- Circular Emblem SVG -->
                <svg class="letter-emblem" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <circle cx="40" cy="40" r="37" stroke="#FFFFFF" stroke-width="2.2"/>
                    <circle cx="40" cy="40" r="33" stroke="#FFFFFF" stroke-width="1" stroke-dasharray="2 2"/>
                    <!-- Laurel leaves left & right -->
                    <path d="M16 54C12 44 13 31 20 22" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
                    <path d="M64 54C68 44 67 31 60 22" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
                    <!-- Inner dome & crescent -->
                    <path d="M25 46V35C25 27 32 21 40 18C48 21 55 27 55 35V46" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>
                    <circle cx="40" cy="29" r="4.5" stroke="#FFFFFF" stroke-width="1.6"/>
                    <!-- Open Qur'an book at bottom -->
                    <path d="M22 50C28 47 35 48 40 52C45 48 52 47 58 50V60C52 57 45 58 40 62C35 58 28 57 22 60V50Z" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>
                    <line x1="40" y1="52" x2="40" y2="62" stroke="#FFFFFF" stroke-width="1.6"/>
                </svg>

                <div class="letter-brand-text">
                    <h1 class="letter-brand-title">
                        @yield('header_line_1', 'TAMAN')<br>
                        @yield('header_line_2', 'PENDIDIKAN')<br>
                        @yield('header_line_3', "QUR'AN")
                    </h1>
                    <p class="letter-brand-subtitle">
                        @yield('header_subtitle', 'MASJID MISSI ISLAM')
                    </p>
                </div>
            </div>

            <div class="letter-doc-meta-top">
                <strong>@yield('doc_code', 'DOKUMEN RESMI')</strong>
                <span>Dicetak: {{ now()->format('d M Y, H:i') }} WIB</span>
            </div>
        </header>

        <!-- Body -->
        <main class="letter-body">
            @yield('content')
        </main>

        <!-- Footer -->
        <footer class="letter-footer">
            <div class="footer-address-box">
                <span class="footer-address-label">Alamat :</span>
                <span>
                    Sekretariat: Masjid Missi Islam Majalengka, Jl. Sinom Rahayu, Blok Sabtu, Desa Garawastu,
                    Kec. Sindang, Kab. Majalengka 45471, Call Center: 0853-1797-7977
                </span>
            </div>
            <div class="footer-social-box">
                <div class="footer-social-top">
                    <span class="footer-social-label">Sosial Media :</span>
                    <span>+62 877-7648-8422</span>
                    <span class="footer-admin-pill">Admin TPQ</span>
                </div>
                <div class="footer-social-bottom">
                    <span class="footer-social-icons" aria-hidden="true">
                        <!-- Instagram -->
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2">
                            <rect x="2" y="2" width="20" height="20" rx="5"/>
                            <circle cx="12" cy="12" r="4"/>
                            <circle cx="17.5" cy="6.5" r="1" fill="#FFFFFF"/>
                        </svg>
                        <!-- Facebook -->
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="#FFFFFF">
                            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                        </svg>
                        <!-- TikTok -->
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="#FFFFFF">
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3 6.34 6.34 0 0 0 9.49 21.64a6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.16z"/>
                        </svg>
                    </span>
                    <span>tpqmissiislam</span>
                </div>
            </div>
        </footer>
    </div>
</body>
</html>
