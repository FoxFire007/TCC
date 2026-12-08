const profileForm = document.querySelector(".profile-form");
const profileNameInput = document.getElementById("nome");
const profileMessage = document.querySelector("[data-message-placeholder]");
const profileSubmitButton = profileForm.querySelector('button[type="submit"]');

const phpBackendAvailable = fetch(new URL("php/sessao.php", document.baseURI), {
    credentials: "same-origin",
    cache: "no-store",
}).then(async (response) => {
    if (response.status === 404) {
        return false;
    }
    if (!response.ok) {
        throw new Error(`Falha ao verificar o servidor php (${response.status}).`);
    }

    const session = await response.json();
    if (!session || typeof session.authenticated !== "boolean") {
        throw new Error("O servidor php retornou uma resposta de sessão inválida.");
    }
    return true;
});

phpBackendAvailable.then((hasBackend) => {
    if (hasBackend) {
        return;
    }

    const userName = sessionStorage.getItem("educia-github-pages-user-name");
    const userRm = sessionStorage.getItem("educia-github-pages-user-rm");
    if (!userName || !userRm) {
        window.location.href = "login.html";
        return;
    }
    profileNameInput.value = userName;
    document.querySelector("[data-profile-back]")?.setAttribute("href", "conteudos.html");
}).catch((error) => {
    console.error("Não foi possível verificar a disponibilidade do servidor.", error);
});

profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    profileSubmitButton.disabled = true;

    try {
        if (await phpBackendAvailable) {
            profileForm.submit();
            return;
        }

        const nome = profileNameInput.value.trim();
        const rm = sessionStorage.getItem("educia-github-pages-user-rm");
        if (!nome || !isValidStudentName(nome) || nome.length > 64 || !/^[0-9]{5}$/.test(rm || "")) {
            showProfileMessage("Use apenas letras sem acentos, números, espaços, hífen, apóstrofo ou ponto (até 64 caracteres).", "error");
            return;
        }

        saveStudentName(rm, nome);
        sessionStorage.setItem("educia-github-pages-user-name", nome);
        document.querySelector(".account-menu-name")?.replaceChildren(document.createTextNode(nome));
        showProfileMessage("Nome atualizado neste navegador.", "success");
    } catch (error) {
        console.error("Não foi possível atualizar o nome.", error);
        showProfileMessage("Não foi possível salvar o nome. Tente novamente.", "error");
    } finally {
        profileSubmitButton.disabled = false;
    }
});

function showProfileMessage(text, type) {
    profileMessage.textContent = text;
    profileMessage.className = `profile-message ${type}`;
    profileMessage.setAttribute("role", type === "error" ? "alert" : "status");
    profileMessage.hidden = false;
}
