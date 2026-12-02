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

$nome = $aluno['nome'];
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!--Isso serve para usar os arquivos de Css-->
    <link rel="stylesheet" href="../CSS/estilo_php.css">
    <link rel="stylesheet" href="../CSS/footer.css">
    <script src="../JS/tema.js" defer></script>
    <title>Logado</title>
</head>

<body>

    <nav class="navbar">
        <div class="logo">
            <a href="../index.html">
                <img src="../img/arceusBranco.png" alt="Educ.IA - página inicial">
            </a>
        </div>

        <div class="menu">
            <a href="../index.html">Voltar</a>
            <a href="../SobreNos.html">Sobre Nós</a>
            <a href="../FaleConosco.html">Fale Conosco</a>
            <button class="theme-toggle" type="button" aria-label="Ativar modo claro">Modo Claro</button>
        </div>
    </nav>

    <main>
        <section>
            <h2>Área de aprendizagem</h2>

            <div class="divisao">
                <p><strong>04</strong> - Todos os conteúdos de aprendizagem são organizados em grupos.</p>
            </div>

            <div class="caixa">
                <div class="grupos">
                    <a class="card" href="../opcaoUm.html">
                        <img src="img_php/robo.png" alt="Ilustração de robô">
                        <h3>O que é IA?</h3>
                        <p>Fundamentos e responsabilidade</p>
                    </a>

                    <a class="card" href="../opcaoDois.html">
                        <img src="img_php/garra.png" alt="Ilustração de garra mecânica">
                        <h3>Comunicação e Criação</h3>
                        <p>Edição de imagens e mídias</p>
                    </a>

                    <a class="card" href="../opcaoTres.html">
                        <img src="img_php/computador.png" alt="Ilustração de computador">
                        <h3>Produtividade e Ferramentas</h3>
                        <p>Análise e automação de tarefas</p>
                    </a>

                    <a class="card" href="../opcaoQuatro.html">
                        <img src="img_php/brain-circuit.png" alt="Ilustração de circuito neural">
                        <h3>Futuro Profissional</h3>
                        <p>Assistentes e agentes virtuais</p>
                    </a>
                </div>
            </div>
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