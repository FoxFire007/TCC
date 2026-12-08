const registrationForm = document.getElementById("cadastro");
const staticRegistrationMessage = document.getElementById("github-pages-cadastro");
const registrationMessage = document.getElementById("mensagem-cadastro");
let backendCheckError = null;

const phpBackendAvailable = fetch(new URL("php/sessao.php", document.baseURI), {
    credentials: "same-origin",
    cache: "no-store",
})
    .then(async (response) => {
        if (response.status === 404) {
            staticRegistrationMessage.hidden = false;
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
    })
    .catch((error) => {
        backendCheckError = error;
        console.error("Não foi possível verificar a disponibilidade do cadastro.", error);
        return false;
    });

registrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = registrationForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        if (backendCheckError) {
            throw backendCheckError;
        }
        if (await phpBackendAvailable) {
            registrationForm.submit();
            return;
        }
        await registerLocally();
    } catch (error) {
        console.error("Não foi possível realizar o cadastro.", error);
        showRegistrationMessage("Não foi possível verificar o servidor ou salvar neste navegador. Tente novamente.");
    } finally {
        submitButton.disabled = false;
    }
});

async function registerLocally() {
    registrationMessage.hidden = true;
    registrationMessage.textContent = "";
    registrationMessage.className = "form-message";

    const nome = document.getElementById("nome").value.trim();
    const rm = document.getElementById("RM").value.trim();
    if (!nome || nome.length > 64 || !/^[0-9]{5}$/.test(rm)) {
        showRegistrationMessage("Informe um nome com até 64 caracteres e um RM com cinco números.");
        return;
    }

    const alunosLocais = readLocalStudents();
    const response = await fetch(new URL("github-pages/alunos.json", document.baseURI));
    if (!response.ok) {
        throw new Error(`Falha ao carregar a lista fixa (${response.status}).`);
    }

    const database = await response.json();
    if (!database || !Array.isArray(database.alunos)) {
        throw new Error("Formato inválido na lista fixa de alunos.");
    }

    if ([...database.alunos, ...alunosLocais].some((aluno) => aluno.rm === rm)) {
        showRegistrationMessage("Este RM já está cadastrado.");
        return;
    }

    localStorage.setItem(localStudentsKey, JSON.stringify([...alunosLocais, { nome, rm }]));
    sessionStorage.setItem("educia-github-pages-user-name", nome);
    sessionStorage.setItem("educia-github-pages-user-rm", rm);
    sessionStorage.setItem("educia-github-pages-welcome-name", nome);
    window.location.href = "index.html";
}

function showRegistrationMessage(text) {
    registrationMessage.textContent = text;
    registrationMessage.classList.add("error");
    registrationMessage.setAttribute("role", "alert");
    registrationMessage.hidden = false;
    registrationMessage.focus();
}
