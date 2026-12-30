<?php
declare(strict_types=1);
require __DIR__ . '/commun.php';
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS'])]);
session_start();
header('X-Frame-Options: DENY');
$e = fn($t) => htmlspecialchars((string) $t, ENT_QUOTES);
$message = '';
$_SESSION['jeton'] ??= bin2hex(random_bytes(16));
$poste = $_SERVER['REQUEST_METHOD'] === 'POST';
if ($poste && !hash_equals($_SESSION['jeton'], (string) ($_POST['jeton'] ?? ''))) {
    http_response_code(400);
    exit('Page expirée. Revenez en arrière et rechargez.');
}
$faire = $poste ? (string) ($_POST['faire'] ?? '') : '';
if ($faire === 'entrer') {
    if ($config['admin_hash'] && password_verify((string) ($_POST['mdp'] ?? ''), $config['admin_hash'])) {
        session_regenerate_id(true);
        $_SESSION['admin'] = true;
    } else {
        sleep(1);
        $message = $config['admin_hash'] ? 'Mot de passe refusé.' : 'Aucun mot de passe n’est réglé : remplissez admin_hash dans config.php.';
    }
}
$admin = !empty($_SESSION['admin']);
if ($admin && $faire) {
    $b = base();
    $jours = (int) $config['jours_par_paiement'];
    $payer = function (string $code, int $n) use ($b, $jours, $config) {
        $b->prepare('INSERT INTO paiements (code, montant, jours, date) VALUES (?, ?, ?, ?)')->execute([$code, $n * $config['prix_abonnement'], $n * $jours, date('Y-m-d H:i')]);
    };
    $n = max(1, min(24, (int) ($_POST['paiements'] ?? 1)));
    if ($faire === 'ajouter' && trim((string) $_POST['eglise']) !== '') {
        // Sans I, L, O, U, 0 ni 1 : aucune confusion quand on dicte le code au telephone
        $code = '';
        for ($i = 0; $i < 12; $i++) $code .= 'ABCDEFGHJKMNPQRSTVWXYZ23456789'[random_int(0, 29)];
        $b->prepare('INSERT INTO abonnes (code, eglise, telephone, fin, cree) VALUES (?, ?, ?, ?, ?)')->execute([$code, trim($_POST['eglise']), trim((string) $_POST['telephone']), date('Y-m-d', strtotime('+' . $n * $jours . ' days')), date('Y-m-d H:i')]);
        $payer($code, $n);
        $message = 'Abonné ajouté. Code à envoyer : ' . implode('-', str_split($code, 4));
    }
    $a = abonne((string) ($_POST['code'] ?? ''));
    if ($a && $faire === 'renouveler') {
        $depart = max($a['fin'], date('Y-m-d'));
        $b->prepare('UPDATE abonnes SET fin = ?, actif = 1 WHERE code = ?')->execute([date('Y-m-d', strtotime($depart . ' +' . $n * $jours . ' days')), $a['code']]);
        $payer($a['code'], $n);
        $message = 'Abonnement prolongé : ' . $a['eglise'];
    }
    if ($a && $faire === 'basculer') {
        $b->prepare('UPDATE abonnes SET actif = 1 - actif WHERE code = ?')->execute([$a['code']]);
        $message = ($a['actif'] ? 'Abonnement suspendu : ' : 'Abonnement rétabli : ') . $a['eglise'];
    }
    if ($faire === 'sortir') {
        session_destroy();
        header('Location: admin.php');
        exit;
    }
}
$jeton = '<input type="hidden" name="jeton" value="' . $e($_SESSION['jeton']) . '">';
?>
<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Abonnés Régie Culte</title>
<style>
body{font:16px/1.45 system-ui,sans-serif;margin:0;background:#f4f6f9;color:#10203a}main{max-width:1060px;margin:auto;padding:28px 18px}
h1{font-size:26px;margin:0 0 18px}h2{font-size:18px;margin:0 0 12px}section{background:#fff;border:1px solid #d9e0ea;border-radius:8px;padding:18px;margin-bottom:18px;overflow-x:auto}
form{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin:0}label{display:grid;gap:4px;font-size:14px}input{font:inherit;padding:8px 10px;border:1px solid #9fb0c6;border-radius:6px}
button{font:600 15px system-ui;padding:9px 14px;border:0;border-radius:6px;background:#1f5597;color:#fff;cursor:pointer}button.doux{background:#e3e9f1;color:#10203a}
table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:9px 12px 9px 0;border-top:1px solid #e3e9f1;white-space:nowrap}th{border:0;font-size:13px;color:#52637c}td form{flex-wrap:nowrap}
.fini{color:#b3261e;font-weight:600}.msg{background:#e2f3e8;padding:12px 16px;border-radius:8px;margin-bottom:18px;font-weight:600}code{font-size:15px}
</style><main><h1>Abonnés Régie Culte</h1><?php if ($message) echo '<p class="msg" role="status">', $e($message), '</p>'; ?>
<?php if (!$admin): ?>
<section><form method="post"><?= $jeton ?><input type="hidden" name="faire" value="entrer"><label>Mot de passe<input type="password" name="mdp" autofocus required></label><button>Entrer</button></form></section>
<?php else: $v = publiee(); $l = base()->query('SELECT * FROM abonnes ORDER BY fin')->fetchAll(); ?>
<section><h2>Nouvel abonné</h2><form method="post"><?= $jeton ?><input type="hidden" name="faire" value="ajouter"><label>Église<input name="eglise" required></label><label>Téléphone<input name="telephone"></label><label>Paiements de <?= $e(number_format($config['prix_abonnement'], 0, ',', ' ')) ?> F<input type="number" name="paiements" value="1" min="1" max="24" style="width:110px"></label><button>Ajouter et créer le code</button></form></section>
<section><h2><?= count($l) ?> abonné<?= count($l) > 1 ? 's' : '' ?></h2><?php if ($l): ?><table><tr><th>Église<th>Téléphone<th>Code<th>Fin<th>Version<th>Dernière visite<th></tr>
<?php foreach ($l as $a): $fini = !$a['actif'] || $a['fin'] < date('Y-m-d'); ?>
<tr><td><?= $e($a['eglise']) ?><td><?= $e($a['telephone']) ?><td><code><?= $e(implode('-', str_split($a['code'], 4))) ?></code><td<?= $fini ? ' class="fini"' : '' ?>><?= $a['actif'] ? $e(date('d/m/Y', strtotime($a['fin']))) : 'Suspendu' ?><td><?= $e($a['version'] ?: 'inconnue') ?><td><?= $e($a['vu'] ?: 'jamais') ?>
<td><form method="post"><?= $jeton ?><input type="hidden" name="code" value="<?= $e($a['code']) ?>"><button name="faire" value="renouveler">Paiement reçu</button><button class="doux" name="faire" value="basculer"><?= $a['actif'] ? 'Suspendre' : 'Rétablir' ?></button></form></tr>
<?php endforeach; ?></table><?php else: ?><p>Ajoutez la première église dès son paiement reçu.</p><?php endif; ?></section>
<section><h2>Version publiée</h2><p><?= $e($v['version']) ?><?= $v['chemin'] ? '' : ' : le fichier zip manque dans le dossier versions' ?></p><form method="post"><?= $jeton ?><button class="doux" name="faire" value="sortir">Se déconnecter</button></form></section>
<?php endif; ?></main></html>
