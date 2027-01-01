@extends('emails.layouts.main')

@section('title', $createdByAdmin ? 'Informasi Akun MissiConnect' : 'Selamat Datang di MissiConnect')
@section('header_eyebrow', 'Akun MissiConnect')
@section('header_title', $createdByAdmin ? 'Informasi Akun Baru Anda' : 'Selamat Datang di MissiConnect')

@section('content')
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#173F35;">
        Assalamu'alaikum warahmatullahi wabarakatuh, <strong>{{ $userName }}</strong>.
    </p>

    <p style="margin:0 0 20px;font-size:14px;line-height:1.65;color:#4A5550;">
        @if ($createdByAdmin)
            Pengurus Masjid Missi Islam telah membuatkan akun <strong>MissiConnect</strong> untuk Anda. Berikut adalah detail akun Anda:
        @else
            Terima kasih telah bergabung bersama komunitas <strong>MissiConnect · Masjid Missi Islam Majalengka</strong>. Akun Anda kini telah aktif.
        @endif
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EEF4EF;border:1px solid #D7E6DA;border-radius:14px;padding:18px 20px;margin-bottom:22px;">
        <tr>
            <td style="padding:5px 0;font-size:13px;color:#737B78;width:120px;">Email</td>
            <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;">{{ $email }}</td>
        </tr>
        @if ($username)
            <tr>
                <td style="padding:5px 0;font-size:13px;color:#737B78;">Username</td>
                <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;">{{ $username }}</td>
            </tr>
        @endif
        @if ($plainPassword)
            <tr>
                <td style="padding:5px 0;font-size:13px;color:#737B78;">Password</td>
                <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;">{{ $plainPassword }}</td>
            </tr>
        @endif
        @if (! empty($roles))
            <tr>
                <td style="padding:5px 0;font-size:13px;color:#737B78;">Peran</td>
                <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;">{{ implode(', ', $roles) }}</td>
            </tr>
        @endif
    </table>

    @if ($loginUrl)
        <p style="margin:0 0 24px;">
            <a href="{{ $loginUrl }}" style="display:inline-block;background-color:#C96F4A;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:12px;">
                Masuk ke MissiConnect
            </a>
        </p>
    @endif

    <p style="margin:0;font-size:12px;line-height:1.55;color:#737B78;">
        @if ($plainPassword)
            Demi keamanan akun, segera ganti password Anda setelah masuk melalui halaman profil.
        @else
            Anda dapat mengelola profil dan melihat aktivitas Anda kapan saja melalui portal MissiConnect.
        @endif
    </p>
@endsection
