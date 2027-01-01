<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TpqParentAccountMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $parentName,
        public readonly string $studentName,
        public readonly string $studentCode,
        public readonly string $email,
        public readonly string $username,
        public readonly ?string $plainPassword,
        public readonly string $loginUrl,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Akun Portal Wali Santri TPQ Missi Islam - ' . $this->studentName,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.tpq-parent-account',
        );
    }
}
