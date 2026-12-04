<?php
require_once __DIR__ . '/iniciar_sessao.php';

$aluno = $_SESSION['aluno'] ?? null;

if (
    !is_array($aluno) ||
    !isset($aluno['nome'], $aluno['rm']) ||
    !is_string($aluno['nome']) ||
    trim($aluno['nome']) === '' ||
    !is_string($aluno['rm']) ||
    !preg_match('/^[0-9]{5}$/', $aluno['rm'])
) {
    header('Location: ../Login.html', true, 303);
    exit;
}

$redirecionarComStatus = static function (string $status): void {
    header('Location: alterar_nome.php?status=' . urlencode($status), true, 303);
    exit;
};

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = $_POST['csrf_token'] ?? '';
    if (
        !is_string($token) ||
        !isset($_SESSION['csrf_alterar_nome']) ||
        !is_string($_SESSION['csrf_alterar_nome']) ||
        !hash_equals($_SESSION['csrf_alterar_nome'], $token)
    ) {
        $redirecionarComStatus('requisicao_invalida');
    }

    $nome = $_POST['nome'] ?? '';
    if (!is_string($nome)) {
        $redirecionarComStatus('nome_invalido');
    }

    $nome = trim($nome);
    $tamanhoNome = function_exists('mb_strlen') ? mb_strlen($nome, 'UTF-8') : strlen($nome);
    if ($nome === '' || $tamanhoNome > 64 || strlen($nome) > 100) {
        $redirecionarComStatus('nome_invalido');
    }

    require_once __DIR__ . '/conexao.php';
    $atualizacao = $conexao->prepare('UPDATE tb_alunos SET NOME = ? WHERE RM = ?');

    if (!$atualizacao) {
        error_log('Erro ao preparar a atualização do nome: ' . $conexao->error);
        $conexao->close();
        $redirecionarComStatus('erro');
    }

    $rm = $aluno['rm'];
    $atualizacao->bind_param('ss', $nome, $rm);

    if (!$atualizacao->execute()) {
        error_log('Erro ao atualizar o nome do aluno: ' . $atualizacao->error);
        $atualizacao->close();
        $conexao->close();
        $redirecionarComStatus('erro');
    }

    $atualizacao->close();
    $conexao->close();

    $_SESSION['aluno']['nome'] = $nome;
    unset($_SESSION['csrf_alterar_nome']);
    $redirecionarComStatus('sucesso');
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    $redirecionarComStatus('requisicao_invalida');
}

if (!isset($_SESSION['csrf_alterar_nome'])) {
    $_SESSION['csrf_alterar_nome'] = bin2hex(random_bytes(32));
}

$mensagens = [
    'sucesso' => 'Nome atualizado com sucesso.',
    'nome_invalido' => 'Informe um nome com até 64 caracteres.',
    'requisicao_invalida' => 'Não foi possível validar a solicitação. Tente novamente.',
    'erro' => 'Não foi possível atualizar seu nome. Tente novamente mais tarde.',
];
$status = $_GET['status'] ?? '';
$mensagem = is_string($status) ? ($mensagens[$status] ?? null) : null;
$nomeAtual = htmlspecialchars($aluno['nome'], ENT_QUOTES, 'UTF-8');
$tokenCsrf = htmlspecialchars($_SESSION['csrf_alterar_nome'], ENT_QUOTES, 'UTF-8');
$template = file_get_contents(dirname(__DIR__) . '/alterarNome.html');
if ($template === false) {
    http_response_code(500);
    exit;
}

$mensagemVisivel = $mensagem !== null;
$estadoMensagem = !$mensagemVisivel ? '' : ($status === 'sucesso' ? 'success' : 'error');
$papelMensagem = $status === 'sucesso' ? 'status' : 'alert';
$template = str_replace('<base href="./">', '<base href="../">', $template);

echo strtr($template, [
    '{{message_state}}' => $estadoMensagem,
    '{{message_role}}' => $papelMensagem,
    'hidden data-message-placeholder' => $mensagemVisivel ? '' : 'hidden',
    '<!-- message -->' => $mensagemVisivel ? htmlspecialchars($mensagem, ENT_QUOTES, 'UTF-8') : '',
    '{{csrf_token}}' => $tokenCsrf,
    'value="" data-current-name="{{current_name}}"' => 'value="' . $nomeAtual . '"',
]);
