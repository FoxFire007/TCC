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
    if ($nome === '' || strlen($nome) > 100) {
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
    'nome_invalido' => 'Informe um nome com até 100 caracteres.',
    'requisicao_invalida' => 'Não foi possível validar a solicitação. Tente novamente.',
    'erro' => 'Não foi possível atualizar seu nome. Tente novamente mais tarde.',
];
$status = $_GET['status'] ?? '';
$mensagem = is_string($status) ? ($mensagens[$status] ?? null) : null;
$nomeAtual = htmlspecialchars($aluno['nome'], ENT_QUOTES, 'UTF-8');
$tokenCsrf = htmlspecialchars($_SESSION['csrf_alterar_nome'], ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="../CSS/estilo_php.css">
    <link rel="stylesheet" href="../CSS/footer.css">
    <script src="../JS/tema.js" defer></script>
    <title>Alterar nome | Educ.IA</title>
</head>
<body>
    <nav class="navbar">
        <div class="logo">
            <a href="../index.html">
                <img src="../img/Logo.png" alt="Educ.IA - página inicial">
            </a>
        </div>
        <div class="menu">
            <a href="bemvindo.php">Voltar</a>
            <a href="../SobreNos.html">Sobre Nós</a>
            <a href="../FaleConosco.html">Fale Conosco</a>
            <button class="theme-toggle" type="button" aria-label="Ativar modo claro">Modo Claro</button>
        </div>
    </nav>

    <main>
        <section>
            <h2>Alterar nome</h2>
            <form class="profile-form" action="alterar_nome.php" method="POST">
                <?php if ($mensagem !== null): ?>
                    <div class="profile-message <?= $status === 'sucesso' ? 'success' : 'error' ?>" role="<?= $status === 'sucesso' ? 'status' : 'alert' ?>">
                        <?= htmlspecialchars($mensagem, ENT_QUOTES, 'UTF-8') ?>
                    </div>
                <?php endif; ?>

                <input type="hidden" name="csrf_token" value="<?= $tokenCsrf ?>">
                <label for="nome">Nome:</label>
                <input
                    type="text"
                    id="nome"
                    name="nome"
                    value="<?= $nomeAtual ?>"
                    maxlength="100"
                    autocomplete="name"
                    required
                >
                <button type="submit">Salvar nome</button>
            </form>
        </section>
    </main>

    <footer>
        <center>
            <h2 class="direitos">Copyright © 2026 Educ.IA.</h2>
            <h3 class="direitos">Todos os direitos reservados.</h3>
        </center>
    </footer>
</body>
</html>
