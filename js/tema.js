const themeButton = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem("educia-theme");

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
const accountHost = document.querySelector(".menu, .navegação, .topo");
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
            <a href="${phpUrl("alterar_nome.php").href}">Alterar nome</a>
            <a href="${phpUrl("sair.php").href}">Deslogar</a>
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

const caminhoAtual = window.location.pathname.toLowerCase();
const ehPaginaInicial = caminhoAtual.endsWith("/index.html") || caminhoAtual.endsWith("/");
const sessaoUrl = phpUrl("sessao.php");
if (ehPaginaInicial) {
    sessaoUrl.searchParams.set("consumir", "1");
}

fetch(sessaoUrl, { credentials: "same-origin", cache: "no-store" })
    .then((response) => {
        if (!response.ok) {
            throw new Error(`Falha ao verificar a sessão (${response.status}).`);
        }
        return response.json();
    })
    .then(({ authenticated, welcomeName, userName }) => {
        if (ehPaginaInicial && authenticated && welcomeName) {
            const mensagem = document.createElement("div");
            mensagem.className = "welcome-banner";
            mensagem.setAttribute("role", "status");
            mensagem.textContent = `Bem-vindo, ${welcomeName}!`;

            const navbar = document.querySelector(".navbar");
            navbar?.insertAdjacentElement("afterend", mensagem);
        }

        if (!authenticated) {
            return;
        }

        document.querySelectorAll("a[href]").forEach((link) => {
            const destino = new URL(link.href, window.location.href);
            const caminhoDestino = destino.pathname.toLowerCase();
            const texto = link.textContent.trim().toLocaleLowerCase("pt-BR");

            if (caminhoDestino.endsWith("/login.html")) {
                if (texto === "conteúdos") {
                    link.href = phpUrl("bemvindo.php").href;
                } else if (texto === "login") {
                    link.hidden = true;
                }
            }

            if (caminhoDestino.endsWith("/cadastro.html")) {
                link.hidden = true;
            }
        });

        if (backLink) {
            backLink.href = phpUrl("bemvindo.php").href;
        }

        if (accountMenu) {
            const nameElement = accountMenu.querySelector(".account-menu-name");
            if (nameElement) {
                nameElement.textContent = typeof userName === "string" && userName.trim() !== "" ? userName : "Conta";
            }
            accountMenu.hidden = false;
        }
    })
    .catch((error) => {
        console.error("Não foi possível verificar o estado do login.", error);
    });
