<?php
require_once __DIR__ . '/iniciar_sessao.php';
header('Cache-Control: no-store, private');

$aluno = $_SESSION['aluno'] ?? null;

if (
    !is_array($aluno) ||
    !isset($aluno['nome'], $aluno['rm']) ||
    !is_string($aluno['nome']) ||
    trim($aluno['nome']) === '' ||
    !is_string($aluno['rm']) ||
    !preg_match('/^[0-9]{5}$/', $aluno['rm'])
) {
    header('Location: ../Login.html');
    exit;
}

$template = file_get_contents(dirname(__DIR__) . '/bemvindo.html');
if ($template === false) {
    http_response_code(500);
    exit;
}

echo str_replace('<base href="./">', '<base href="../">', $template);