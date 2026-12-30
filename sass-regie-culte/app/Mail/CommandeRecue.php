<?php

namespace App\Mail;

use App\Models\Commande;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class CommandeRecue extends Mailable
{
    public function __construct(public Commande $commande) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Régie Culte : commande '.$this->commande->reference.' enregistrée');
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.recue');
    }
}
