<?php
require_once __DIR__ . '/iniciar_sessao.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

echo json_encode([
    'authenticated' => isset($_SESSION['aluno']),
]);
