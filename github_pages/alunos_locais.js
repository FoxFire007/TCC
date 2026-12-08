const localStudentsKey = "educia-github-pages-alunos-locais";
const studentNameOverridesKey = "educia-github-pages-nomes-alunos";

function isValidStudentName(nome) {
    return /^[A-Za-z0-9 .'-]+$/.test(nome);
}

function readLocalStudents() {
    const storedStudents = localStorage.getItem(localStudentsKey);
    if (!storedStudents) {
        return [];
    }

    const students = JSON.parse(storedStudents);
    if (!Array.isArray(students) || students.some((aluno) =>
        !aluno ||
        typeof aluno.nome !== "string" ||
        typeof aluno.rm !== "string" ||
        !/^[0-9]{5}$/.test(aluno.rm)
    )) {
        throw new Error("O cadastro salvo neste navegador está em formato inválido.");
    }
    return students;
}

function readStudentNameOverrides() {
    const storedNames = localStorage.getItem(studentNameOverridesKey);
    if (!storedNames) {
        return {};
    }

    const names = JSON.parse(storedNames);
    if (
        !names ||
        typeof names !== "object" ||
        Array.isArray(names) ||
        Object.entries(names).some(([rm, nome]) =>
            !/^[0-9]{5}$/.test(rm) ||
            typeof nome !== "string" ||
            nome.trim() === "" ||
            nome.length > 64
        )
    ) {
        throw new Error("Os nomes salvos neste navegador estão em formato inválido.");
    }
    return names;
}

function getStudentName(aluno) {
    const nomeSalvo = readStudentNameOverrides()[aluno.rm];
    return nomeSalvo && isValidStudentName(nomeSalvo) ? nomeSalvo : aluno.nome;
}

function saveStudentName(rm, nome) {
    if (!isValidStudentName(nome)) {
        throw new Error("Use apenas caracteres ASCII permitidos no nome.");
    }

    const names = readStudentNameOverrides();
    names[rm] = nome;
    localStorage.setItem(studentNameOverridesKey, JSON.stringify(names));
}
