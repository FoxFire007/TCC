<?php
require_once __DIR__ . '/iniciar_sessao.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$welcomeName = null;
$userName = null;

if (isset($_SESSION['aluno']['nome']) && is_string($_SESSION['aluno']['nome'])) {
    $userName = $_SESSION['aluno']['nome'];
}

if (isset($_SESSION['boas_vindas']) && $_SESSION['boas_vindas'] === true && isset($_SESSION['aluno']['nome'])) {
    $welcomeName = $_SESSION['aluno']['nome'];

    if (isset($_GET['consumir']) && $_GET['consumir'] === '1') {
        unset($_SESSION['boas_vindas']);
    }
}

echo json_encode([
    'authenticated' => isset($_SESSION['aluno']),
    'welcomeName' => $welcomeName,
    'userName' => $userName,
]);
