@extends('emails.layouts.main')

@section('title', 'Akun Portal Wali Santri TPQ Missi Islam')
@section('header_eyebrow', 'TPQ Missi Islam Majalengka')
@section('header_title', 'Informasi Akun Portal Wali Santri')

@section('content')
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#173F35;">
        Assalamu'alaikum warahmatullahi wabarakatuh, <strong>{{ $parentName }}</strong>.
    </p>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.65;color:#4A5550;">
        Pendaftaran santri baru atas nama <strong>{{ $studentName }}</strong> (Kode: <strong style="color:#173F35;">{{ $studentCode }}</strong>) telah berhasil diterima dan terhubung dengan akun orang tua/wali Anda.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EEF4EF;border:1px solid #D7E6DA;border-radius:14px;padding:18px 20px;margin-bottom:22px;">
        <tr>
            <td style="padding:5px 0;font-size:13px;color:#737B78;width:110px;">Email</td>
            <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;">{{ $email }}</td>
        </tr>
        <tr>
            <td style="padding:5px 0;font-size:13px;color:#737B78;">Username</td>
            <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;">{{ $username }}</td>
        </tr>
        <tr>
            <td style="padding:5px 0;font-size:13px;color:#737B78;">Password</td>
            <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;">
                @if ($plainPassword)
                    {{ $plainPassword }}
                @else
                    <span style="font-weight:400;color:#4A5550;">Gunakan password akun Anda yang sudah terdaftar</span>
                @endif
            </td>
        </tr>
    </table>

    <p style="margin:0 0 22px;font-size:14px;line-height:1.65;color:#4A5550;">
        Silakan masuk ke Portal Wali Santri menggunakan <strong>email</strong> atau <strong>username</strong> di atas untuk memantau kehadiran dan perkembangan belajar santri.
    </p>

    <p style="margin:0 0 24px;">
        <a href="{{ $loginUrl }}" style="display:inline-block;background-color:#C96F4A;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:12px;">
            Masuk ke Portal Wali
        </a>
    </p>

    <p style="margin:0;font-size:12px;line-height:1.55;color:#737B78;">
        Demi keamanan, Anda dapat mengganti password setelah masuk melalui halaman profil.
    </p>
@endsection
