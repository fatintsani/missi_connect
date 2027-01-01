@extends('emails.layouts.main')

@section('title', $mailSubject)
@section('header_eyebrow', $headerEyebrow)
@section('header_title', $headerTitle)

@section('content')
    <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#173F35;">
        {{ $greeting }}
    </p>

    @if (! empty($badge))
        @php
            $tone = $badge['tone'] ?? 'info';
            $badgeColors = match ($tone) {
                'success' => ['bg' => '#E6F4EA', 'border' => '#B7DFC2', 'text' => '#175E36'],
                'warning' => ['bg' => '#FDF4E3', 'border' => '#F1D69B', 'text' => '#8A5A00'],
                'danger' => ['bg' => '#FDECEC', 'border' => '#F3BABA', 'text' => '#9E2A2B'],
                default => ['bg' => '#EEF4EF', 'border' => '#D7E6DA', 'text' => '#173F35'],
            };
        @endphp
        <p style="margin:0 0 16px;">
            <span style="display:inline-block;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:0.3px;background-color:{{ $badgeColors['bg'] }};border:1px solid {{ $badgeColors['border'] }};color:{{ $badgeColors['text'] }};">
                {{ $badge['label'] }}
            </span>
        </p>
    @endif

    <p style="margin:0 0 20px;font-size:14px;line-height:1.65;color:#4A5550;">
        {{ $intro }}
    </p>

    @if (! empty($details))
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EEF4EF;border:1px solid #D7E6DA;border-radius:14px;padding:16px 20px;margin-bottom:22px;">
            @foreach ($details as $label => $value)
                <tr>
                    <td style="padding:5px 0;font-size:13px;color:#737B78;width:140px;vertical-align:top;">{{ $label }}</td>
                    <td style="padding:5px 0;font-size:14px;font-weight:600;color:#173F35;vertical-align:top;">{{ $value }}</td>
                </tr>
            @endforeach
        </table>
    @endif

    @if (! empty($callout))
        @php
            $calloutTone = $callout['tone'] ?? 'neutral';
            $calloutColors = match ($calloutTone) {
                'danger' => ['bg' => '#FDECEC', 'border' => '#F3BABA', 'title' => '#9E2A2B', 'body' => '#6E2020'],
                'info' => ['bg' => '#EEF4EF', 'border' => '#D7E6DA', 'title' => '#173F35', 'body' => '#4A5550'],
                default => ['bg' => '#F5F1E8', 'border' => '#D9D5C9', 'title' => '#173F35', 'body' => '#4A5550'],
            };
        @endphp
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:{{ $calloutColors['bg'] }};border:1px solid {{ $calloutColors['border'] }};border-radius:12px;padding:14px 18px;margin-bottom:22px;">
            <tr>
                <td style="font-size:13px;line-height:1.6;color:{{ $calloutColors['body'] }};">
                    @if (! empty($callout['title']))
                        <strong style="display:block;margin-bottom:4px;color:{{ $calloutColors['title'] }};">{{ $callout['title'] }}</strong>
                    @endif
                    {!! nl2br(e($callout['body'])) !!}
                </td>
            </tr>
        </table>
    @endif

    @if (! empty($actionText) && ! empty($actionUrl))
        <p style="margin:0 0 24px;">
            <a href="{{ $actionUrl }}" style="display:inline-block;background-color:#C96F4A;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:12px;">
                {{ $actionText }}
            </a>
        </p>
    @endif

    @if (! empty($outro))
        <p style="margin:0;font-size:12.5px;line-height:1.6;color:#737B78;">
            {{ $outro }}
        </p>
    @endif
@endsection
