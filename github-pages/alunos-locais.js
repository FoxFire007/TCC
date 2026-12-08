const localStudentsKey = "educia-github-pages-alunos-locais";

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
