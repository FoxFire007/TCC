const themeButton = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem("educia-theme");
const githubPagesUserStorageKey = "educia-github-pages-user";

function getGithubPagesUser() {
    const savedUser = localStorage.getItem(githubPagesUserStorageKey);
    if (!savedUser) {
        return null;
    }

    const user = JSON.parse(savedUser);
    if (
        !user ||
        typeof user.nome !== "string" ||
        user.nome.trim() === "" ||
        typeof user.rm !== "string" ||
        !/^[0-9]{5}$/.test(user.rm)
    ) {
        throw new Error("Os dados do usuário salvos neste navegador estão em formato inválido.");
    }
    return user;
}

function saveGithubPagesUser(nome, rm) {
    if (
        typeof nome !== "string" ||
        nome.trim() === "" ||
        typeof rm !== "string" ||
        !/^[0-9]{5}$/.test(rm)
    ) {
        throw new Error("Os dados do usuário são inválidos.");
    }
    localStorage.setItem(githubPagesUserStorageKey, JSON.stringify({ nome, rm }));
}

function clearGithubPagesUser() {
    localStorage.removeItem(githubPagesUserStorageKey);
}

if (savedTheme === "light") {
    document.documentElement.dataset.theme = "light";
}

function updateThemeButton(theme) {
    if (!themeButton) {
        return;
    }
    const nextTheme = theme === "dark" ? "Claro" : "Escuro";
    themeButton.textContent = `Modo ${nextTheme}`;
    themeButton.setAttribute("aria-label", `Ativar modo ${nextTheme}`);
}

updateThemeButton(document.documentElement.dataset.theme || "dark");

themeButton?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("educia-theme", nextTheme);
    updateThemeButton(nextTheme);
});

const backLink = document.querySelector(".back-button");
const currentScript = document.currentScript || document.querySelector('script[src*="tema.js"]');
const scriptUrl = new URL(currentScript.src, window.location.href);
const phpUrl = (file) => new URL(`../php/${file}`, scriptUrl);
const appUrl = (file) => new URL(`../${file}`, scriptUrl);
const accountHost = document.querySelector(".menu, .navegação, .topo");
const caminhoAtual = window.location.pathname.toLowerCase();
const ehPaginaInicial = caminhoAtual.endsWith("/index.html") || caminhoAtual.endsWith("/");
let accountMenu = null;

if (accountHost) {
    accountMenu = document.createElement("details");
    accountMenu.className = "account-menu";
    accountMenu.hidden = true;
    if (accountHost.classList.contains("topo")) {
        accountMenu.classList.add("topo-account");
    }
    accountMenu.innerHTML = `
        <summary aria-label="Conta conectada" title="Conta conectada">
            <span class="account-menu-display">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z"></path>
                </svg>
                <span class="account-menu-name" aria-live="polite"></span>
            </span>
        </summary>
        <div class="account-menu-links">
            <a href="${phpUrl("alterar_nome.php").href}" data-profile>Alterar nome</a>
            <a href="${phpUrl("sair.php").href}" data-logout>Deslogar</a>
        </div>
    `;
    accountHost.append(accountMenu);

    document.addEventListener("click", (event) => {
        if (accountMenu.open && !accountMenu.contains(event.target)) {
            accountMenu.open = false;
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && accountMenu.open) {
            accountMenu.open = false;
            accountMenu.querySelector("summary")?.focus();
        }
    });
}

function showWelcome(name) {
    if (!name) {
        return;
    }

    const mensagem = document.createElement("div");
    mensagem.className = "welcome-banner";
    mensagem.setAttribute("role", "status");
    mensagem.textContent = `Bem-vindo, ${name}!`;

    const navbar = document.querySelector(".navbar");
    navbar?.insertAdjacentElement("afterend", mensagem);
}

function updateAuthenticatedUi(userName, contentUrl) {
    document.querySelectorAll("a[href]").forEach((link) => {
        const destino = new URL(link.href, window.location.href);
        const caminhoDestino = destino.pathname.toLowerCase();
        const texto = link.textContent.trim().toLocaleLowerCase("pt-BR");

        if (caminhoDestino.endsWith("/login.html")) {
            if (texto === "conteúdos") {
                link.href = contentUrl;
            } else if (texto === "login") {
                link.hidden = true;
            }
        }

        if (caminhoDestino.endsWith("/cadastro.html")) {
            link.hidden = true;
        }
    });

    if (backLink) {
        backLink.href = contentUrl;
    }

    if (accountMenu) {
        accountMenu.querySelector(".account-menu-name").textContent =
            typeof userName === "string" && userName.trim() !== "" ? userName : "Conta";
        accountMenu.hidden = false;
    }
}

function activateGithubPagesSession() {
    const user = getGithubPagesUser();
    const userName = user?.nome;
    if (ehPaginaInicial) {
        const welcomeName = sessionStorage.getItem("educia-github-pages-welcome-name");
        if (welcomeName) {
            showWelcome(welcomeName);
            sessionStorage.removeItem("educia-github-pages-welcome-name");
        }
    }

    if (!userName) {
        return;
    }

    const logoutLink = accountMenu?.querySelector("[data-logout]");
    if (logoutLink) {
        logoutLink.href = appUrl("index.html").href;
        logoutLink.textContent = "Sair";
        logoutLink.addEventListener("click", () => {
            clearGithubPagesUser();
            sessionStorage.removeItem("educia-github-pages-welcome-name");
        });
    }
    const profileLink = accountMenu?.querySelector("[data-profile]");
    if (profileLink) {
        profileLink.href = appUrl("alterar_nome.html").href;
        profileLink.hidden = false;
    }

    updateAuthenticatedUi(userName, appUrl("conteudos.html").href);
}

const sessaoUrl = phpUrl("sessao.php");
if (ehPaginaInicial) {
    sessaoUrl.searchParams.set("consumir", "1");
}

fetch(sessaoUrl, { credentials: "same-origin", cache: "no-store" })
    .then((response) => {
        if (response.status === 404) {
            activateGithubPagesSession();
            return null;
        }
        if (!response.ok) {
            throw new Error(`Falha ao verificar a sessão (${response.status}).`);
        }
        return response.json();
    })
    .then((session) => {
        if (!session) {
            return;
        }
        const { authenticated, welcomeName, userName } = session;
        if (ehPaginaInicial && authenticated && welcomeName) {
            showWelcome(welcomeName);
        }

        if (authenticated) {
            updateAuthenticatedUi(userName, phpUrl("bemvindo.php").href);
        }
    })
    .catch((error) => {
        console.error("Não foi possível verificar o estado do login.", error);
    });
