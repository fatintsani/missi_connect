<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ActivityNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<string, string>  $details
     * @param  array{label: string, tone?: string}|null  $badge
     * @param  array{title?: string, body: string, tone?: string}|null  $callout
     */
    public function __construct(
        public readonly string $mailSubject,
        public readonly string $headerEyebrow,
        public readonly string $headerTitle,
        public readonly string $greeting,
        public readonly string $intro,
        public readonly array $details = [],
        public readonly ?array $badge = null,
        public readonly ?array $callout = null,
        public readonly ?string $actionText = null,
        public readonly ?string $actionUrl = null,
        public readonly ?string $outro = null,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->mailSubject,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.activity-notification',
        );
    }
}
