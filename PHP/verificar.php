<?php
$redirecionarLogin = static function (string $status): void {
    header("Location: ../Login.html?status=" . urlencode($status) . "#login", true, 303);
    exit;
};

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    $redirecionarLogin("requisicao_invalida");
}

require_once __DIR__ . '/iniciar_sessao.php';
require_once __DIR__ . '/conexao.php';

$rmInput = $_POST["rm"] ?? "";
$rm = is_string($rmInput) ? trim($rmInput) : "";

// Verifica se o RM contém cinco números
if (strlen($rm) !== 5 || !ctype_digit($rm)) {
    $redirecionarLogin("rm_invalido");
}

// Prepara a consulta
$sql = "SELECT NOME, RM
        FROM tb_alunos
        WHERE RM = ?";

$stmt = $conexao->prepare($sql);

if ($stmt === false) {
    error_log("Erro SQL: " . $conexao->error);
    $conexao->close();
    $redirecionarLogin("erro");
}

// Envia o RM para a consulta
$stmt->bind_param("s", $rm);

// Executa a consulta
if (!$stmt->execute()) {
    error_log("Erro na execução: " . $stmt->error);
    $stmt->close();
    $conexao->close();
    $redirecionarLogin("erro");
}

// Armazena o resultado
if (!$stmt->store_result()) {
    error_log("Erro ao armazenar resultado: " . $stmt->error);
    $stmt->close();
    $conexao->close();
    $redirecionarLogin("erro");
}

// Verifica se encontrou o aluno
if ($stmt->num_rows > 0) {

    $stmt->bind_result($nome, $rmEncontrado);
    if (!$stmt->fetch()) {
        $stmt->close();
        $conexao->close();
        $redirecionarLogin("erro");
    }

    $stmt->close();
    $conexao->close();

    if (!session_regenerate_id(true)) {
        error_log("Não foi possível renovar a sessão após o login.");
        $redirecionarLogin("sessao_falhou");
    }

    $_SESSION['aluno'] = [
        'nome' => $nome,
        'rm' => $rmEncontrado,
    ];
    $_SESSION['boas_vindas'] = true;

    header("Location: ../index.html", true, 303);
    exit;

}

$stmt->close();
$conexao->close();
$redirecionarLogin("rm_nao_encontrado");
?>
