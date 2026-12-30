<?php

use App\Enums\MoyenPaiement;
use App\Enums\Offre;
use App\Enums\StatutCommande;
use App\Mail\AlerteVendeur;
use App\Mail\CommandeLivree;
use App\Mail\CommandeRecue;
use App\Models\Abonne;
use App\Models\Commande;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Mail::fake();
    Storage::fake('local');
    config([
        'regie.admin' => ['email' => 'vendeur@example.com', 'password' => 'secret-de-test'],
        'regie.livraison_auto' => true,
        'services.paystack.secret' => 'sk_test_x',
    ]);
    $this->seed(DatabaseSeeder::class);
    $this->admin = User::firstWhere('email', 'vendeur@example.com');
});

function formulaire(array $plus = []): array
{
    return [
        'offre' => 'licence', 'moyen' => 'transfert', 'nom' => 'Awa', 'eglise' => 'Église Espérance',
        'email' => 'Awa@Example.com', 'telephone' => '+225 07 00 00 00 00', ...$plus,
    ];
}

test('une commande par transfert est enregistrée au bon prix, sans rien livrer', function () {
    $this->post(route('commandes.store'), formulaire(['montant' => 1]))->assertRedirect();

    $commande = Commande::sole();
    expect($commande->montant)->toBe(5000)
        ->and($commande->email)->toBe('awa@example.com')
        ->and($commande->livree_le)->toBeNull();
    Mail::assertSent(CommandeRecue::class);
    Mail::assertNotSent(CommandeLivree::class);
    $this->get(route('commandes.telecharger', $commande))->assertForbidden();
});

test('la capture déclenche le mail d’installation et prévient le vendeur', function () {
    $commande = Commande::factory()->create();

    $this->post(route('commandes.preuve', $commande), ['preuve' => UploadedFile::fake()->image('recu.jpg')])
        ->assertRedirect();

    expect($commande->refresh()->statut)->toBe(StatutCommande::PreuveRecue)
        ->and($commande->livree_le)->not->toBeNull();
    Mail::assertSent(CommandeLivree::class, fn ($mail) => $mail->hasTo($commande->email));
    Mail::assertSent(AlerteVendeur::class);
});

test('en livraison sur validation, la capture seule ne livre rien', function () {
    config(['regie.livraison_auto' => false]);
    $commande = Commande::factory()->create();

    $this->post(route('commandes.preuve', $commande), ['preuve' => UploadedFile::fake()->image('recu.jpg')]);

    expect($commande->refresh()->livree_le)->toBeNull();
    Mail::assertNotSent(CommandeLivree::class);
});

test('une capture déjà utilisée ne livre pas une seconde commande', function () {
    [$premiere, $seconde] = Commande::factory()->count(2)->create();
    $recu = UploadedFile::fake()->image('recu.jpg');

    $this->post(route('commandes.preuve', $premiere), ['preuve' => $recu]);
    $this->post(route('commandes.preuve', $seconde), ['preuve' => $recu]);

    expect($seconde->refresh()->livree_le)->toBeNull();
});

