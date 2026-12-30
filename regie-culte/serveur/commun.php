<?php
declare(strict_types=1);
$config = require __DIR__ . '/config.php';

function base(): PDO
{
    static $b = null;
    if ($b) return $b;
    $b = new PDO('sqlite:' . __DIR__ . '/donnees/abonnes.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $b->exec('CREATE TABLE IF NOT EXISTS abonnes (code TEXT PRIMARY KEY, eglise TEXT NOT NULL, telephone TEXT NOT NULL, fin TEXT NOT NULL, actif INTEGER NOT NULL DEFAULT 1, version TEXT NOT NULL DEFAULT "", vu TEXT NOT NULL DEFAULT "", telechargements INTEGER NOT NULL DEFAULT 0, cree TEXT NOT NULL)');
    $b->exec('CREATE TABLE IF NOT EXISTS paiements (id INTEGER PRIMARY KEY, code TEXT NOT NULL, montant INTEGER NOT NULL, jours INTEGER NOT NULL, date TEXT NOT NULL)');
    return $b;
}

/** Version publiee : version.json, a cote du zip */
function publiee(): array
{
    $v = json_decode((string) @file_get_contents(__DIR__ . '/versions/version.json'), true) ?: [];
    $f = __DIR__ . '/versions/' . basename((string) ($v['fichier'] ?? ''));
    return ['version' => (string) ($v['version'] ?? ''), 'nouveautes' => (string) ($v['nouveautes'] ?? ''), 'chemin' => is_file($f) ? $f : null];
}

/** Majuscules, sans espaces ni tirets : le code se recopie comme on veut */
function code_propre(string $c): string
{
    return preg_replace('/[^A-Z0-9]/', '', strtoupper($c));
}

function abonne(string $code): ?array
{
    $q = base()->prepare('SELECT * FROM abonnes WHERE code = ?');
    $q->execute([code_propre($code)]);
    return $q->fetch() ?: null;
}

/** null si l'abonnement est valable, sinon la raison a afficher */
function refus(?array $a, array $config): ?string
{
    $c = $config['contact'] ? ' Contact : ' . $config['contact'] . '.' : '';
    if (!$a) return 'Code inconnu. Vérifiez les lettres et les chiffres.' . $c;
    if (!$a['actif']) return "Cet abonnement est suspendu.$c";
    if ($a['fin'] < date('Y-m-d')) return 'Votre abonnement a pris fin le ' . date('d/m/Y', strtotime($a['fin'])) . '. Votre version continue de marcher ; réabonnez-vous pour recevoir les nouveautés.' . $c;
    return null;
}
