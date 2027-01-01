<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeAccountMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<int, string>  $roles
     */
    public function __construct(
        public readonly string $userName,
        public readonly string $email,
        public readonly ?string $username,
        public readonly ?string $plainPassword = null,
        public readonly array $roles = [],
        public readonly string $loginUrl = '',
        public readonly bool $createdByAdmin = false,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->createdByAdmin
                ? 'Informasi Akun MissiConnect Anda'
                : 'Selamat Datang di MissiConnect — Masjid Missi Islam',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.welcome-account',
        );
    }
}
