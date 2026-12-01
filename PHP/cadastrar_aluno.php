<?php
$redirecionarCadastro = static function (string $status): void {
    header("Location: ../cadastro.html?status=" . urlencode($status) . "#cadastro", true, 303);
    exit;
};

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    $redirecionarCadastro("requisicao_invalida");
}

require_once __DIR__ . '/conexao.php';

$nome = trim($_POST["nome"] ?? "");
$rm = trim($_POST["rm"] ?? "");

if ($nome === "" || $rm === "") {
    $redirecionarCadastro("campos_obrigatorios");
}

if (strlen($rm) !== 5 || !ctype_digit($rm)) {
    $redirecionarCadastro("rm_invalido");
}

if (strlen($nome) > 100) {
    $redirecionarCadastro("nome_invalido");
}

// Verifica se o RM já está cadastrado.
$sql = "SELECT RM FROM tb_alunos WHERE RM = ?";
$consulta = $conexao->prepare($sql);

if (!$consulta) {
    error_log("Erro ao preparar a consulta de cadastro: " . $conexao->error);
    $conexao->close();
    $redirecionarCadastro("erro");
}

$consulta->bind_param("s", $rm);
$consulta->execute();
$consulta->store_result();

if ($consulta->num_rows > 0) {
    $consulta->close();
    $conexao->close();

    $redirecionarCadastro("rm_cadastrado");
}

$consulta->close();

// Insere o novo aluno no banco de dados.
$sql = "INSERT INTO tb_alunos (NOME, RM) VALUES (?, ?)";
$insercao = $conexao->prepare($sql);

if (!$insercao) {
    error_log("Erro ao preparar a inserção de aluno: " . $conexao->error);
    $conexao->close();
    $redirecionarCadastro("erro");
}

$insercao->bind_param("ss", $nome, $rm);

if ($insercao->execute()) {
    $insercao->close();
    $conexao->close();

    require_once __DIR__ . '/iniciar_sessao.php';
    if (!session_regenerate_id(true)) {
        error_log("Não foi possível renovar a sessão após o cadastro.");
        $redirecionarCadastro("sessao_falhou");
    }

    $_SESSION['aluno'] = [
        'nome' => $nome,
        'rm' => $rm,
    ];
    $_SESSION['boas_vindas'] = true;

    header("Location: ../index.html", true, 303);
    exit;
} else {
    error_log("Erro ao cadastrar aluno: " . $insercao->error);
    $status = "erro";
}

$insercao->close();
$conexao->close();
$redirecionarCadastro($status);