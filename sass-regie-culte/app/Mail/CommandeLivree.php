<?php

namespace App\Mail;

use App\Models\Commande;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class CommandeLivree extends Mailable
{
    public function __construct(public Commande $commande) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Régie Culte : vos fichiers d’installation ('.$this->commande->reference.')');
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.livree');
    }
}
