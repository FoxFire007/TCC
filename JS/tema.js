const themeButton = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem("eduia-theme");

if (savedTheme === "light") {
    document.documentElement.dataset.theme = "light";
}

function updateThemeButton(theme) {
    const nextTheme = theme === "dark" ? "claro" : "escuro";
    themeButton.textContent = `Modo ${nextTheme}`;
    themeButton.setAttribute("aria-label", `Ativar modo ${nextTheme}`);
}

updateThemeButton(document.documentElement.dataset.theme || "dark");

themeButton.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("eduia-theme", nextTheme);
    updateThemeButton(nextTheme);
});

const backLink = document.querySelector(".back-button");
if (backLink) {
    const params = new URLSearchParams(window.location.search);
    const nome = params.get("nome");
    const rm = params.get("rm");

    if (nome && /^[0-9]{5}$/.test(rm || "")) {
        backLink.href = `PHP/bemvindo.php?${new URLSearchParams({ nome, rm })}`;
    }
}
