<?php
$arquivoConfiguracao = __DIR__ . '/config.local.php';

if (!is_file($arquivoConfiguracao)) {
    http_response_code(500);
    exit(
        'Configuração do banco ausente. Copie config.local.example.php para ' .
        'config.local.php e informe a senha da conta educia_app.'
    );
}

$configuracao = require $arquivoConfiguracao;
$chavesObrigatorias = ['host', 'username', 'password', 'database'];

if (!is_array($configuracao)) {
    error_log('Configuração do banco inválida.');
    http_response_code(500);
    exit('Configuração do banco inválida.');
}

foreach ($chavesObrigatorias as $chave) {
    if (!isset($configuracao[$chave]) || !is_string($configuracao[$chave])) {
        error_log("Configuração do banco inválida: {$chave}.");
        http_response_code(500);
        exit('Configuração do banco inválida.');
    }
}

mysqli_report(MYSQLI_REPORT_OFF);
$conexao = new mysqli(
    $configuracao['host'],
    $configuracao['username'],
    $configuracao['password'],
    $configuracao['database']
);

if ($conexao->connect_errno !== 0) {
    error_log(
        'Falha ao conectar ao MariaDB (' . $conexao->connect_errno . '): ' .
        $conexao->connect_error
    );
    http_response_code(500);
    exit('Não foi possível conectar ao banco de dados.');
}

$conexao->set_charset('utf8mb4');