test('un fichier qui n’est pas une image est refusé', function () {
    $commande = Commande::factory()->create();

    $this->post(route('commandes.preuve', $commande), ['preuve' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')])
        ->assertSessionHasErrors('preuve');
});

test('rejeter coupe le téléchargement et reprend les jours d’abonnement', function () {
    $commande = Commande::factory()->offre(Offre::Pack)->create();
    $this->post(route('commandes.preuve', $commande), ['preuve' => UploadedFile::fake()->image('recu.jpg')]);
    expect(Abonne::sole()->fin->toDateString())->toBe(today()->addDays(30)->toDateString());

    $this->actingAs($this->admin)->post(route('admin.commandes.rejeter', $commande))->assertRedirect();

    expect(Abonne::sole()->fin->toDateString())->toBe(today()->toDateString());
    $this->get(route('commandes.telecharger', $commande))->assertForbidden();
});

test('les espèces sont livrées à l’encaissement, une seule fois', function () {
    $commande = Commande::factory()->offre(Offre::Abonnement)->create(['moyen' => MoyenPaiement::Especes]);

    $this->actingAs($this->admin)->post(route('admin.commandes.valider', $commande));
    $this->actingAs($this->admin)->post(route('admin.commandes.valider', $commande));

    Mail::assertSentCount(1);
    expect(Abonne::sole()->fin->toDateString())->toBe(today()->addDays(30)->toDateString())
        ->and($commande->refresh()->peutTelecharger())->toBeFalse();
});

test('un client ne peut pas ouvrir l’administration', function () {
    $commande = Commande::factory()->create();

    $this->actingAs(User::factory()->create())->get(route('admin.commandes.index'))->assertForbidden();
    $this->actingAs(User::factory()->create())->post(route('admin.commandes.valider', $commande))->assertForbidden();
});

test('le paiement en ligne demande à Paystack le montant multiplié par 100', function () {
    Http::fake(['api.paystack.co/transaction/initialize' => Http::response(['data' => ['authorization_url' => 'https://checkout.paystack.com/abc']])]);

    $this->post(route('commandes.store'), formulaire(['moyen' => 'paystack']))
        ->assertRedirect('https://checkout.paystack.com/abc');

    Http::assertSent(fn ($r) => $r['amount'] === 500000 && $r['currency'] === 'XOF' && $r['channels'] === ['mobile_money']);
});

test('un webhook Paystack ne livre que si le montant vérifié correspond', function (int $montant, bool $livree) {
    $commande = Commande::factory()->create(['moyen' => MoyenPaiement::Paystack]);
    Http::fake(['api.paystack.co/transaction/verify/*' => Http::response(['data' => ['status' => 'success', 'amount' => $montant, 'currency' => 'XOF']])]);
    $corps = json_encode(['event' => 'charge.success', 'data' => ['reference' => $commande->reference]]);

    $this->call('POST', route('paystack.webhook'), server: [
        'CONTENT_TYPE' => 'application/json',
        'HTTP_X_PAYSTACK_SIGNATURE' => hash_hmac('sha512', $corps, 'sk_test_x'),
    ], content: $corps)->assertNoContent();

    expect($commande->refresh()->livree_le !== null)->toBe($livree);
})->with([[500000, true], [100, false]]);

test('un webhook mal signé est refusé', function () {
    $this->postJson(route('paystack.webhook'), ['event' => 'charge.success'], ['x-paystack-signature' => 'faux'])
        ->assertUnauthorized();
});

test('le script de mise à jour reçoit les mêmes réponses qu’avant', function () {
    $zip = tempnam(sys_get_temp_dir(), 'zip');
    file_put_contents($zip, 'contenu');
    config(['regie.zip' => $zip, 'regie.version' => '1.1']);
    $abonne = Abonne::factory()->create();

    $reponse = $this->post('/api.php?action=verifier', ['code' => $abonne->codeLisible(), 'version' => '1.0']);
    expect($reponse->getContent())->toBe("NOUVELLE\n1.1\n".hash('sha256', 'contenu')."\n");

    $abonne->update(['fin' => today()->subDay()]);
    expect($this->post('/api.php?action=verifier', ['code' => $abonne->code])->getContent())->toStartWith("REFUS\n");
    $this->post('/api.php?action=telecharger', ['code' => $abonne->code])->assertForbidden();
});

test('l’API ne montre que les commandes du compte vérifié', function () {
    $user = User::factory()->create(['email' => 'awa@example.com']);
    Commande::factory()->create(['email' => 'awa@example.com']);
    Commande::factory()->create();

    $jeton = $this->postJson(route('api.tokens.store'), ['email' => 'awa@example.com', 'password' => 'password', 'appareil' => 'test'])
        ->assertCreated()->json('token');

    $this->withToken($jeton)->getJson(route('api.commandes.index'))->assertOk()->assertJsonCount(1, 'data');
});

test('les pages principales s’affichent', function () {
    $commande = Commande::factory()->create();

    $this->get(route('home'))->assertOk();
    $this->get(route('commandes.create'))->assertOk();
    $this->get(route('commandes.show', $commande))->assertOk();
    $this->actingAs($this->admin)->get(route('admin.commandes.index'))->assertOk();
    $this->actingAs($this->admin)->get(route('admin.abonnes.index'))->assertOk();
});
