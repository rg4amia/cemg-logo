<?php

namespace App\Mail;

use App\Models\Commande;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class AlerteVendeur extends Mailable
{
    public function __construct(public Commande $commande) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Commande à vérifier : '.$this->commande->reference);
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.alerte');
    }
}
