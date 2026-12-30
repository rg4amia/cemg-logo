<?php
declare(strict_types=1);
require __DIR__ . '/commun.php';
header('Cache-Control: no-store');
$action = $_GET['action'] ?? '';
$v = publiee();

// La regie demande seulement le numero de la derniere version. Aucune donnee sur l'eglise n'est envoyee.
if ($action === 'version') {
    header('Access-Control-Allow-Origin: *');
    header('Content-Type: application/json; charset=utf-8');
    exit(json_encode(['version' => $v['version'], 'nouveautes' => $v['nouveautes']], JSON_UNESCAPED_UNICODE));
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !in_array($action, ['verifier', 'telecharger'], true)) {
    http_response_code(404);
    exit;
}
$a = abonne((string) ($_POST['code'] ?? ''));
$non = refus($a, $config);
header('Content-Type: text/plain; charset=utf-8');

// Reponse en lignes simples, lue par les scripts Mac et Windows : etat, message ou version, empreinte
if ($action === 'verifier') {
    if ($non) exit("REFUS\n$non\n");
    $installee = substr((string) ($_POST['version'] ?? ''), 0, 20);
    base()->prepare('UPDATE abonnes SET version = ?, vu = ? WHERE code = ?')->execute([$installee, date('Y-m-d H:i'), $a['code']]);
    if (!$v['chemin'] || version_compare($installee, $v['version'], '>=')) {
        exit("A_JOUR\nVous avez déjà la dernière version. Abonnement valable jusqu’au " . date('d/m/Y', strtotime($a['fin'])) . ".\n");
    }
    exit("NOUVELLE\n{$v['version']}\n" . hash_file('sha256', $v['chemin']) . "\n");
}
if ($non || !$v['chemin']) {
    http_response_code(403);
    exit($non ?? 'Aucun fichier publié.');
}
base()->prepare('UPDATE abonnes SET telechargements = telechargements + 1 WHERE code = ?')->execute([$a['code']]);
header('Content-Type: application/zip');
header('Content-Length: ' . filesize($v['chemin']));
readfile($v['chemin']);
