@php
    $embedEmailImage = function (string $relativePath) use (&$message): string {
        $fullPath = public_path($relativePath);
        if (isset($message) && is_object($message) && method_exists($message, 'embed') && is_file($fullPath)) {
            return $message->embed($fullPath);
        }

        return asset($relativePath);
    };
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'MissiConnect — Masjid Missi Islam Majalengka')</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        body, table, td, h1, p, a, span {
            font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif !important;
        }
    </style>
</head>
<body style="margin:0;padding:0;background-color:#F5F1E8;font-family:'Plus Jakarta Sans','Segoe UI',Arial,sans-serif;color:#173F35;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F1E8;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #D9D5C9;border-radius:20px;overflow:hidden;box-shadow:0 8px 24px rgba(23,63,53,0.06);">
                    <!-- Header -->
                    <tr>
                        <td align="center" style="background-color:#173F35;background-image:linear-gradient(135deg,#173F35 0%,#0F2B24 100%);padding:28px 32px;border-bottom:3px solid #A8C5AE;text-align:center;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td align="center" style="text-align:center;">
                                        <img src="{{ $embedEmailImage('images/logo/logo_main_white.png') }}" alt="MissiConnect" width="42" height="42" style="display:block;margin:0 auto 10px;width:42px;height:42px;object-fit:contain;border:0;">
                                        <span style="display:block;font-size:18px;font-weight:700;letter-spacing:-0.2px;color:#FFFFFF;line-height:1.2;">
                                            MissiConnect
                                        </span>
                                        <span style="display:block;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#A8C5AE;margin-top:4px;">
                                            @yield('header_eyebrow', 'Masjid Missi Islam Majalengka')
                                        </span>
                                    </td>
                                </tr>
                                @hasSection('header_title')
                                    <tr>
                                        <td align="center" style="padding-top:16px;text-align:center;">
                                            <h1 style="margin:0;font-size:21px;font-weight:700;line-height:1.3;color:#FFFFFF;">
                                                @yield('header_title')
                                            </h1>
                                        </td>
                                    </tr>
                                @endif
                            </table>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td style="padding:32px;background-color:#FFFFFF;">
                            @yield('content')
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="background-color:#0F2B24;padding:28px 32px;color:#D7E6DA;border-top:1px solid #215447;text-align:center;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td align="center" style="padding-bottom:14px;text-align:center;">
                                        <span style="display:block;font-size:14px;font-weight:700;color:#FFFFFF;">
                                            MissiConnect · Masjid Missi Islam
                                        </span>
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="padding-bottom:16px;font-size:12.5px;text-align:center;">
                                        <a href="{{ url('/') }}" style="color:#D7E6DA;text-decoration:none;margin:0 8px;">Beranda</a>
                                        <span style="color:#737B78;">•</span>
                                        <a href="{{ url('/programs') }}" style="color:#D7E6DA;text-decoration:none;margin:0 8px;">Program</a>
                                        <span style="color:#737B78;">•</span>
                                        <a href="{{ url('/tpq') }}" style="color:#D7E6DA;text-decoration:none;margin:0 8px;">TPQ</a>
                                        <span style="color:#737B78;">•</span>
                                        <a href="{{ url('/contact') }}" style="color:#D7E6DA;text-decoration:none;margin:0 8px;">Kontak</a>
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="padding-bottom:18px;border-bottom:1px solid rgba(168,197,174,0.2);text-align:center;">
                                        <table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto;">
                                            <tr>
                                                <td style="padding:0 5px;">
                                                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" title="Instagram" aria-label="Instagram" style="display:table;width:36px;height:36px;border:1px solid rgba(168,197,174,0.35);border-radius:50%;text-decoration:none;">
                                                        <span style="display:table-cell;vertical-align:middle;text-align:center;">
                                                            <img src="{{ $embedEmailImage('images/email/icon-instagram.png') }}" alt="Instagram" width="16" height="16" style="display:block;margin:0 auto;width:16px;height:16px;border:0;">
                                                        </span>
                                                    </a>
                                                </td>
                                                <td style="padding:0 5px;">
                                                    <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label="WhatsApp" style="display:table;width:36px;height:36px;border:1px solid rgba(168,197,174,0.35);border-radius:50%;text-decoration:none;">
                                                        <span style="display:table-cell;vertical-align:middle;text-align:center;">
                                                            <img src="{{ $embedEmailImage('images/email/icon-whatsapp.png') }}" alt="WhatsApp" width="16" height="16" style="display:block;margin:0 auto;width:16px;height:16px;border:0;">
                                                        </span>
                                                    </a>
                                                </td>
                                                <td style="padding:0 5px;">
                                                    <a href="https://maps.app.goo.gl/SBvcVkSGyPN2ebGJA" target="_blank" rel="noopener noreferrer" title="Google Maps" aria-label="Google Maps" style="display:table;width:36px;height:36px;border:1px solid rgba(168,197,174,0.35);border-radius:50%;text-decoration:none;">
                                                        <span style="display:table-cell;vertical-align:middle;text-align:center;">
                                                            <img src="{{ $embedEmailImage('images/email/icon-maps.png') }}" alt="Google Maps" width="16" height="16" style="display:block;margin:0 auto;width:16px;height:16px;border:0;">
                                                        </span>
                                                    </a>
                                                </td>
                                                <td style="padding:0 5px;">
                                                    <a href="mailto:masjidmissi@gmail.com" title="Email" aria-label="Email" style="display:table;width:36px;height:36px;border:1px solid rgba(168,197,174,0.35);border-radius:50%;text-decoration:none;">
                                                        <span style="display:table-cell;vertical-align:middle;text-align:center;">
                                                            <img src="{{ $embedEmailImage('images/email/icon-email.png') }}" alt="Email" width="16" height="16" style="display:block;margin:0 auto;width:16px;height:16px;border:0;">
                                                        </span>
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="padding-top:16px;font-size:11.5px;line-height:1.65;color:#B4C3BD;text-align:center;">
                                        Jl. Sinom Rahayu, Garawastu, Kec. Sindang, Kabupaten Majalengka, Jawa Barat 45471, Indonesia<br>
                                        Email ini dikirim secara otomatis oleh sistem MissiConnect. Mohon tidak membalas langsung email ini.
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="padding-top:10px;font-size:11px;color:#737B78;text-align:center;">
                                        &copy; {{ date('Y') }} MissiConnect · Masjid Missi Islam Majalengka. All rights reserved.
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
