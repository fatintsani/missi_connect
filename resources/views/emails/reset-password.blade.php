@extends('emails.layouts.main')

@section('title', 'Reset Password Akun MissiConnect')
@section('header_eyebrow', 'Keamanan Akun MissiConnect')
@section('header_title', 'Permintaan Reset Password')

@section('content')
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#173F35;">
        Assalamu'alaikum warahmatullahi wabarakatuh{{ !empty($userName) ? ', ' . $userName : '' }}.
    </p>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.65;color:#4A5550;">
        Kami menerima permintaan untuk mereset password akun <strong>MissiConnect</strong> Anda. Klik tombol di bawah ini untuk membuat password baru:
    </p>

    <p style="margin:0 0 24px;">
        <a href="{{ $resetUrl }}" style="display:inline-block;background-color:#C96F4A;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:12px;">
            Reset Password Sekarang
        </a>
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F1E8;border:1px solid #D9D5C9;border-radius:12px;padding:14px 18px;margin-bottom:20px;">
        <tr>
            <td style="font-size:12.5px;line-height:1.6;color:#4A5550;">
                Tautan reset password ini hanya berlaku selama <strong>{{ $expireMinutes }} menit</strong>. Jika Anda tidak merasa meminta reset password, abaikan email ini.
            </td>
        </tr>
    </table>

    <p style="margin:0;font-size:12px;line-height:1.55;color:#737B78;word-break:break-all;">
        Jika tombol tidak berfungsi, salin dan tempel tautan berikut ke browser Anda:<br>
        <a href="{{ $resetUrl }}" style="color:#173F35;text-decoration:underline;">{{ $resetUrl }}</a>
    </p>
@endsection
