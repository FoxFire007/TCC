const loginForm = document.getElementById("login");
const loginMessage = document.getElementById("mensagem-login");
const staticWarning = document.getElementById("github-pages-aviso");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginMessage.hidden = true;
    loginMessage.textContent = "";
    loginMessage.className = "form-message";

    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        if (await hasPhpBackend()) {
            loginForm.submit();
            return;
        }

        staticWarning.hidden = false;
        await loginWithStaticDatabase();
    } catch (error) {
        console.error("Não foi possível realizar o login.", error);
        showLoginMessage("Não foi possível verificar o servidor ou carregar a lista fixa. Tente novamente.", "error");
    } finally {
        submitButton.disabled = false;
    }
});

async function hasPhpBackend() {
    const response = await fetch(new URL("php/sessao.php", document.baseURI), {
        credentials: "same-origin",
        cache: "no-store",
    });
    if (response.status === 404) {
        return false;
    }
    if (!response.ok) {
        throw new Error(`Falha ao verificar o servidor PHP (${response.status}).`);
    }

    const session = await response.json();
    if (!session || typeof session.authenticated !== "boolean") {
        throw new Error("O servidor PHP retornou uma resposta de sessão inválida.");
    }
    return true;
}

async function loginWithStaticDatabase() {
    const response = await fetch(new URL("github-pages/alunos.json", document.baseURI));
    if (!response.ok) {
        throw new Error(`Falha ao carregar a lista fixa (${response.status}).`);
    }

    const database = await response.json();
    if (!database || !Array.isArray(database.alunos)) {
        throw new Error("Formato inválido na lista fixa de alunos.");
    }

    const alunosLocais = readLocalStudents();
    const rm = document.getElementById("RM").value.trim();
    const aluno = [...database.alunos, ...alunosLocais]
        .find((registro) => registro && registro.rm === rm);
    if (!aluno) {
        showLoginMessage("RM não encontrado.", "error");
        return;
    }

    sessionStorage.setItem("educia-github-pages-user-name", aluno.nome);
    sessionStorage.setItem("educia-github-pages-user-rm", aluno.rm);
    sessionStorage.setItem("educia-github-pages-welcome-name", aluno.nome);
    window.location.href = "index.html";
}

function showLoginMessage(text, type) {
    loginMessage.textContent = text;
    loginMessage.classList.add(type);
    loginMessage.setAttribute("role", type === "error" ? "alert" : "status");
    loginMessage.hidden = false;
    loginMessage.focus();
}
